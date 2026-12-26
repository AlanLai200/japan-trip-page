// Time tools: clock math for the stops, sunrise and sunset, and the Eastern and Japan time converter.
window.TRIP_TOOLS = (() => {
  // "3:55 PM" to minutes after midnight, and back. Words such as "Evening" give null.
  const minutes = (t) => { const m = /(\d+):(\d+) (AM|PM)/.exec(t || ""); return m ? (+m[1] % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2] : null; };
  const clock = (n) => `${Math.floor(n / 60) % 12 || 12}:${String(Math.floor(n % 60)).padStart(2, "0")} ${n % 1440 < 720 ? "AM" : "PM"}`;
  // "15 to 20m" counts as 20, "1h 45m" as 105.
  const travel = (t) => { const h = /(\d+) ?h/.exec(t || ""), m = /(\d+) ?m/.exec(t || ""); return h || m ? (h ? h[1] * 60 : 0) + (m ? +m[1] : 0) : null; };
  // When a stop ends: its set end, else when to leave, else the next time minus the trip there, rounded down to 5 minutes.
  function end(s, next) {
    if (s.departs) return null;
    const from = minutes(s.time), given = minutes(s.end || s.next?.leave);
    if (given !== null) return from === null || given > from ? given : null;
    const to = minutes(next?.time), way = travel(s.next?.min);
    if (from === null || to === null || way === null) return null;
    const n = Math.floor((to - way) / 5) * 5;
    return n > from ? n : null;
  }
  // "3:55 - 5:45 PM", or "9:30 AM - 12:30 PM" across noon.
  function range(s, next) {
    const a = minutes(s.time), b = end(s, next), z = s.zone ? ` | ${s.zone}` : "";
    if (b === null) return s.time + z;
    if (a === null) return `${s.time}, until ${clock(b)}${z}`;
    return `${a < 720 === b < 720 ? s.time.replace(/ (AM|PM)$/, "") : s.time} - ${clock(b)}${z}`;
  }

  // 75 to "1h 15m".
  const span = (n) => [n >= 60 ? `${Math.floor(n / 60)}h` : "", n % 60 ? `${n % 60}m` : ""].filter(Boolean).join(" ");

  // Every length of time on the page is short: "1h 20m", "15 to 20m". Only "24 hours" stays, for places that never close.
  function shorten(v) {
    if (typeof v === "string") return v.replace(/\b(\d+(?:\.5)?)(?: (?:minutes?|hours?)\b|-(?:minute|hour)\b)/g, (all, n) => { const h = /hour/.test(all); return h && n >= 24 ? all : span(h ? n * 60 : +n); }).replace(/(\d) h (\d+) min\b/g, "$1h $2m").replace(/(\d) h\b/g, "$1h").replace(/(\d) min\b/g, "$1m");
    if (v && typeof v === "object") Object.keys(v).forEach((k) => { v[k] = shorten(v[k]); });
    return v;
  }

  // Sunrise and sunset, the NOAA solar equations. Two passes, so the sun's position is right for the moment itself.
  function sun(date, [lat, lon], zone) {
    const [y, m, d] = date, rad = Math.PI / 180, sin = (x) => Math.sin(x * rad), cos = (x) => Math.cos(x * rad), tan = (x) => Math.tan(x * rad);
    // Midnight of that day at the place itself, in UTC.
    const midnight = instant(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}T00:00`, zone);
    const at = (up) => {
      let t = midnight + 12 * 36e5;
      for (let i = 0; i < 3; i++) {
        const c = (t / 864e5 + 2440587.5 - 2451545) / 36525, l = (280.46646 + c * (36000.76983 + c * .0003032)) % 360, a = 357.52911 + c * (35999.05029 - .0001537 * c), e = .016708634 - c * .000042037;
        const lon0 = l + sin(a) * (1.914602 - c * .004817) + sin(2 * a) * .019993 - .00569 - .00478 * sin(125.04 - 1934.136 * c), tilt = 23.439291 - c * .0130042 + .00256 * cos(125.04 - 1934.136 * c);
        const dec = Math.asin(sin(tilt) * sin(lon0)) / rad, v = tan(tilt / 2) ** 2;
        const eq = 4 / rad * (v * sin(2 * l) - 2 * e * sin(a) + 4 * e * v * sin(a) * cos(2 * l) - .5 * v * v * sin(4 * l) - 1.25 * e * e * sin(2 * a));
        const half = Math.acos(cos(90.833) / (cos(lat) * cos(dec)) - tan(lat) * tan(dec)) / rad;
        const noon = Date.UTC(y, m - 1, d) + (720 - 4 * lon - eq) * 6e4;
        t = noon + (up ? -1 : 1) * half * 4 * 6e4;
      }
      return new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" }).format(Math.round(t / 6e4) * 6e4).replace(/\u202f/g, " ");
    };
    return { rise: at(true), set: at(false) };
  }

  // Real time zones: the browser's own zone data decides the offset for that date.
  const wall = (ms, zone) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(ms).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  };
  function instant(local, zone) {
    const want = Date.parse(`${local}Z`);
    let t = want;
    for (let i = 0; i < 3; i++) t += want - Date.parse(`${wall(t, zone)}Z`);
    return t;
  }

  // Two rows of hours, lined up. How far Japan is ahead comes from the zone data: 13 hours in summer, 14 in winter.
  const lead = ([y, m, d]) => { const noon = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}T12:00`; return Math.round((instant(noon, "America/New_York") - instant(noon, "Asia/Tokyo")) / 36e5); };
  let ahead = lead([2027, 4, 15]); const box = document.getElementById("clock");
  const api = { minutes, clock, end, range, travel, span, shorten, sun, wall, instant, setDay: () => {} };
  if (!box) return api;
  const hour = (h) => [h % 12 || 12, h < 12 ? "am" : "pm"], part = (h) => (h < 6 || h > 21 ? "n" : h < 8 || h > 17 ? "e" : "d");
  let at = 20; // Eastern hour shown.
  const cell = (h, k) => { const [n, m] = hour(h); return `<button type="button" class="${part(h)}" title="${n} ${m}" data-h="${k}" tabindex="-1"><b>${n}</b>${m}</button>`; };
  const row = (add) => `<div class="zrow">${Array.from({ length: 24 }, (_, k) => cell((k + add) % 24, k)).join("")}</div>`;
  // The names stand still; only the hours scroll. The width of an hour is a whole part of the box, so no hour is ever cut.
  box.innerHTML = `<p class="ahead"></p><div class="zhead"><button type="button" data-move="-1" aria-label="Earlier hours">&#8249;</button><p aria-live="polite"></p><button type="button" data-move="1" aria-label="Later hours">&#8250;</button></div><div class="zbox"><div class="znames"><span>Eastern</span><span>Japan</span></div><div class="zones" tabindex="0" role="slider" aria-label="Hour, Eastern" aria-valuemin="0" aria-valuemax="23">${row(0)}${row(ahead)}<div class="zmark"></div></div></div>`;
  const zones = box.querySelector(".zones"), line = box.querySelector(".zhead p"), mark = box.querySelector(".zmark");
  function sized() {
    const wide = zones.clientWidth, n = wide >= 480 ? 24 : 12; if (!wide) return;
    zones.style.setProperty("--hour", `${wide / n}px`); box.classList.toggle("part", n < 24); set(at, true);
  }
  new ResizeObserver(sized).observe(zones);
  function set(k, center) {
    at = Math.max(0, Math.min(23, k));
    const say = (h) => hour(h % 24).join(" ").toUpperCase(), cells = zones.querySelectorAll(`[data-h="${at}"]`);
    line.innerHTML = `<b>${say(at)}</b> Eastern <i>=</i> <b>${say(at + ahead)}</b> Japan${at + ahead > 23 ? " <small>next day</small>" : ""}`;
    zones.setAttribute("aria-valuenow", at); zones.setAttribute("aria-valuetext", line.textContent);
    mark.style.left = `${cells[0].offsetLeft}px`; mark.style.width = `${cells[0].offsetWidth}px`;
    if (center) { const w = cells[0].offsetWidth, n = Math.round(zones.clientWidth / w); zones.scrollLeft = Math.max(0, Math.min(24 - n, at - Math.floor(n / 2))) * zones.scrollWidth / 24; }
  }
  const pickHour = (e) => { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-h]"); if (c) set(+c.dataset.h); };
  zones.addEventListener("click", pickHour); zones.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") pickHour(e); });
  zones.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); set(at + d, true); } });
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-move]"); if (b) zones.scrollBy({ left: b.dataset.move * zones.clientWidth / 2, behavior: "smooth" }); });
  // The date of the day page decides. A page without a date uses the first day of the trip.
  const tell = () => { box.querySelector(".ahead").innerHTML = `Japan is <b>${ahead} hours ahead</b>`; };
  api.setDay = (date) => { const n = lead(date); if (n === ahead) return; ahead = n; zones.querySelectorAll(".zrow")[1].outerHTML = row(ahead); tell(); set(at); };
  tell();
  return api;
})();
