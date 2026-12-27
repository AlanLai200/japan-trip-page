// The budget page. Every amount is kept per person in dollars; "Per couple" only doubles what is shown.
// Edits (v), ticks (on), choices (pick) and own lines (add) are saved in this browser, and "Copy link" puts them in the address after #b=.
(() => {
  const B = window.BUDGET, KEY = "trip-budget", $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ICONS = window.TRIP_ICONS;
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
  const MEALS = ["Breakfast", "Lunch", "Dinner", "Snacks and drinks"];
  B.cats.find((c) => c.daily).groups = B.food.map(([id, day, plan, ...meals]) => ({ id, name: day, sub: plan, lines: meals.map(([yen, what], i) => ({ id: id + "blds"[i], name: MEALS[i], note: what, yen })) }));

  const lines = new Map(), picks = new Map(), groups = new Map();
  B.cats.forEach((c) => c.groups.forEach((g) => { groups.set(g.id, g); if (g.options) picks.set(g.id, g); (g.options || g.lines).forEach((l) => { if (lines.has(l.id)) console.error("Budget id used twice:", l.id); lines.set(l.id, l); }); }));
  const base = (l) => l.usd ?? (l.couple !== undefined ? l.couple / 2 : l.yen / B.rate);

  const fresh = () => ({ unit: 1, v: {}, on: {}, pick: {}, add: [] });
  // Only known ids, sane numbers and short names get in, because a link can come from anyone.
  const clean = (raw) => {
    const s = fresh(), num = (n) => typeof n === "number" && n >= 0 && n <= 1e6; if (!raw || typeof raw !== "object") return s;
    s.unit = raw.unit === 2 ? 2 : 1;
    for (const [k, n] of Object.entries(raw.v || {})) if (lines.has(k) && num(n)) s.v[k] = n;
    for (const [k, b] of Object.entries(raw.on || {})) if (lines.has(k)) s.on[k] = !!b;
    for (const [k, o] of Object.entries(raw.pick || {})) if (picks.get(k)?.options.some((x) => x.id === o)) s.pick[k] = o;
    if (Array.isArray(raw.add)) s.add = raw.add.slice(0, 60).filter((a) => a && groups.has(a.g) && !picks.has(a.g) && num(a.n)).map((a) => ({ g: a.g, t: String(a.t ?? "").slice(0, 60), n: a.n }));
    return s;
  };
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const pack = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unpack = (t) => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; } };

  let linked = location.hash.startsWith("#b=") ? unpack(location.hash.slice(3)) : null;
  let state = clean(linked || saved());
  const save = () => { if (linked) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

  const worth = (l) => state.v[l.id] ?? base(l), isOn = (l) => state.on[l.id] ?? !l.off, chosen = (g) => state.pick[g.id] || g.pick;
  const sumGroup = (g) => g.options ? worth(lines.get(chosen(g))) : g.lines.reduce((n, l) => n + (isOn(l) ? worth(l) : 0), 0) + state.add.reduce((n, a) => n + (a.g === g.id ? a.n : 0), 0);
  const sumCat = (c) => c.groups.reduce((n, g) => n + sumGroup(g), 0);
  const usd = (n) => `$${Math.round(n * state.unit).toLocaleString("en-US")}`, box = (n) => Math.round(n * state.unit).toLocaleString("en-US");

  const amount = (id, n, name, own) => `<label class="amt${own ? " own" : ""}"><span>$</span><input inputmode="decimal" autocomplete="off" data-${own === undefined ? "v" : "n"}="${id}" value="${box(n)}" aria-label="${esc(name)}, dollars"></label>`;
  const about = (l) => [l.guess ? "Guess" : "", l.yen && state.v[l.id] === undefined ? `¥${l.yen.toLocaleString("en-US")}` : "", l.note || ""].filter(Boolean).map(esc).join(". ");
  const line = (l) => `<div class="line${isOn(l) ? "" : " out"}"><label class="choose"><input type="checkbox" data-on="${l.id}"${isOn(l) ? " checked" : ""}><span><b>${esc(l.name)}</b><small>${about(l)}</small></span></label>${amount(l.id, worth(l), l.name)}</div>`;
  const option = (g) => (l) => `<div class="line${chosen(g) === l.id ? "" : " out"}"><label class="choose"><input type="radio" name="${g.id}" data-pick="${g.id}" value="${l.id}"${chosen(g) === l.id ? " checked" : ""}><span><b>${esc(l.name)}</b><small>${esc(l.note || "")}</small></span></label>${amount(l.id, worth(l), l.name)}</div>`;
  const inside = (g) => g.options ? g.options.map(option(g)).join("")
    : g.lines.map(line).join("") + state.add.map((a, i) => a.g === g.id ? `<div class="line"><span class="choose"><button type="button" data-drop="${i}" aria-label="Remove this line">&times;</button><input class="own" data-t="${i}" value="${esc(a.t)}" maxlength="60" placeholder="What is it?" aria-label="Name"></span>${amount(i, a.n, a.t || "New line", true)}</div>` : "").join("") + `<button type="button" class="plus" data-add="${g.id}">+ Add a line</button>`;
  const subOf = (g) => g.options && g.nights ? `${g.sub} | ${lines.get(chosen(g)).name}` : g.sub || "";
  const group = (c, open) => (g) => g.name ? `<details class="group" data-g="${g.id}"${open.has(g.id) ? " open" : ""}><summary><span><b>${esc(g.name)}</b><small data-sub="${g.id}">${esc(subOf(g))}</small></span><output data-sum="${g.id}"></output></summary><div class="lines">${inside(g)}</div></details>` : `<div class="lines" data-g="${g.id}">${inside(g)}</div>`;

  function draw() {
    const open = new Set([...document.querySelectorAll("details[open]")].map((d) => d.dataset.g || d.id));
    $("cats").innerHTML = B.cats.map((c) => `<details class="cat" id="c-${c.id}" style="--c:${c.color}"${open.has(`c-${c.id}`) ? " open" : ""}><summary><i>${icon(c.icon)}</i><span><b>${esc(c.name)}</b><small>${esc(c.about)}</small></span><output data-cat="${c.id}"></output></summary><div class="in">${c.groups.map(group(c, open)).join("")}</div></details>`).join("");
    figures();
  }
  // Only the numbers, so typing keeps its place.
  function figures() {
    const total = B.cats.reduce((n, c) => n + sumCat(c), 0), flights = sumCat(B.cats[0]);
    const cash = Object.entries(B.sets.at(-1)[1]).reduce((n, [g, o]) => n + worth(lines.get(o)) - sumGroup(groups.get(g)), total);
    $("total").textContent = usd(total);
    $("under").innerHTML = `${usd(total - flights)} without flights${cash - total > 1 ? `<br>${usd(cash)} at full cash prices` : ""}`;
    B.cats.forEach((c) => { document.querySelector(`[data-cat="${c.id}"]`).textContent = usd(sumCat(c)); });
    groups.forEach((g) => { const o = document.querySelector(`[data-sum="${g.id}"]`); if (o) o.textContent = usd(sumGroup(g)); const s = document.querySelector(`[data-sub="${g.id}"]`); if (s) s.textContent = subOf(g) + (g.nights ? ` | ${usd(sumGroup(g) / g.nights)} a night` : ""); });
    const food = B.cats.find((c) => c.daily); document.querySelector(`#c-${food.id} summary small`).textContent = `${food.about}. ${usd(sumCat(food) / food.groups.length)} a day on average`;
    if (!$("share").children.length) $("share").innerHTML = B.cats.map((c) => `<i style="background:${c.color}"></i>`).join("");
    B.cats.forEach((c, i) => { $("share").children[i].style.flexGrow = total ? sumCat(c) / total : 0; });
    $("parts").innerHTML = B.cats.map((c) => `<button type="button" data-go="${c.id}"><i style="background:${c.color}"></i>${esc(c.name)}<span>${usd(sumCat(c))}</span></button>`).join("");
    document.querySelectorAll("[data-unit]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.unit === state.unit));
    $("sets").innerHTML = B.sets.map(([name, p], i) => `<button type="button" data-set="${i}" aria-pressed="${Object.entries(p).every(([g, o]) => chosen(groups.get(g)) === o)}">${esc(name)}</button>`).join("");
    $("now").textContent = Object.keys(B.sets[0][1]).map((g) => lines.get(chosen(groups.get(g))).name).join(" | ");
    $("shared").hidden = !linked;
  }
  const change = (all) => { save(); if (all) draw(); else figures(); };

  document.addEventListener("input", (e) => {
    const d = e.target.dataset, n = parseFloat(e.target.value.replace(/[^\d.]/g, ""));
    if (d.t !== undefined) { state.add[d.t].t = e.target.value.slice(0, 60); save(); return; }
    const each = Math.min(Number.isFinite(n) ? n : 0, 1e6) / state.unit;
    if (d.v !== undefined) state.v[d.v] = each; else if (d.n !== undefined) state.add[d.n].n = each; else return;
    change();
  });
  document.addEventListener("focusin", (e) => { if (e.target.closest(".amt")) e.target.select(); });
  // An emptied amount goes back to the suggested one.
  document.addEventListener("focusout", (e) => { const d = e.target.dataset; if (d?.v !== undefined) { if (!e.target.value.trim()) { delete state.v[d.v]; change(); } e.target.value = box(worth(lines.get(d.v))); } else if (d?.n !== undefined && state.add[d.n]) e.target.value = box(state.add[d.n].n); });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches(".amt input, .own")) e.target.blur(); });
  document.addEventListener("change", (e) => {
    const d = e.target.dataset;
    if (d.on) { state.on[d.on] = e.target.checked; e.target.closest(".line").classList.toggle("out", !e.target.checked); change(); }
    else if (d.pick) { state.pick[d.pick] = e.target.value; e.target.closest(".lines").querySelectorAll(".line").forEach((l) => l.classList.toggle("out", !l.contains(e.target))); change(); }
  });
  const openAll = () => { const all = [...document.querySelectorAll("#cats details")], go = !all.every((d) => d.open); all.forEach((d) => { d.open = go; }); };
  document.addEventListener("toggle", () => { $("openall").textContent = [...document.querySelectorAll("#cats details")].every((d) => d.open) ? "Close all" : "Open all"; }, true);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.unit) { state.unit = +d.unit; change(true); }
    else if (d.set) { Object.assign(state.pick, B.sets[d.set][1]); change(true); }
    else if (d.go) { const c = $(`c-${d.go}`); c.open = true; c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
    else if (d.add) { state.add.push({ g: d.add, t: "", n: 0 }); change(true); document.querySelector(`[data-t="${state.add.length - 1}"]`).focus(); }
    else if (d.drop) { state.add.splice(+d.drop, 1); change(true); }
    else if (b.id === "openall") openAll();
    else if (b.id === "reset") { if (confirm("Go back to the suggested numbers? Your changes on this device are removed.")) { state = { ...fresh(), unit: state.unit }; change(true); } }
    else if (b.id === "keep") { linked = null; history.replaceState(null, "", location.pathname); change(true); }
    else if (b.id === "mine") { linked = null; state = clean(saved()); history.replaceState(null, "", location.pathname); draw(); }
    else if (b.id === "copy") {
      const url = `${location.origin}${location.pathname}#b=${pack(state)}`;
      try { await navigator.clipboard.writeText(url); b.textContent = "Copied"; } catch { prompt("Copy this link:", url); }
      setTimeout(() => { b.textContent = "Copy link"; }, 1800);
    }
  });
  addEventListener("hashchange", () => { if (location.hash.startsWith("#b=")) location.reload(); });
  $("foot").textContent = `Prices were checked in December 2026 and can change. ¥${B.rate} to $1, and CA$1 to $${B.cad}.`;
  draw();
})();
