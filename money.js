// Yen and US dollars. The rate comes from the European Central Bank through frankfurter.dev, new once each working day.
(() => {
  const box = document.getElementById("money"), button = document.getElementById("moneybtn"), KEY = "trip-yen", HALF_DAY = 432e5;
  if (!box) return;
  // Yen for one dollar. This one is used until a newer rate has loaded, also with no connection.
  let rate = { jpy: 161.76, date: "2026-12-23" };
  const ok = (r) => r && r.jpy > 20 && r.jpy < 1000 && /^\d{4}-\d{2}-\d{2}$/.test(r.date);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const usd = (yen) => (yen / rate.jpy).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const plain = (n, digits) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
  const number = (text) => { const n = parseFloat(text.replace(/[^\d.]/g, "")); return Number.isFinite(n) ? n : null; };

  box.innerHTML = `<div class="swap"><label><span>Yen</span><b>¥</b><input id="yen" type="text" inputmode="decimal" autocomplete="off" value="1,000"></label><i>=</i><label><span>US dollars</span><b>$</b><input id="usd" type="text" inputmode="decimal" autocomplete="off"></label></div><div class="sums">${[500, 1000, 3000, 5000, 10000, 30000].map((n) => `<button type="button" data-yen="${n}"><b>¥${plain(n)}</b><span></span></button>`).join("")}</div><div class="sums">${[10, 20, 50, 100, 200, 500].map((n) => `<button type="button" data-usd="${n}"><b>$${n}</b><span></span></button>`).join("")}</div>`;
  const yen = box.querySelector("#yen"), dollars = box.querySelector("#usd");
  const fromYen = () => { const n = number(yen.value); dollars.value = n === null ? "" : usd(n); };
  const fromUsd = () => { const n = number(dollars.value); yen.value = n === null ? "" : plain(n * rate.jpy, 0); };
  yen.addEventListener("input", fromYen); dollars.addEventListener("input", fromUsd);
  [yen, dollars].forEach((e) => e.addEventListener("focus", () => e.select()));
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-yen]"); if (b) { yen.value = plain(+b.dataset.yen); fromYen(); } const d = e.target.closest("[data-usd]"); if (d) { dollars.value = `${d.dataset.usd}.00`; fromUsd(); } });

  function draw() {
    button.querySelector("span").textContent = `¥1,000 = $${usd(1000)}`;
    box.querySelectorAll("[data-yen]").forEach((b) => { b.querySelector("span").textContent = `$${usd(+b.dataset.yen)}`; });
    box.querySelectorAll("[data-usd]").forEach((b) => { b.querySelector("span").textContent = `¥${plain(b.dataset.usd * rate.jpy, 0)}`; });
    if (document.activeElement !== dollars) fromYen();
  }
  const saved = read();
  if (ok(saved) && saved.date >= rate.date) rate = saved;
  // Every ¥ price on the page gets its dollar estimate. Runs before app.js reads the data. Places are shared, so a price is never done twice.
  const priced = (v) => {
    if (typeof v === "string") return v.replace(/¥([\d,]*\d)(?!,?\d| \(\$)/g, (all, n) => `${all} ($${plain(Math.round(n.replace(/,/g, "") / rate.jpy), 0)})`);
    if (v && typeof v === "object") Object.keys(v).forEach((k) => { v[k] = priced(v[k]); });
    return v;
  };
  priced(window.TRIP); priced(window.TRIP_CITIES);
  draw();
  async function load() {
    const last = read();
    if (last && Date.now() - last.at < HALF_DAY) return;
    try {
      const got = await (await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=JPY")).json(), next = { jpy: got.rates?.JPY, date: got.date, at: Date.now() };
      if (!ok(next)) return;
      rate = next; draw();
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch { /* Keep the last good rate. */ }
  }
  load();

  const close = (back) => { if (box.hidden) return; box.hidden = true; button.setAttribute("aria-expanded", false); if (back) button.focus(); };
  button.addEventListener("click", () => { if (!box.hidden) return close(); box.hidden = false; button.setAttribute("aria-expanded", true); load(); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#money, #moneybtn")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
})();
