// The budget page. Everything is kept per person in dollars. The page shows one person or one couple, and an edit goes to everyone shown.
// Prices (v) and ticks (on) are kept per person, choices (pick) per couple. They are saved in this browser, and "Copy Link" puts them in the address after #c=.
(() => {
  const B = window.BUDGET, KEY = "trip-budget-2", $ = (id) => document.getElementById(id), NAMES = B.people, ALL = Object.keys(NAMES);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${window.TRIP_ICONS[n]}"/></svg>`;
  const sum = (l, f) => l.reduce((n, x) => n + f(x), 0);

  const items = new Map(), choices = new Map();
  B.cats.forEach((c) => c.rows.forEach((r) => { if (r.options) choices.set(r.id, r); (r.options || [r]).forEach((l) => { if (items.has(l.id)) console.error("Budget id used twice:", l.id); items.set(l.id, l); }); }));
  const base = (l, p) => (l.usd ?? (l.couple !== undefined ? l.couple / 2 : l.yen / B.rate)) / (l.half?.includes(p) ? 2 : 1);

  const each = (f) => Object.fromEntries(ALL.map((p) => [p, f(p)]));
  const fresh = () => ({ view: 0, cur: "usd", v: each(() => ({})), on: each(() => ({})), pick: [{}, {}], add: [] });
  // Only known ids, sane numbers and short names get in, because a link can come from anyone.
  const clean = (raw) => {
    const s = fresh(), num = (n) => typeof n === "number" && n >= 0 && n <= 1e6; if (!raw || typeof raw !== "object") return s;
    if (B.views[raw.view]) s.view = +raw.view;
    if (raw.cur === "yen") s.cur = "yen";
    ALL.forEach((p) => {
      for (const [k, n] of Object.entries(raw.v?.[p] || {})) if (items.has(k) && num(n)) s.v[p][k] = n;
      for (const [k, b] of Object.entries(raw.on?.[p] || {})) if (items.has(k)) s.on[p][k] = !!b;
    });
    // The flight prices cannot be edited, so an edit from an older version of the page is dropped.
    choices.get("flight").options.forEach((l) => ALL.forEach((p) => { delete s.v[p][l.id]; }));
    [0, 1].forEach((i) => { for (const [k, o] of Object.entries(raw.pick?.[i] || {})) { const r = choices.get(k); if (r && (r.swap ? r.swap[i].includes(o) : r.options.some((x) => x.id === o))) s.pick[i][k] = o; } });
    if (Array.isArray(raw.add)) s.add = raw.add.slice(0, 60).filter((a) => a && B.cats.some((c) => c.id === a.c && c.add) && Array.isArray(a.w) && num(a.n)).map((a) => ({ c: a.c, t: String(a.t ?? "").slice(0, 60), n: a.n, w: ALL.filter((p) => a.w.includes(p)) }));
    return s;
  };
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const pack = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unpack = (t) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };

  let linked = location.hash.startsWith("#c=") ? unpack(location.hash.slice(3)) : null, state = clean(linked || saved());
  const tips = new Set();
  const save = () => { if (linked) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  // What one person pays. A line costs its price times its fixed count, divided by the people who share it.
  const val = (p, l) => state.v[p][l.id] ?? base(l, p), isOn = (p, l) => state.on[p][l.id] ?? !l.off, times = (r) => (r.n || 1) / (r.share || 1);
  const coupleOf = (p) => B.couples.findIndex((c) => c.includes(p));
  const chosen = (i, r) => items.get(state.pick[i][r.id] || r.pick[i]);
  const cost = (p, r) => r.options ? val(p, chosen(coupleOf(p), r)) : isOn(p, r) ? val(p, r) * times(r) : 0;
  const costCat = (p, c) => sum(c.rows, (r) => cost(p, r)) + sum(state.add, (a) => a.c === c.id && a.w.includes(p) ? a.n : 0);
  const costAll = (p) => sum(B.cats, (c) => costCat(p, c));
  const inCash = (p) => B.yenCash.day * B.yenCash.days / B.rate + sum(B.cats, (c) => sum(c.rows, (r) => r.cash ? cost(p, r) : 0));

  // Every view is one person or one couple, so all people shown share the same choices.
  const who = () => B.views[state.view], pair = () => coupleOf(who()[0]), label = (ps) => ps.map((p) => NAMES[p]).join(" + ");
  const figure = (n) => (state.cur === "yen" ? Math.round(n * B.rate / 10) * 10 : Math.round(n)).toLocaleString("en-US");
  const sign = () => state.cur === "yen" ? "¥" : "$", money = (n) => sign() + figure(n);
  const out = (key, html, cls = "") => `<output data-o="${key}"${cls ? ` class="${cls}"` : ""}>${html}</output>`;
  const amount = (attr, n, name) => `<label class="amt"><span>${sign()}</span><input inputmode="decimal" autocomplete="off" ${attr} value="${figure(n)}" aria-label="${esc(name)}, ${state.cur === "yen" ? "yen" : "dollars"}"></label>`;
  // The price of a line is typed as its total. by: what turns the saved price into that total.
  const change = (l, ps, by = 1) => amount(`data-v="${l.id}" data-w="${ps.join("")}" data-by="${by}"`, sum(ps, (p) => val(p, l)) * by, l.name);
  const more = (id, name, text) => text ? `<button type="button" class="tip" data-tip="${id}" aria-expanded="${tips.has(id)}" aria-label="About ${esc(name)}">i</button>` : "";
  const tipBox = (id, text) => text && tips.has(id) ? `<div class="info">${text}</div>` : "";
  const check = (r) => `<input type="checkbox" class="check" data-on="${r.id}"${who().every((p) => isOn(p, r)) ? " checked" : ""} aria-label="Count ${esc(r.name)}">`;

  // The i button never starts a line of its own.
  const named = (r) => r.info ? esc(r.name).replace(/\S+$/, (w) => `<span class="keep">${w}${more(r.id, r.name, r.info)}</span>`) : esc(r.name);
  function simple(r) {
    const ps = who(), on = !r.tick || ps.some((p) => isOn(p, r)), note = esc(r.note || "") + (r.per ? `${r.note ? " | " : ""}${out(`${r.id}-n`, money(sum(ps, (p) => cost(p, r)) / r.n))} ${r.per}` : "");
    return `<div class="row${on ? "" : " off"}">${r.tick ? check(r) : ""}<span class="what"><b>${named(r)}</b>${note ? `<small>${note}</small>` : ""}</span>${on ? change(r, ps, times(r)) : out(r.id, money(0))}</div>${tipBox(r.id, r.info)}`;
  }
  // Two ways to pay: one checkbox.
  function swap(r) {
    const ps = who(), i = pair(), now = chosen(i, r);
    return `<div class="row"><span class="what"><b>${esc(r.name || now.name)}</b><small>${esc(now.note)}</small><label class="switch"><input type="checkbox" class="check" data-swap="${r.id}"${now.id === r.swap[i][0] ? " checked" : ""}>${esc(r.label[i])}</label></span>${out(r.id, money(sum(ps, (p) => cost(p, r))))}</div>`;
  }
  function choice(r, open) {
    const ps = who(), i = pair(), now = chosen(i, r), total = sum(ps, (p) => cost(p, r)), rooms = !!r.nights, pays = rooms ? B.couples[i] : ps;
    const link = (l) => l.url ? ` <a href="${esc(l.url)}" target="_blank" rel="noopener">See Plan</a>` : "";
    return `<details class="pickone" data-k="${r.id}"${open.has(r.id) ? " open" : ""}><summary class="row"><span class="what"><b>${esc(r.name)} - ${esc(now.name)}</b><small>${rooms ? `${r.nights} Nights | ${total ? `${out(`${r.id}-n`, money(total / r.nights))} a Night` : esc(now.note)}` : `${esc(now.note)}${link(now)}`}</small></span>${out(r.id, money(total))}</summary><div class="opts">${r.options.map((l) => `<div class="opt${l === now ? " on" : ""}"><label><input type="radio" name="${r.id}" data-pick="${r.id}" value="${l.id}"${l === now ? " checked" : ""}><span>${esc(l.name)}<small>${esc(l.note)}${link(l)}</small></span></label>${amount(`data-v="${l.id}" data-w="${pays.join("")}" data-by="${ps.length / pays.length}"`, sum(ps, (p) => val(p, l)), l.name)}</div>`).join("")}</div></details>`;
  }
  const own = (c) => { const ps = who(); return state.add.map((a, i) => { const here = ps.filter((p) => a.w.includes(p)); return a.c === c.id && here.length ? `<div class="row"><span class="what mine"><button type="button" data-drop="${i}" aria-label="Remove this line">&times;</button><input class="own" data-t="${i}" value="${esc(a.t)}" maxlength="60" placeholder="What Is It?" aria-label="Name"></span>${amount(`data-n="${i}" data-c="${here.length}"`, a.n * here.length, a.t || "New line")}</div>` : ""; }).join("") + (c.add ? `<button type="button" class="plus" data-add="${c.id}">+ Add</button>` : ""); };
  // An activity: a checkbox, a small photo and its price. Off, it shows the price it would add.
  const pic = (id) => { const f = window.TRIP_PHOTOS?.[id]?.[0]; return `<span class="pic">${f ? `<img src="${esc(f.src)}" alt="" loading="lazy"${f.focus ? ` style="object-position: ${f.focus}"` : ""}>` : ""}</span>`; };
  const thing = (r) => { const ps = who(), has = ps.filter((p) => isOn(p, r)); return `<div class="row thing${has.length ? "" : " off"}"><label>${check(r)}${r.photo ? pic(r.photo) : ""}<b>${esc(r.name)}${has.length && has.length < ps.length ? ` <small>${label(has)}</small>` : ""}</b></label>${change(r, has.length ? has : ps)}</div>`; };
  function list(c) {
    const of = (f) => c.rows.filter(f).map(thing).join("");
    return `<div class="box">${of((r) => !r.maybe)}${own(c)}</div><h3>Maybe</h3><div class="box">${of((r) => r.maybe)}</div><p class="free"><b>Free</b> ${c.free.map(esc).join(", ")}</p>`;
  }
  const lines = (c, open) => c.rows.map((r) => r.swap ? swap(r) : r.options ? choice(r, open) : simple(r)).join("") + own(c);
  // solo: one amount and nothing else, so it stands in the header.
  const card = (c, open) => `<section class="card" id="c-${c.id}" style="--c:${c.color}"><header><i>${icon(c.icon)}</i><h2>${esc(c.name)}</h2>${c.solo ? change(c.rows[0], who()) : out(`c-${c.id}`, money(sum(who(), (p) => costCat(p, c))))}</header>${c.solo ? "" : c.free ? list(c) : `<div class="box">${lines(c, open)}</div>`}</section>`;
  function yenCash() {
    const n = sum(who(), inCash), text = B.yenCash.info;
    return `<section class="card" id="cash"><header><i>${icon("wallet")}</i><h2>Cash to Hold${more("yen", "cash to hold", text)}<small>Included in the Total</small></h2>${out("yen", `¥${(Math.ceil(n * B.rate / 1000) * 1000).toLocaleString("en-US")}<small>$${Math.round(n).toLocaleString("en-US")}</small>`)}</header>${tipBox("yen", text)}</section>`;
  }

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
    $("mid").innerHTML = `<b>${money(total)}</b><small>${label(ps)}</small>`; $("mid").classList.toggle("long", money(total).length > 8);
    $("under").textContent = ps.length > 1 ? `${money(total / ps.length)} Per Person` : "";
    $("who").innerHTML = B.views.map((v, i) => `<button type="button" data-view="${i}" aria-pressed="${i === state.view}" class="of${v.length}">${label(v)}<small>${money(sum(v, costAll))}</small></button>`).join("");
  }
  function point(id) {
    document.querySelectorAll("#ring [data-go]").forEach((a) => a.classList.toggle("dim", !!id && a.dataset.go !== id));
    const ps = who(), c = B.cats.find((x) => x.id === id), total = sum(ps, costAll), n = c ? sum(ps, (p) => costCat(p, c)) : total;
    $("mid").innerHTML = `<b>${money(n)}</b><small>${c ? `${total ? Math.round(n / total * 100) : 0}% of Total` : label(ps)}</small>`;
  }

  // Three columns: side 1, 2 and 3 in budget-data.js.
  const build = () => { const open = new Set([...document.querySelectorAll(".pickone[open]")].map((d) => d.dataset.k)); return [1, 2, 3].map((n) => `<div class="col">${B.cats.filter((c) => c.side === n).map((c) => card(c, open)).join("")}${n === 1 ? yenCash() : ""}</div>`).join(""); };
  const same = (el) => el?.dataset && [...el.attributes].filter((a) => a.name.startsWith("data-")).map((a) => `[${a.name}="${a.value}"]`).join("");
  function draw() {
    const focus = same(document.activeElement);
    $("cats").innerHTML = build(); $("cats").classList.toggle("yen", state.cur === "yen"); ring();
    // A checkbox that only some of the people shown have ticked.
    document.querySelectorAll("input[data-on]").forEach((b) => { const has = who().filter((p) => isOn(p, items.get(b.dataset.on))).length; b.indeterminate = has > 0 && has < who().length; });
    document.querySelectorAll("[data-cur]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cur === state.cur));
    $("shared").hidden = !linked;
    if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }
  // Only the results, so typing keeps its place.
  function results() { const t = document.createElement("template"); t.innerHTML = build(); t.content.querySelectorAll("[data-o]").forEach((o) => { const live = document.querySelector(`#cats [data-o="${o.dataset.o}"]`); if (live) live.innerHTML = o.innerHTML; }); ring(); }
  const done = () => { save(); draw(); };

  document.addEventListener("input", (e) => {
    const d = e.target.dataset;
    if (d.t !== undefined) { state.add[d.t].t = e.target.value.slice(0, 60); save(); return; }
    if (d.v === undefined && d.n === undefined) return;
    const typed = parseFloat(e.target.value.replace(/[^\d.]/g, "")), n = Math.min(Number.isFinite(typed) ? typed : 0, 1e8) / (state.cur === "yen" ? B.rate : 1);
    if (d.n !== undefined) state.add[d.n].n = Math.min(n / d.c, 1e6);
    else [...d.w].forEach((p) => { state.v[p][d.v] = Math.min(n / (d.w.length * d.by), 1e6); });
    save(); results();
  });
  document.addEventListener("focusin", (e) => { if (e.target.closest(".amt")) e.target.select(); });
  // An emptied price goes back to the suggested one.
  document.addEventListener("focusout", (e) => { const d = e.target.dataset; if (d?.v !== undefined && !e.target.value.trim()) { [...d.w].forEach((p) => { delete state.v[p][d.v]; }); save(); setTimeout(draw); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".amt input, .own")) e.target.blur(); else if (e.key === "Enter") e.target.closest("#ring g")?.dispatchEvent(new MouseEvent("click", { bubbles: true })); });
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
    else if (d.cur) { state.cur = d.cur; done(); }
    else if (d.tip) { tips.has(d.tip) ? tips.delete(d.tip) : tips.add(d.tip); draw(); }
    else if (d.go) $(`c-${d.go}`).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    else if (d.add) { state.add.push({ c: d.add, t: "", n: 0, w: [...who()] }); done(); document.querySelector(`[data-t="${state.add.length - 1}"]`).focus(); }
    else if (d.drop) { state.add.splice(+d.drop, 1); done(); }
    else if (b.id === "reset") { if (confirm("Go back to the suggested numbers? Your changes on this device are removed.")) { state = { ...fresh(), view: state.view, cur: state.cur }; done(); } }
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
  $("foot").innerHTML = `Prices From December 2026, ¥${B.rate} to $1. <a href="credits.html">Photo Credits</a>`;
  draw();
})();
