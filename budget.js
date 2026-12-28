// The budget page. Everything is kept per person in dollars. The page shows one person or one couple, and an edit goes to everyone shown.
// Prices (v) and ticks (on) are kept per person, choices (pick) and counts (num) per couple. They are saved in this browser, and "Copy Link" puts them in the address after #c=.
(() => {
  const B = window.BUDGET, KEY = "trip-budget-2", $ = (id) => document.getElementById(id), NAMES = B.people, ALL = Object.keys(NAMES);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${window.TRIP_ICONS[n]}"/></svg>`;
  const sum = (l, f) => l.reduce((n, x) => n + f(x), 0);

  const items = new Map(), choices = new Map();
  B.cats.forEach((c) => c.rows.forEach((r) => { if (r.options) choices.set(r.id, r); (r.options || [r]).forEach((l) => { if (items.has(l.id)) console.error("Budget id used twice:", l.id); items.set(l.id, l); }); }));
  const coupleOf = (p) => B.couples.findIndex((c) => c.includes(p));
  const base = (l, p) => (l.usd ?? (l.couple !== undefined ? l.couple / 2 : l.yen / B.rate)) / (l.half?.includes(p) ? 2 : 1);

  const each = (f) => Object.fromEntries(ALL.map((p) => [p, f(p)]));
  const fresh = () => ({ view: 0, v: each(() => ({})), on: each(() => ({})), pick: [{}, {}], num: [{}, {}], add: [] });
  // Only known ids, sane numbers and short names get in, because a link can come from anyone.
  const clean = (raw) => {
    const s = fresh(), num = (n) => typeof n === "number" && n >= 0 && n <= 1e6; if (!raw || typeof raw !== "object") return s;
    if (B.views[raw.view]) s.view = +raw.view;
    ALL.forEach((p) => {
      for (const [k, n] of Object.entries(raw.v?.[p] || {})) if (items.has(k) && num(n)) s.v[p][k] = n;
      for (const [k, b] of Object.entries(raw.on?.[p] || {})) if (items.has(k)) s.on[p][k] = !!b;
    });
    [0, 1].forEach((i) => { for (const [k, o] of Object.entries(raw.pick?.[i] || {})) { const r = choices.get(k); if (r && (r.swap ? r.swap[i].includes(o) : r.options.some((x) => x.id === o))) s.pick[i][k] = o; } });
    [0, 1].forEach((i) => { for (const [k, n] of Object.entries(raw.num?.[i] || {})) if (items.get(k)?.step && Number.isInteger(n) && n >= 0 && n <= 20) s.num[i][k] = n; });
    if (Array.isArray(raw.add)) s.add = raw.add.slice(0, 60).filter((a) => a && B.cats.some((c) => c.id === a.c && c.add) && Array.isArray(a.w) && num(a.n)).map((a) => ({ c: a.c, t: String(a.t ?? "").slice(0, 60), n: a.n, w: ALL.filter((p) => a.w.includes(p)) }));
    return s;
  };
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const pack = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unpack = (t) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };

  let linked = location.hash.startsWith("#c=") ? unpack(location.hash.slice(3)) : null, state = clean(linked || saved());
  // The parts and groups that are closed. Only this browser keeps them.
  const SHUT = "trip-budget-shut", shut = new Set((() => { try { return JSON.parse(localStorage.getItem(SHUT)) || []; } catch { return []; } })());
  const fold = (id, on) => { if (on) shut.delete(id); else shut.add(id); try { localStorage.setItem(SHUT, JSON.stringify([...shut])); } catch {} };
  const save = () => { if (linked) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  // What one person pays. A line costs its price times its count, divided by the people who share it.
  const val = (p, l) => state.v[p][l.id] ?? base(l, p), isOn = (p, l) => state.on[p][l.id] ?? (l.only ? l.only.includes(p) : !l.off);
  const count = (i, r) => (r.step && state.num[i][r.id]) ?? r.n ?? 1, times = (i, r) => count(i, r) / (r.share || 1);
  const chosen = (i, r) => items.get(state.pick[i][r.id] || r.pick[i]);
  // What a card offer takes off the price that the couple pays for one hotel. No offer for the other couple.
  const cut = (i, r, n) => { const o = B.offers[r.offer]; return !o || o.for !== i ? 0 : o.back ? Math.min(n, o.back[1]) * o.back[0] + Math.max(0, n - o.back[1]) * o.back[2] : Math.min(n, o.off); };
  const net = (p, r, l = chosen(coupleOf(p), r)) => { const i = coupleOf(p); return val(p, l) - cut(i, r, sum(B.couples[i], (q) => val(q, l))) / 2; };
  const cost = (p, r) => r.options ? net(p, r) : isOn(p, r) ? val(p, r) * times(coupleOf(p), r) : 0;
  const costCat = (p, c) => sum(c.rows, (r) => cost(p, r)) + sum(state.add, (a) => a.c === c.id && a.w.includes(p) ? a.n : 0);
  const costAll = (p) => sum(B.cats, (c) => costCat(p, c));

  // Every view is one person or one couple, so all people shown share the same choices.
  const who = () => B.views[state.view], pair = () => coupleOf(who()[0]), label = (ps) => ps.map((p) => NAMES[p]).join(" + ");
  const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
  const out = (key, html, cls = "") => `<output data-o="${key}"${cls ? ` class="${cls}"` : ""}>${html}</output>`;
  // Every single price can be typed over after a double click. n: the amount shown. w: whose price it is. by: the amount shown, divided by the sum of the prices of w.
  const num = (key, n, attr, name) => `<span class="edit1" role="button" tabindex="0" data-o="${key}" ${attr} title="Double-click to change" aria-label="${esc(name)}, change the price">${money(n)}</span>`;
  const price = (key, l, ps, w = ps, by = 1) => num(key, sum(w, (p) => val(p, l)) * by, `data-v="${l.id}" data-w="${w.join("")}" data-by="${by}"`, l.name || "Flight");
  const texts = new Map(), more = (id, name, text) => { if (!text) return ""; texts.set(id, text); return `<button type="button" class="tip" data-tip="${id}" aria-expanded="false" aria-controls="pop" aria-label="About ${esc(name)}">i</button>`; };
  const check = (r) => `<input type="checkbox" class="check" data-on="${r.id}"${who().every((p) => isOn(p, r)) ? " checked" : ""} aria-label="Count ${esc(r.name)}">`;

  function simple(r) {
    const ps = who(), i = pair(), on = !r.tick || ps.some((p) => isOn(p, r));
    const step = r.step ? `<span class="step"><button type="button" data-step="${r.id}" data-by="-1" aria-label="Less">&minus;</button><b>${count(i, r)}</b><button type="button" data-step="${r.id}" data-by="1" aria-label="More">+</button> ${r.step}</span>` : "";
    const note = [r.note && esc(r.note), r.per && `${price(`${r.id}-n`, r, ps, ps, r.car ? 1 / ps.length : 1)} ${r.per}`, step].filter(Boolean).join(" | ");
    return `<div class="row${on ? "" : " off"}">${r.tick ? check(r) : ""}<span class="what"><b>${esc(r.name)}</b>${note ? `<small>${note}</small>` : ""}</span>${more(r.id, r.name, r.info)}${on ? price(r.id, r, ps, ps, times(i, r)) : out(r.id, money(0))}</div>`;
  }
  // A choice of hotel or eSIM belongs to the couple. A hotel price is typed for both of them, whoever is shown.
  function choice(r, open) {
    const ps = who(), i = pair(), now = chosen(i, r), rooms = !!r.nights, w = rooms ? B.couples[i] : ps, by = ps.length / w.length, total = sum(ps, (p) => cost(p, r));
    const link = (l) => l.url ? ` <a href="${esc(l.url)}" target="_blank" rel="noopener">See Plan</a>` : "";
    const note = rooms ? `${r.nights} Nights | ${total ? `${price(`${r.id}-n`, now, ps, w, by / r.nights)} a Night` : esc(now.brief || now.note)}` : `${esc(now.note)}${link(now)}`;
    return `<details class="pickone" data-k="${r.id}"${open.has(r.id) ? " open" : ""}><summary class="row"><span class="what"><b>${esc(r.name)} - ${esc(now.name)}</b><small>${note}</small></span>${price(r.id, now, ps, w, by)}</summary><div class="opts">${r.options.map((l) => `<div class="opt${l === now ? " on" : ""}"><label><input type="radio" name="${r.id}" data-pick="${r.id}" value="${l.id}"${l === now ? " checked" : ""}><span>${esc(l.name)}<small>${esc(l.note)}${link(l)}</small></span></label>${price(`o-${l.id}`, l, ps, w, by)}</div>`).join("")}</div></details>`;
  }
  // The hotels of "versus" side by side: one column for each option of the last one, with the card offers and the total.
  function versus(c) {
    const ps = who(), i = pair(), w = B.couples[i], by = ps.length / w.length, rows = c.versus.of.map((id) => choices.get(id)), main = rows.at(-1), cols = main.options, now = chosen(i, main);
    const at = (r, o) => (r === main ? o : chosen(i, r)), cells = (f) => cols.map((o) => `<td${o === now ? ' class="on"' : ""}>${f(o)}</td>`).join("");
    const line = (r) => {
      const o = B.offers[r.offer], couple = (l) => sum(w, (p) => val(p, l));
      return `<tr><th scope="row">${esc(chosen(i, r).name)}<small>${esc(r.name)}, ${r.nights} Nights</small></th>${cells((l) => price(`vs-${r.id}-${l.id}`, at(r, l), ps, w, by))}</tr>${o?.for === i ? `<tr class="less"><th scope="row">${esc(o.name)}${o.note ? `<small>${esc(o.note)}</small>` : ""}</th>${cells((l) => out(`cut-${r.id}-${l.id}`, `&minus;${money(cut(i, r, couple(at(r, l))) * by)}`))}</tr>` : ""}`;
    };
    const pay = (l) => Math.round(sum(ps, (p) => sum(rows, (r) => net(p, r, at(r, l))))), top = Math.max(...cols.map(pay)); // The cheaper column also says how much less it is.
    return `<table class="versus"><thead><tr><th><span>2 Hotels ${more("versus", "canceling", c.versus.info)}</span></th>${cols.map((o) => `<th scope="col"${o === now ? ' class="on"' : ""}><label><input type="radio" name="versus" data-pick="${main.id}" value="${o.id}"${o === now ? " checked" : ""}>${esc(o.terms)}</label></th>`).join("")}</tr></thead><tbody>${rows.map(line).join("")}</tbody><tfoot><tr><th scope="row">You Pay</th>${cells((l) => out(`pay-${l.id}`, money(pay(l)) + (top - pay(l) >= 1 ? `<small>${money(top - pay(l))} Less</small>` : "")))}</tr></tfoot></table>`;
  }
  const own = (c) => { const ps = who(); return state.add.map((a, i) => { const here = ps.filter((p) => a.w.includes(p)); return a.c === c.id && here.length ? `<div class="row"><button type="button" data-drop="${i}" aria-label="Remove this line">&times;</button><input class="own" data-t="${i}" value="${esc(a.t)}" maxlength="60" placeholder="What Is It?" aria-label="Name">${num(`add-${i}`, a.n * here.length, `data-n="${i}" data-c="${here.length}"`, a.t || "New line")}</div>` : ""; }).join("") + `<button type="button" class="plus" data-add="${c.id}">+ Add</button>`; };
  // An activity: a checkbox, a photo that opens its window, and its price. Off, it shows the price it would add.
  const shot = (id) => window.TRIP_PHOTOS?.[id]?.[0], img = (f) => f ? `<img src="${esc(f.src)}" alt="" loading="lazy"${f.focus ? ` style="object-position: ${f.focus}"` : ""}>` : "";
  const thing = (r) => { const ps = who(), has = ps.filter((p) => isOn(p, r)); return `<div class="row thing${has.length ? "" : " off"}">${check(r)}<button type="button" class="pic" data-show="${r.id}" aria-label="About ${esc(r.name)}">${img(shot(r.photo))}</button><button type="button" class="name" data-show="${r.id}"><b>${esc(r.name)}</b>${has.length && has.length < ps.length ? `<small>${label(has)}</small>` : ""}</button>${price(r.id, r, has.length ? has : ps)}</div>`; };
  function list(c) {
    const ps = who(), all = c.rows.filter((r) => !r.last), group = (name, f) => { const l = all.filter(f); return l.length ? `<details class="pile" data-fold="${name}"${shut.has(name) ? "" : " open"}><summary>${name} <small>${l.length}</small>${name === "Confirmed" ? out("sure", money(sum(ps, (p) => sum(l, (r) => cost(p, r))))) : ""}</summary><div class="box things">${l.map(thing).join("")}</div></details>` : ""; }, on = (r) => ps.some((p) => isOn(p, r));
    return `${group("Confirmed", on)}${group("Optional", (r) => !on(r))}<div class="box rest">${c.rows.filter((r) => r.last).map(simple).join("")}${own(c)}</div><p class="free"><b>Free</b> ${c.free.map(esc).join(", ")}</p>`;
  }
  // Two cards have one line, so it stands in the header.
  function solo(c) {
    const r = c.rows[0], ps = who(), i = pair();
    if (!r.swap) return [price(r.id, r, ps), ""];
    const now = chosen(i, r);
    return [price(r.id, now, ps), `<label class="switch"><input type="checkbox" class="check" data-swap="${r.id}"${now.id === r.swap[i][0] ? " checked" : ""}>Use Points</label>${more(r.id, "the flight price", now.info)}`];
  }
  function card(c, open) {
    const head = (extra, end) => `<i>${icon(c.icon)}</i><h2>${esc(c.name)}</h2>${extra}${end}`, look = `class="card" id="c-${c.id}" style="--c:${c.color}"`;
    if (c.solo || c.rows[0].swap) { const [end, extra] = solo(c); return `<section ${look}><header>${head(extra, end)}</header></section>`; }
    return `<details ${look} data-fold="${c.id}"${shut.has(c.id) ? "" : " open"}><summary class="head">${head("", out(`c-${c.id}`, money(sum(who(), (p) => costCat(p, c)))))}</summary>${c.free ? list(c) : `<div class="box">${c.versus ? versus(c) : ""}${c.rows.filter((r) => !c.versus?.of.includes(r.id)).map((r) => r.options ? choice(r, open) : simple(r)).join("")}</div>`}</details>`;
  }
  // How much cash to bring, as three shares of the total.
  const cash = (total) => `<h2>Cash to Bring</h2><p>From the ${money(total)} Total</p><div>${B.cash.map((x) => `<span>${Math.round(x * 100)}%<b>${money(Math.round(total * x / 10) * 10)}</b></span>`).join("")}</div>`;

  // The ring: one arc per part, with its name and amount beside it. Pointing at an arc or a name shows its share in the middle.
  const W = 384, H = 280, R = 77, ROUND = 2 * Math.PI * R, EDGE = R + 19, STEP = 35;
  function ring() {
    const ps = who(), sums = B.cats.map((c) => sum(ps, (p) => costCat(p, c))), total = sum(sums, (x) => x); let at = 0;
    const arcs = B.cats.map((c, i) => { const part = total ? sums[i] / total : 0, a = (at + part / 2) * 2 * Math.PI - Math.PI / 2, o = { c, n: sums[i], part, at, x: Math.cos(a), y: Math.sin(a) }; at += part; return o; }).filter((o) => o.part > .0005);
    // Labels keep the height of their arc, and move apart only when two would touch.
    [arcs.filter((o) => o.x >= 0), arcs.filter((o) => o.x < 0)].forEach((side) => {
      side.sort((p, q) => p.y - q.y).forEach((o, k) => { o.ly = Math.max(o.y * (EDGE + 14), k ? side[k - 1].ly + STEP : -H / 2 + 20); });
      let low = H / 2 - 20; [...side].reverse().forEach((o) => { o.ly = Math.min(o.ly, low); low = o.ly - STEP; });
    });
    const text = (o) => {
      const s = o.x < 0 ? -1 : 1, clear = Math.abs(o.ly) < EDGE ? Math.sqrt(EDGE * EDGE - o.ly * o.ly) : 0, x = Math.max(clear + 10, Math.min(Math.abs(o.x) * EDGE + 12, 74)) * s;
      return `<g data-go="${o.c.id}" tabindex="0" role="link" aria-label="${esc(o.c.name)}, ${money(o.n)}"><path d="M${o.x * (EDGE - 3)} ${o.y * (EDGE - 3)}L${x - 4 * s} ${o.ly - 7}" stroke="${o.c.color}"/><text x="${x}" y="${o.ly - 3}" text-anchor="${s < 0 ? "end" : "start"}">${esc(o.c.short || o.c.name)}<tspan x="${x}" dy="15">${money(o.n)}</tspan></text></g>`;
    };
    $("ring").setAttribute("viewBox", `${-W / 2} ${-H / 2} ${W} ${H}`);
    $("ring").innerHTML = arcs.map((o) => `<circle data-go="${o.c.id}" r="${R}" transform="rotate(-90)" stroke="${o.c.color}" stroke-dasharray="${Math.max(o.part * ROUND - 2, .8)} ${ROUND}" stroke-dashoffset="${-o.at * ROUND}"/>`).join("") + arcs.map(text).join("");
    point(); $("cash").innerHTML = cash(total);
    $("under").textContent = ps.length > 1 ? `${money(total / ps.length)} Per Person` : "";
    $("who").innerHTML = B.views.map((v, i) => `<button type="button" data-view="${i}" aria-pressed="${i === state.view}" class="of${v.length}">${label(v)}<small>${money(sum(v, costAll))}</small></button>`).join("");
  }
  function point(id) {
    document.querySelectorAll("#ring [data-go]").forEach((a) => a.classList.toggle("dim", !!id && a.dataset.go !== id));
    const ps = who(), c = B.cats.find((x) => x.id === id), total = sum(ps, costAll), n = c ? sum(ps, (p) => costCat(p, c)) : total;
    $("mid").classList.toggle("long", money(n).length > 7);
    $("mid").innerHTML = `<b>${money(n)}</b><small>${c ? `${total ? Math.round(n / total * 100) : 0}% of Total` : label(ps)}</small>`;
  }

  // Two columns: side 1 and 2 in budget-data.js.
  const build = () => { const open = new Set([...document.querySelectorAll(".pickone[open]")].map((d) => d.dataset.k)); return [1, 2].map((n) => `<div class="col">${B.cats.filter((c) => c.side === n).map((c) => card(c, open)).join("")}</div>`).join(""); };
  const same = (el) => el?.dataset && [...el.attributes].filter((a) => a.name.startsWith("data-")).map((a) => `[${a.name}="${a.value}"]`).join("");
  function draw() {
    const focus = same(document.activeElement);
    hush(); closeTip(); $("cats").innerHTML = build(); ring();
    // A checkbox that only some of the people shown have ticked.
    document.querySelectorAll("input[data-on]").forEach((b) => { const has = who().filter((p) => isOn(p, items.get(b.dataset.on))).length; b.indeterminate = has > 0 && has < who().length; });
    $("shared").hidden = !linked;
    if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }
  // Only the numbers, so typing keeps its place.
  function results() { const t = document.createElement("template"); t.innerHTML = build(); t.content.querySelectorAll("[data-o]").forEach((o) => { const live = document.querySelector(`#cats [data-o="${o.dataset.o}"]`); if (live && !live.classList.contains("typing")) live.innerHTML = o.innerHTML; }); ring(); }
  const done = () => { save(); draw(); };

  // Typing over a price. Enter or a click elsewhere keeps it, Escape brings the old one back, an empty field the suggested one.
  let before = "";
  function type(el) {
    if (el.classList.contains("typing")) return;
    before = JSON.stringify(state); const now = el.textContent.slice(1);
    el.classList.add("typing"); el.innerHTML = `$<input inputmode="decimal" autocomplete="off" size="${Math.max(3, now.length)}" value="${now}" aria-label="New price">`; el.firstElementChild.select();
  }
  function typed(input) {
    const d = input.parentElement.dataset, x = parseFloat(input.value.replace(/[^\d.]/g, "")), n = Math.min(Number.isFinite(x) ? x : 0, 1e8);
    input.size = Math.max(3, input.value.length);
    if (d.n !== undefined) state.add[d.n].n = Math.min(n / d.c, 1e6);
    else [...d.w].forEach((p) => { state.v[p][d.v] = Math.min(n / (d.w.length * d.by), 1e6); });
    save(); results();
  }
  let last = null, lastAt = 0;
  // Two quick taps count as a double click, because phones do not always send one.
  document.addEventListener("click", (e) => {
    const el = e.target.closest(".edit1"); if (!el) return; e.preventDefault(); // Inside a summary, a click would open the list.
    const again = last === el.dataset.o && e.timeStamp - lastAt < 450; last = el.dataset.o; lastAt = e.timeStamp;
    if (again || el.dataset.n !== undefined) type(el);
  });
  document.addEventListener("input", (e) => {
    if (e.target.dataset.t !== undefined) { state.add[e.target.dataset.t].t = e.target.value.slice(0, 60); save(); }
    else if (e.target.closest(".typing")) typed(e.target);
  });
  document.addEventListener("focusout", (e) => {
    const el = e.target.closest?.(".typing"); if (!el || e.target === el) return; const d = el.dataset; // The price itself also loses focus, when its field opens.
    if (!e.target.value.trim() && d.v !== undefined) { [...d.w].forEach((p) => { delete state.v[p][d.v]; }); save(); }
    el.classList.remove("typing"); results();
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target, box = t.closest(".typing");
    if (box && t.matches("input")) { if (e.key === "Escape") { state = clean(JSON.parse(before)); t.value = 0; save(); } if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); t.blur(); box.focus(); } e.stopPropagation(); }
    else if (e.key !== "Enter") return;
    else if (t.matches(".own")) t.blur();
    else if (t.matches(".edit1")) { e.preventDefault(); type(t); }
    else t.closest("#ring g")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });

  // The text of an i button. Pointing at it shows the text, a click keeps it open until a click anywhere else, Escape or a scroll.
  let tipAt = null, kept = false;
  const closeTip = () => { $("pop").hidden = true; tipAt?.setAttribute("aria-expanded", false); tipAt = null; kept = false; };
  function openTip(b, keep) {
    if (tipAt !== b) closeTip();
    tipAt = b; kept = keep; b.setAttribute("aria-expanded", true); const pop = $("pop"), at = b.getBoundingClientRect(); pop.innerHTML = texts.get(b.dataset.tip); pop.hidden = false;
    const w = pop.offsetWidth, h = pop.offsetHeight, low = at.bottom + 8;
    pop.style.left = `${Math.max(12, Math.min(at.left + at.width / 2 - w / 2, innerWidth - w - 12))}px`; pop.style.top = `${low + h > innerHeight - 12 ? Math.max(12, at.top - h - 8) : low}px`;
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".tip"); if (b) { e.preventDefault(); if (tipAt === b && kept) closeTip(); else openTip(b, true); } else if (!e.target.closest("#pop")) closeTip(); });
  document.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse" || kept) return; const b = e.target.closest(".tip"); if (b) openTip(b, false); else if (tipAt) closeTip(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tipAt) closeTip(); });
  document.addEventListener("scroll", () => { if (tipAt) closeTip(); }, true);
  // A part or group that is opened or closed stays that way.
  document.addEventListener("toggle", (e) => { const id = e.target.dataset?.fold; if (id && e.target.isConnected) { fold(id, e.target.open); if (tipAt) closeTip(); } }, true);

  // Pointing at the photo of an activity shows it large, a click opens its window.
  const hush = () => { $("zoom").hidden = true; };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return; const b = e.target.closest(".pic"); if (!b) return hush();
    const at = b.getBoundingClientRect(), z = $("zoom"), W = 340, H = 240;
    z.innerHTML = img(shot(items.get(b.dataset.show).photo)); z.hidden = false;
    z.style.left = `${Math.max(12, Math.min(at.right + 12, innerWidth - W - 12))}px`; z.style.top = `${Math.max(12, Math.min(at.top + at.height / 2 - H / 2, innerHeight - H - 12))}px`;
  });
  function show(r) {
    const ps = who(), [wd, n] = r.day ? r.day.split("-")[1].match(/[a-z]+|\d+/g) : [], date = n && `${{ sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" }[wd]}, ${n < 4 ? "May" : "April"} ${n}`;
    hush(); $("about").innerHTML = `<div class="photo">${img(shot(r.photo))}<button type="button" data-close aria-label="Close">&times;</button></div><h2>${esc(r.name)}</h2><p class="when">${date || "No Day Picked"} | ${money(val(ps[0], r))} per Person</p><p>${esc(r.about)}</p>${r.day ? `<a href="./#${r.day}">See the Day</a>` : ""}`;
    $("about").showModal();
  }
  $("about").addEventListener("click", (e) => { if (e.target === $("about") || e.target.closest("[data-close]")) $("about").close(); });

  document.addEventListener("change", (e) => {
    const d = e.target.dataset, i = pair();
    if (d.pick) state.pick[i][d.pick] = e.target.value;
    else if (d.swap) state.pick[i][d.swap] = choices.get(d.swap).swap[i][e.target.checked ? 0 : 1];
    else if (d.on) who().forEach((p) => { state.on[p][d.on] = e.target.checked; });
    else return;
    done();
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button, #ring [data-go]"); if (!b) return; const d = b.dataset;
    if (d.view) { state.view = +d.view; done(); }
    else if (d.show) show(items.get(d.show));
    else if (d.step) { const i = pair(), r = items.get(d.step); state.num[i][r.id] = Math.max(0, Math.min(20, count(i, r) + +d.by)); done(); }
    else if (d.go) { const to = $(`c-${d.go}`); if (to.dataset.fold) to.open = true; to.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
    else if (d.add) { state.add.push({ c: d.add, t: "", n: 0, w: [...who()] }); done(); document.querySelector(`[data-t="${state.add.length - 1}"]`).focus(); }
    else if (d.drop) { state.add.splice(+d.drop, 1); done(); }
    else if (b.id === "reset") { if (confirm("Go back to the suggested numbers? Your changes on this device are removed.")) { state = { ...fresh(), view: state.view }; done(); } }
    else if (b.id === "keep") { linked = null; history.replaceState(null, "", location.pathname); done(); }
    else if (b.id === "mine") { linked = null; state = clean(saved()); history.replaceState(null, "", location.pathname); draw(); }
    else if (b.id === "copy") {
      const url = `${location.origin}${location.pathname}#c=${pack(state)}`;
      try { await navigator.clipboard.writeText(url); b.textContent = "Copied"; } catch { prompt("Copy this link:", url); }
      setTimeout(() => { b.textContent = "Copy Link"; }, 1800);
    }
  });
  document.querySelector("aside").addEventListener("pointerover", (e) => { const g = e.target.closest("[data-go]"); point(g?.dataset.go); });
  document.querySelector("aside").addEventListener("pointerleave", () => point());
  addEventListener("hashchange", () => { if (location.hash.startsWith("#c=")) location.reload(); });
  $("foot").innerHTML = `<b>Double-click any price to change it.</b> Prices From December 2026. <a href="credits.html">Photo Credits</a>`;
  draw();
})();
