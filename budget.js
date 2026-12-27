// The budget page. Everything is kept per person in dollars. The page shows the sum of the people picked at the top, and an edit goes to all of them.
// Prices (v), counts (q) and ticks (on) are kept per person, choices (pick) per couple. They are saved in this browser, and "Copy link" puts them in the address after #c=.
(() => {
  const B = window.BUDGET, KEY = "trip-budget-2", $ = (id) => document.getElementById(id), NAMES = B.people, ALL = Object.keys(NAMES);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${window.TRIP_ICONS[n]}"/></svg>`;
  const avg = (l) => l.reduce((n, x) => n + x, 0) / l.length, sum = (l, f) => l.reduce((n, x) => n + f(x), 0);

  const items = new Map(), choices = new Map();
  B.cats.forEach((c) => c.rows.forEach((r) => { if (r.options) choices.set(r.id, r); (r.options || [r]).forEach((l) => { if (items.has(l.id)) console.error("Budget id used twice:", l.id); items.set(l.id, l); }); }));
  const base = (l) => l.usd ?? (l.couple !== undefined ? l.couple / 2 : l.yen / B.rate);

  const each = (f) => Object.fromEntries(ALL.map((p) => [p, f(p)]));
  const fresh = () => ({ view: 0, cur: "usd", allCash: false, share: B.yenCash.share, v: each(() => ({})), q: each(() => ({})), on: each(() => ({})), pick: [{}, {}], add: [] });
  // Only known ids, sane numbers and short names get in, because a link can come from anyone.
  const clean = (raw) => {
    const s = fresh(), num = (n) => typeof n === "number" && n >= 0 && n <= 1e6; if (!raw || typeof raw !== "object") return s;
    if (B.views[raw.view]) s.view = +raw.view;
    if (raw.cur === "yen") s.cur = "yen";
    s.allCash = raw.allCash === true;
    if (B.yenCash.shares.includes(raw.share)) s.share = raw.share;
    ALL.forEach((p) => {
      for (const [k, n] of Object.entries(raw.v?.[p] || {})) if (items.has(k) && num(n)) s.v[p][k] = n;
      for (const [k, n] of Object.entries(raw.q?.[p] || {})) if (items.get(k)?.n && num(n) && n <= 99) s.q[p][k] = Math.round(n);
      for (const [k, b] of Object.entries(raw.on?.[p] || {})) if (items.has(k)) s.on[p][k] = !!b;
    });
    [0, 1].forEach((i) => { for (const [k, o] of Object.entries(raw.pick?.[i] || {})) if (choices.get(k)?.options.some((x) => x.id === o)) s.pick[i][k] = o; });
    if (Array.isArray(raw.add)) s.add = raw.add.slice(0, 60).filter((a) => a && B.cats.some((c) => c.id === a.c && c.add) && Array.isArray(a.w) && num(a.n)).map((a) => ({ c: a.c, t: String(a.t ?? "").slice(0, 60), n: a.n, w: ALL.filter((p) => a.w.includes(p)) }));
    return s;
  };
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const pack = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unpack = (t) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };

  let linked = location.hash.startsWith("#c=") ? unpack(location.hash.slice(3)) : null, state = clean(linked || saved()), editing = false;
  const save = () => { if (linked) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  // What one person pays
  const val = (p, l) => state.v[p][l.id] ?? base(l), qty = (p, l) => state.q[p][l.id] ?? l.n, isOn = (p, l) => state.on[p][l.id] ?? !l.off;
  const coupleOf = (p) => B.couples.findIndex((c) => c.includes(p));
  const chosen = (i, r) => { const o = state.pick[i][r.id] || r.pick[i]; return items.get((state.allCash && r.cash?.[o]) || o); };
  const cost = (p, r) => r.options ? val(p, chosen(coupleOf(p), r)) : isOn(p, r) ? val(p, r) * (r.n ? qty(p, r) * (r.times || 1) : 1) : 0;
  const costCat = (p, c) => sum(c.rows, (r) => cost(p, r)) + sum(state.add, (a) => a.c === c.id && a.w.includes(p) ? a.n : 0);
  const costAll = (p) => sum(B.cats, (c) => costCat(p, c));
  const inCash = (p, part) => sum(B.cats, (c) => sum(c.rows, (r) => r.cash === part ? cost(p, r) : 0)) * (part === "food" ? state.share / 100 : 1);

  const who = () => B.views[state.view], label = (ps) => ps.length === ALL.length ? "All four" : ps.map((p) => NAMES[p]).join(" + ");
  const figure = (n, small) => state.cur === "yen" ? (small ? Math.round(n * B.rate) : Math.round(n * B.rate / 10) * 10).toLocaleString("en-US") : small && n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US");
  const sign = () => state.cur === "yen" ? "¥" : "$", money = (n, small) => sign() + figure(n, small);
  const out = (key, html, cls = "") => `<output data-o="${key}"${cls ? ` class="${cls}"` : ""}>${html}</output>`;
  const amount = (attr, n, name, small) => `<label class="amt${small ? " tiny" : ""}"><span>${sign()}</span><input inputmode="decimal" autocomplete="off" ${attr} value="${figure(n, small)}" aria-label="${esc(name)}, ${state.cur === "yen" ? "yen" : "dollars"}"></label>`;

  const change = (l, ps, total) => amount(`data-v="${l.id}" data-w="${ps.join("")}"`, total, l.name);
  function simple(r) {
    const ps = who();
    if (!r.n) return `<div class="row"><span class="what"><b>${esc(r.name)}</b>${r.guess ? "<small>Guess</small>" : ""}</span>${change(r, ps, sum(ps, (p) => val(p, r)))}</div>`;
    const n = Math.round(avg(ps.map((p) => qty(p, r))) * 10) / 10;
    return `<div class="row"><span class="what"><b>${esc(r.name)}</b><span class="calc">${amount(`data-v="${r.id}" data-w="${ps.join("")}" data-one="1"`, avg(ps.map((p) => val(p, r))), `${r.name}, ${r.unit}`, true)} ${r.unit} &times; <span class="step"><button type="button" data-q="${r.id}" data-by="-1" aria-label="Fewer: ${esc(r.name)}">&minus;</button><i>${n}</i><button type="button" data-q="${r.id}" data-by="1" aria-label="More: ${esc(r.name)}">+</button></span> ${r.count}${r.times ? ` &times; ${r.times} ${r.timesOf}` : ""}</span></span>${out(r.id, money(sum(ps, (p) => cost(p, r))))}</div>`;
  }
  // Two couples with the same choice share one row. With different choices, or for the flight and Shibuya, each couple has its own.
  function choice(r, open) {
    const ps = who(), mine = [...new Set(ps.map(coupleOf))], apart = mine.length > 1 && (r.split || chosen(0, r) !== chosen(1, r));
    return (apart ? mine.map((i) => [i]) : [mine]).map((set) => {
      const now = chosen(set[0], r), here = ps.filter((p) => set.includes(coupleOf(p))), pays = r.room ? ALL.filter((p) => set.includes(coupleOf(p))) : here, key = `${r.id}-${set.join("")}`, total = sum(here, (p) => cost(p, r));
      const title = [r.name, apart ? label(here) : ""].filter(Boolean).join(", ");
      const under = [title ? esc(now.name) : esc(now.note || ""), r.nights && total ? out(`${key}-n`, `${money(total / r.nights)} a night`) : title && (r.split) ? esc(now.note || "") : ""].filter(Boolean).join(" | ");
      return `<details class="pickone" data-k="${key}"${open.has(key) ? " open" : ""}><summary class="row"><span class="what"><b>${esc(title || now.name)}</b><small>${under}</small></span>${out(key, money(total))}</summary><div class="opts">${r.options.map((l) => `<div class="opt${l === now ? " on" : ""}"><label><input type="radio" name="${key}" data-pick="${r.id}" data-set="${set.join("")}" value="${l.id}"${l === now ? " checked" : ""}><span>${esc(l.name)}<small>${esc(l.note || "")}</small></span></label>${amount(`data-v="${l.id}" data-w="${pays.join("")}" data-part="${here.length / pays.length}"`, sum(here, (p) => val(p, l)), l.name)}</div>`).join("")}</div></details>`;
    }).join("");
  }
  const own = (c) => { const ps = who(); return state.add.map((a, i) => { const here = ps.filter((p) => a.w.includes(p)); return a.c === c.id && here.length ? `<div class="row"><span class="what mine"><button type="button" data-drop="${i}" aria-label="Remove this line">&times;</button><input class="own" data-t="${i}" value="${esc(a.t)}" maxlength="60" placeholder="What is it?" aria-label="Name"></span>${amount(`data-n="${i}" data-c="${here.length}"`, a.n * here.length, a.t || "New line")}</div>` : ""; }).join("") + (c.add ? `<button type="button" class="plus" data-add="${c.id}">+ Add</button>` : ""); };
  function tile(r) {
    const ps = who(), has = ps.filter((p) => isOn(p, r)), src = r.photo && window.TRIP_PHOTOS?.[r.photo]?.[0]?.src, price = sum(has.length ? has : ps, (p) => val(p, r));
    const inner = `${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ""}<span><b>${esc(r.name)}</b>`;
    if (editing) return `<div class="tile">${inner}${amount(`data-v="${r.id}" data-w="${ps.join("")}"`, sum(ps, (p) => val(p, r)), r.name)}</span></div>`;
    return `<button type="button" class="tile" data-on="${r.id}" aria-pressed="${has.length === ps.length ? "true" : has.length ? "mixed" : "false"}">${inner}<small>${money(price)}${has.length && has.length < ps.length ? `, ${label(has)}` : ""}</small></span></button>`;
  }
  const tiles = (c) => `<h3>Paid</h3><div class="tiles">${c.rows.filter((r) => !r.maybe).map(tile).join("")}</div><h3>Maybe</h3><div class="tiles">${c.rows.filter((r) => r.maybe).map(tile).join("")}</div><h3>Free</h3><div class="free">${c.free.map((f) => `<span>${esc(f)}</span>`).join("")}</div>`;
  const card = (c, open) => `<section class="card" id="c-${c.id}" style="--c:${c.color}"><header><i>${icon(c.icon)}</i><span><h2>${esc(c.name)}</h2>${c.about ? `<small>${esc(c.about)}</small>` : ""}</span>${c.tiles ? `<button type="button" id="prices" aria-pressed="${editing}">${editing ? "Done" : "Edit prices"}</button>` : ""}${out(`c-${c.id}`, money(sum(who(), (p) => costCat(p, c))))}</header>${c.tiles ? tiles(c) : c.rows.map((r) => r.options ? choice(r, open) : simple(r)).join("")}${own(c)}</section>`;
  function yenCard() {
    const ps = who(), parts = Object.entries(B.yenCash.parts).map(([k, name]) => [k, name, sum(ps, (p) => inCash(p, k))]), all = sum(parts, (x) => x[2]);
    return `<section class="card" id="c-yen" style="--c:#48484f"><header><i>${icon("currency_yen")}</i><span><h2>Yen cash to bring</h2><small>Part of the total, not extra</small></span>${out("yen", `¥${(Math.ceil(all * B.rate / 1000) * 1000).toLocaleString("en-US")}<small>$${Math.round(all).toLocaleString("en-US")}</small>`)}</header>
      ${parts.map(([k, name, n]) => `<div class="row"><span class="what"><b>${name}</b>${k === "food" ? `<span class="pair shares" role="group" aria-label="Food paid in cash">${B.yenCash.shares.map((s) => `<button type="button" data-share="${s}" aria-pressed="${s === state.share}">${s}% cash</button>`).join("")}</span>` : ""}</span>${out(`y-${k}`, money(n))}</div>`).join("")}</section>`;
  }

  // The ring: one arc per part, with a small gap. Pointing at an arc or a name shows its share in the middle.
  const R = 84, ROUND = 2 * Math.PI * R;
  function ring() {
    const ps = who(), sums = B.cats.map((c) => sum(ps, (p) => costCat(p, c))), total = sum(sums, (x) => x); let at = 0;
    const arcs = B.cats.map((c, i) => { const len = total ? sums[i] / total * ROUND : 0, arc = len > .5 ? `<circle data-go="${c.id}" r="${R}" cx="110" cy="110" stroke="${c.color}" stroke-dasharray="${Math.max(len - 2.5, .8)} ${ROUND}" stroke-dashoffset="${-at}"><title>${esc(c.name)}, ${money(sums[i])}</title></circle>` : ""; at += len; return arc; }).join("");
    $("ring").innerHTML = arcs;
    $("mid").innerHTML = `<b>${money(total)}</b><small>${label(ps)}</small>`; $("mid").classList.toggle("long", money(total).length > 8);
    $("parts").innerHTML = B.cats.map((c, i) => `<button type="button" data-go="${c.id}"><i style="background:${c.color}"></i>${esc(c.name)}<span>${money(sums[i])}</span></button>`).join("");
    $("under").textContent = `${ps.length > 1 ? `${money(total / ps.length)} per person. ` : ""}${money(total - sums[0])} without flights`;
    $("who").innerHTML = B.views.map((v, i) => `<button type="button" data-view="${i}" aria-pressed="${i === state.view}" class="of${v.length}">${label(v)}<small>${money(sum(v, costAll))}</small></button>`).join("");
  }
  function point(id) {
    document.querySelectorAll("#ring circle").forEach((a) => a.classList.toggle("dim", !!id && a.dataset.go !== id));
    const ps = who(), c = B.cats.find((x) => x.id === id), total = sum(ps, costAll), n = c ? sum(ps, (p) => costCat(p, c)) : total;
    $("mid").innerHTML = `<b>${money(n)}</b><small>${c ? `${esc(c.name)}, ${total ? Math.round(n / total * 100) : 0}%` : label(ps)}</small>`;
  }

  const build = () => { const open = new Set([...document.querySelectorAll(".pickone[open]")].map((d) => d.dataset.k)), of = (n) => B.cats.filter((c) => c.side === n).map((c) => card(c, open)).join(""); return `<div class="col">${of(1)}</div><div class="col">${of(2)}${yenCard()}</div>${B.cats.filter((c) => !c.side).map((c) => card(c, open)).join("")}`; };
  const same = (el) => el?.dataset && [...el.attributes].filter((a) => a.name.startsWith("data-")).map((a) => `[${a.name}="${a.value}"]`).join("");
  function draw() {
    const focus = same(document.activeElement);
    $("cats").innerHTML = build(); $("cats").classList.toggle("yen", state.cur === "yen"); ring();
    document.querySelectorAll("[data-cur]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cur === state.cur));
    document.querySelectorAll("[data-cash]").forEach((b) => b.setAttribute("aria-pressed", (b.dataset.cash === "1") === state.allCash));
    $("shared").hidden = !linked;
    if (focus) document.querySelector(focus)?.focus({ preventScroll: true });
  }
  // Only the results, so typing keeps its place.
  function results() { const t = document.createElement("template"); t.innerHTML = build(); t.content.querySelectorAll("[data-o]").forEach((o) => { const live = document.querySelector(`[data-o="${o.dataset.o}"]`); if (live) live.innerHTML = o.innerHTML; }); ring(); }
  const done = () => { save(); draw(); };

  document.addEventListener("input", (e) => {
    const d = e.target.dataset;
    if (d.t !== undefined) { state.add[d.t].t = e.target.value.slice(0, 60); save(); return; }
    if (d.v === undefined && d.n === undefined) return;
    const typed = parseFloat(e.target.value.replace(/[^\d.]/g, "")), n = Math.min(Number.isFinite(typed) ? typed : 0, 1e8) / (state.cur === "yen" ? B.rate : 1);
    if (d.n !== undefined) state.add[d.n].n = Math.min(n / d.c, 1e6);
    else [...d.w].forEach((p) => { state.v[p][d.v] = Math.min(d.one ? n : n / (d.w.length * (d.part || 1)), 1e6); });
    save(); results();
  });
  document.addEventListener("focusin", (e) => { if (e.target.closest(".amt")) e.target.select(); });
  // An emptied price goes back to the suggested one.
  document.addEventListener("focusout", (e) => { const d = e.target.dataset; if (d?.v !== undefined && !e.target.value.trim()) { [...d.w].forEach((p) => { delete state.v[p][d.v]; }); save(); setTimeout(draw); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".amt input, .own")) e.target.blur(); });
  document.addEventListener("change", (e) => {
    const d = e.target.dataset; if (!d.pick) return;
    // A pick made while "All cash" is on keeps what is on screen for the other choices.
    if (state.allCash) { choices.forEach((r) => { if (r.cash) [0, 1].forEach((i) => { state.pick[i][r.id] = chosen(i, r).id; }); }); state.allCash = false; }
    [...d.set].forEach((i) => { state.pick[i][d.pick] = e.target.value; }); done();
  });
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button, #ring circle"); if (!b) return; const d = b.dataset;
    if (d.view) { state.view = +d.view; done(); }
    else if (d.cur) { state.cur = d.cur; done(); }
    else if (d.cash) { state.allCash = d.cash === "1"; done(); }
    else if (d.share) { state.share = +d.share; done(); }
    else if (d.on) { const go = b.getAttribute("aria-pressed") !== "true"; who().forEach((p) => { state.on[p][d.on] = go; }); done(); }
    else if (d.q) { const l = items.get(d.q), n = Math.min(99, Math.max(0, Math.round(avg(who().map((p) => qty(p, l)))) + +d.by)); who().forEach((p) => { state.q[p][d.q] = n; }); done(); }
    else if (d.go) $(`c-${d.go}`).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    else if (d.add) { state.add.push({ c: d.add, t: "", n: 0, w: [...who()] }); done(); document.querySelector(`[data-t="${state.add.length - 1}"]`).focus(); }
    else if (d.drop) { state.add.splice(+d.drop, 1); done(); }
    else if (b.id === "prices") { editing = !editing; draw(); $("prices").focus({ preventScroll: true }); }
    else if (b.id === "reset") { if (confirm("Go back to the suggested numbers? Your changes on this device are removed.")) { state = { ...fresh(), view: state.view, cur: state.cur }; done(); } }
    else if (b.id === "keep") { linked = null; history.replaceState(null, "", location.pathname); done(); }
    else if (b.id === "mine") { linked = null; state = clean(saved()); history.replaceState(null, "", location.pathname); draw(); }
    else if (b.id === "copy") {
      const url = `${location.origin}${location.pathname}#c=${pack(state)}`;
      try { await navigator.clipboard.writeText(url); b.textContent = "Copied"; } catch { prompt("Copy this link:", url); }
      setTimeout(() => { b.textContent = "Copy link"; }, 1800);
    }
  });
  document.querySelector("aside").addEventListener("pointerover", (e) => { const g = e.target.closest("[data-go]"); point(g?.dataset.go); });
  document.querySelector("aside").addEventListener("pointerleave", () => point());
  addEventListener("hashchange", () => { if (location.hash.startsWith("#c=")) location.reload(); });
  $("foot").innerHTML = `Prices from December 2026, ¥${B.rate} to $1. <a href="credits.html">Photo credits</a>`;
  draw();
})();
