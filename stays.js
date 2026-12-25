// The page that compares places to stay in Shinjuku. The facts are in stays-data.js.
(() => {
  const { places, keys, onsen } = window.STAYS, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const byId = Object.fromEntries(places.map((p) => [p.id, p])), still = matchMedia("(prefers-reduced-motion: reduce)");
  const usd = (n) => `$${n.toLocaleString("en-US")}`, feet = (sqm) => (sqm ? `${Math.round(sqm * 10.7639)} sq ft` : "");
  const HOUSE = "M12 3 2.500 11.500h2.700V20a1 1 0 0 0 1 1H10v-6h4v6h3.800a1 1 0 0 0 1-1v-8.500h2.700z";
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const glyph = (p) => svg(p.type === "home" ? HOUSE : window.TRIP_ICONS.hotel);
  const NO = "Not listed", MOST = 4;

  // ---------- what a place says ----------
  const kindOf = (p) => (p.type === "hotel" ? "Hotel" : p.site === "Airbnb" ? "Airbnb" : "Home on Booking.com");
  const airbnbUrl = (p) => `https://www.airbnb.com/rooms/${p.airbnb}`, urlOf = (p) => p.url || airbnbUrl(p), siteOf = (p) => p.site || "Booking.com";
  const score = ([site, n, of, count]) => `${site === "Airbnb" ? n.toFixed(2).replace(/0$/, "") : n.toFixed(1)} of ${of} on ${site}${count ? ` (${count} reviews)` : ""}`;
  const ratings = (p) => p.rating.map(score), noRating = (p) => (p.type === "home" ? "No reviews" : NO);
  const loop = (p) => (p.walk[0] <= p.walk[1] ? ["Shinjuku", p.walk[0]] : ["Shin-Okubo", p.walk[1]]); // The nearest station of the Yamanote Line.
  const walks = (p) => [["Golden Gai", p.walk[3]], ["Godzilla", p.walk[4]], ["Shinjuku Station", p.walk[0]], [`Nearest Yamanote: ${loop(p)[0]}`, loop(p)[1]], ["Higashi-Shinjuku", p.walk[2]]];
  const cancelOf = (p, r = p) => r.cancel || "Free cancellation not shown. Count on no refund, or only a part.";
  const roomsOf = (p) => [p, ...(p.also ? [p.also] : [])];
  const two = (couple, person) => `<span class="cost"><b>${usd(person)}</b> per person</span><span class="cost"><b>${usd(couple)}</b> per couple</span>`;

  // ---------- filter and sort ----------
  const TYPES = [["all", "All"], ["hotel", "Hotels"], ["home", "Airbnbs and homes"]];
  const SORTS = { price: ["Price, low to high", (p) => p.person], gai: ["Walk to Golden Gai", (p) => p.walk[3]], station: ["Walk to Shinjuku Station", (p) => p.walk[0]], rating: ["Rating, high to low", (p) => -(p.rating[0]?.[1] || 0)] };
  // Scores of different sites use different scales, so the rating order has one group for each site.
  const GROUPS = [["Booking.com", "Rated on Booking.com, out of 10"], ["Airbnb", "Rated on Airbnb, out of 5"], ["Expedia", "Rated only on Expedia, out of 10"], [undefined, "No reviews yet"]];
  let type = "all", sort = "price", open = null, picked = [];
  const shown = () => places.filter((p) => type === "all" || p.type === type).sort((a, b) => SORTS[sort][1](a) - SORTS[sort][1](b) || a.person - b.person);

  // ---------- cards ----------
  const row = (name, value) => (value ? `<div><dt>${name}</dt><dd>${value}</dd></div>` : "");
  function cardHtml(p) {
    const on = p.id === open, full = picked.length >= MOST && !picked.includes(p.id);
    const facts = p.type === "home"
      ? [feet(p.sqm), p.rooms, p.beds, p.baths, p.stairs]
      : roomsOf(p).map((r) => `${r.room}, ${feet(r.sqm)}, ${/bed|single/i.test(r.beds) ? r.beds : `${r.beds.replace(/^Double, /, "")} bed`}`);
    return `<article class="stay1 ${p.type} ${on ? "on" : ""}" data-id="${p.id}">
      <button type="button" class="face" data-open="${p.id}" aria-expanded="${on}">
        <span class="mark">${glyph(p)}</span>
        <span class="who"><span class="kind1">${kindOf(p)}</span><b class="name1">${esc(p.name)}</b><span class="rate">${ratings(p)[0] || noRating(p)}</span></span>
        <span class="money1">${two(p.couple, p.person)}</span>
      </button>
      <ul class="facts">${facts.filter(Boolean).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <dl class="walks">${walks(p).map(([n, m]) => `<div><dt>${esc(n)}</dt><dd>${m} min</dd></div>`).join("")}</dl>
      <p class="pro"><b>Good</b>${esc(p.good)}</p><p class="con"><b>Catch</b>${esc(p.bad)}</p>
      ${on ? moreHtml(p) : ""}
      <div class="acts"><a class="photos" href="${esc(urlOf(p))}" target="_blank" rel="noopener">Photos on ${siteOf(p)}</a>${on && p.url && p.airbnb ? `<a class="photos" href="${airbnbUrl(p)}" target="_blank" rel="noopener">Photos on Airbnb</a>` : ""}
        <button type="button" data-open="${p.id}">${on ? "Less" : "More"}</button>
        <button type="button" class="vs" data-vs="${p.id}" aria-pressed="${picked.includes(p.id)}" ${full ? `disabled title="Up to ${MOST} places"` : ""}>Compare</button></div>
    </article>`;
  }
  const moreHtml = (p) => `<dl class="rows">
      ${p.also ? roomsOf(p).map((r) => row(esc(r.room), two(r.couple, r.person))).join("") : ""}
      ${p.total ? row("All four", `${usd(p.total)} in total`) : ""}
      ${(p.more || []).map(([n, c, one]) => row(n, two(c, one) + (n === "On Expedia" ? '<span class="small1">May be a different room</span>' : ""))).join("")}
      ${row("Cancellation", esc(cancelOf(p)))}
      ${p.type === "home" ? row("Stairs", p.stairs ? "" : NO) + row("Size", p.sqm ? "" : NO) : ""}
      ${p.rating.length > 1 ? row("Ratings", ratings(p).join("<br>")) : ""}
    </dl>${p.airbnb ? `<div class="embed" data-embed="${p.airbnb}"></div>` : ""}`;

  // Airbnb's own preview (Share, then Embed, on the listing), loaded only for the open card. It has a frame of its own, so its script never runs in this page.
  function embed() {
    const box = document.querySelector("[data-embed]"); if (!box) return;
    const link = `https://www.airbnb.com/rooms/${box.dataset.embed}?adults=1&amp;s=66&amp;source=embed_widget`, frame = document.createElement("iframe");
    frame.title = "Preview from Airbnb"; frame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    frame.srcdoc = `<!DOCTYPE html><base target="_blank"><style>body{margin:0;overflow:hidden;font:15px -apple-system,sans-serif}</style><div class="airbnb-embed-frame" data-id="${box.dataset.embed}" data-view="home" data-hide-price="true" style="width:450px;height:450px;margin:auto"><a href="${link}">View On Airbnb</a><script async src="https://www.airbnb.com/embeddable/airbnb_jssdk"><\/script></div>`;
    box.append(frame);
  }

  function draw() {
    const list = shown();
    $("types").innerHTML = TYPES.map(([id, name]) => `<button type="button" data-type="${id}" aria-pressed="${id === type}">${name} <i>${id === "all" ? places.length : places.filter((p) => p.type === id).length}</i></button>`).join("");
    $("list").innerHTML = sort === "rating"
      ? GROUPS.map(([site, name]) => { const g = list.filter((p) => p.rating[0]?.[0] === site); return g.length ? `<h2 class="part">${name}</h2>${g.map(cardHtml).join("")}` : ""; }).join("")
      : list.map(cardHtml).join("");
    embed(); drawTray(); drawPins();
  }
  // Only the cards that change are drawn again, so the page keeps its place and a loaded preview stays.
  const redraw = (id) => { const el = document.querySelector(`[data-id="${id}"]`); if (el) el.outerHTML = cardHtml(byId[id]); };
  const bringUp = (id) => { const el = document.querySelector(`[data-id="${id}"]`); if (el) $("panel").scrollTo({ top: el.offsetTop - $("bar").offsetHeight - 12, behavior: still.matches ? "auto" : "smooth" }); };
  function select(id, { scroll } = {}) {
    const was = open; open = open === id && !scroll ? null : id;
    if (was) redraw(was); if (open && open !== was) redraw(open);
    if (open !== was) embed();
    if (open && scroll) bringUp(open);
    address(); drawPins(); if (open) show(open);
  }

  // ---------- compare ----------
  function drawTray() {
    $("tray").hidden = !picked.length;
    $("tray").innerHTML = `<span>${picked.map((id) => esc(byId[id].name)).join(", ")}</span><button type="button" data-clear>Clear</button><button type="button" class="go1" data-compare ${picked.length < 2 ? "disabled" : ""}>${picked.length < 2 ? "Pick one more" : `Compare ${picked.length}`}</button>`;
  }
  function openCompare() {
    const list = picked.map((id) => byId[id]), line = (name, of) => `<tr><th scope="row">${name}</th>${list.map((p) => `<td>${of(p) || `<span class="none">${NO}</span>`}</td>`).join("")}</tr>`;
    const each = (p, of) => (p.also ? roomsOf(p).map((r) => `<span class="cell"><small>${esc(r.room)}</small>${of(r)}</span>`).join("") : of(p));
    $("cmptable").innerHTML = `<table><thead><tr><td></td>${list.map((p) => `<th scope="col"><span class="kind1">${kindOf(p)}</span>${esc(p.name)}<button type="button" data-vs="${p.id}">Remove</button></th>`).join("")}</tr></thead><tbody>
      ${line("Per person", (p) => each(p, (r) => `<b>${usd(r.person)}</b>`))}${line("Per couple", (p) => each(p, (r) => `<b>${usd(r.couple)}</b>`))}
      ${line("Other prices", (p) => (p.more || []).map(([n, c, one]) => `<span class="cell"><small>${n}</small>${usd(one)} per person, ${usd(c)} per couple</span>`).join("") || "None")}
      ${line("Rating", (p) => ratings(p).join("<br>") || noRating(p))}
      ${line("Size", (p) => each(p, (r) => feet(r.sqm)))}
      ${line("Rooms", (p) => esc(p.rooms || (p.also ? "One room per couple" : `One room per couple: ${p.room}`)))}
      ${line("Beds", (p) => each(p, (r) => esc(r.beds)))}${line("Baths", (p) => esc(p.baths))}${line("Stairs", (p) => esc(p.stairs))}
      ${line("Cancellation", (p) => esc(cancelOf(p)))}
      ${["Golden Gai", "Godzilla", "Shinjuku Station"].map((n, i) => line(n, (p) => `${walks(p)[i][1]} min`)).join("")}
      ${line("Nearest Yamanote station", (p) => `${loop(p)[1]} min, ${loop(p)[0]}`)}${line("Higashi-Shinjuku", (p) => `${p.walk[2]} min`)}
      ${line("Good", (p) => esc(p.good))}${line("Catch", (p) => esc(p.bad))}
      ${line("Photos", (p) => `<a href="${esc(urlOf(p))}" target="_blank" rel="noopener">${siteOf(p)}</a>`)}</tbody></table>`;
    if (!$("compare").open) $("compare").showModal();
  }
  function togglePick(id) {
    picked = picked.includes(id) ? picked.filter((x) => x !== id) : picked.length < MOST ? [...picked, id] : picked;
    syncPicks();
    if ($("compare").open) { if (picked.length > 1) openCompare(); else $("compare").close(); }
  }
  function syncPicks() {
    document.querySelectorAll("#list [data-vs]").forEach((b) => { const on = picked.includes(b.dataset.vs), full = picked.length >= MOST && !on; b.setAttribute("aria-pressed", on); b.disabled = full; b.title = full ? `Up to ${MOST} places` : ""; });
    drawTray(); address();
  }
  // The address keeps the open place and the picked ones, so a link shows the same.
  const address = () => { const q = [open && `stay=${open}`, picked.length && `compare=${picked.join(",")}`].filter(Boolean).join("&"); history.replaceState(null, "", q ? `#${q}` : location.pathname + location.search); };

  // ---------- map ----------
  let map = null, markers = {}, L = window.L;
  const pinHtml = (p) => `<div class="spin ${p.type} ${p.id === open ? "on" : ""}">${glyph(p)}<span>${esc(p.name)}<small>${usd(p.person)} per person</small></span></div>`;
  function startMap() {
    map = L.map("map", { zoomControl: false, minZoom: 11, maxZoom: 19, keyboard: false, scrollWheelZoom: false, zoomAnimation: false, bounceAtZoomLimits: false, zoomSnap: 0 }).setView([35.696, 139.7045], 15);
    L.control.zoom({ position: "topright" }).addTo(map);
    const plain = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
    let vector = null;
    try {
      vector = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty" }).addTo(map);
      const gl = vector.getMaplibreMap(), late = setTimeout(() => plain.addTo(map), 8000), dark = document.documentElement.dataset.theme === "dark";
      vector.getContainer().style.opacity = 0;
      map.on("resize", () => { vector._resizeContainer(); gl.resize(); vector._update(); });
      const lines = window.TRIP_TRANSIT(map, gl, 120); // The same number as ?v= in stays.html.
      gl.once("style.load", () => { // The calm map of the trip page: no shops, English names, pale water.
        const latin = (f) => ["case", ["<", ["to-string", ["get", f]], "\u2e80"], ["to-string", ["get", f]], ""];
        gl.getStyle().layers.forEach((l) => {
          const set = (k, v) => gl.setPaintProperty(l.id, k, v);
          if (/^poi_|shield|one_way|building-3d/.test(l.id)) return gl.setLayoutProperty(l.id, "visibility", "none");
          if (l.type === "symbol" && /name/.test(JSON.stringify(l.layout?.["text-field"]))) gl.setLayoutProperty(l.id, "text-field", ["case", ["!=", latin("name_en"), ""], latin("name_en"), latin("name:latin")]);
          if (l.type === "line" && /motorway|trunk|primary|secondary/.test(l.id)) set("line-color", dark ? "#59607a" : /casing/.test(l.id) ? "#ddd5c8" : "#faf3e2");
          else if (dark && l.type === "line") set("line-color", /water/.test(l.id) ? "#17405c" : "#3b455c");
          if (dark && l.type === "background") set("background-color", "#1d2433");
          if (l.type === "fill" && gl.getPaintProperty(l.id, "fill-pattern")) { if (dark) gl.setLayoutProperty(l.id, "visibility", "none"); }
          else if (l.type === "fill" && (dark || l.id === "water")) set("fill-color", dark ? (/water/.test(l.id) ? "#17405c" : /park|wood|grass/.test(l.id) ? "#1f4234" : /building/.test(l.id) ? "#2b3448" : "#222b3d") : "#c5dbe8");
          if (dark && l.type === "symbol") { set("text-color", "#eef1f8"); set("text-halo-color", "#1d2433"); }
        });
        lines.cities(["tokyo"]); lines.start();
      });
      let drawn = false; gl.on("sourcedata", (e) => { if (e.sourceId === "openmaptiles" && e.tile?.hasData()) drawn = true; });
      const ready = () => { if (!drawn) return; gl.off("idle", ready); clearTimeout(late); vector.getContainer().style.opacity = 1; map.removeLayer(plain); };
      gl.on("idle", ready);
    } catch (e) { // No WebGL: the plain image map still works.
      console.warn("Vector map unavailable", e);
      if (vector) { vector._glMap ||= { remove() {} }; map.removeLayer(vector); vector = null; }
      plain.addTo(map);
    }
    window.TRIP_ZOOM(L, map, still, () => (vector && map.hasLayer(vector) ? vector : null));
    keys.forEach(([name, at, side]) => L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<i class="dot1"></i><div class="spot1 ${side}">${esc(name)}</div>` }), interactive: false, keyboard: false, zIndexOffset: -500 }).addTo(map));
    map.on("zoomend resize", spread);
    const credits = map.attributionControl.getContainer(); map.attributionControl.setPrefix(false); credits.hidden = true;
    $("info").addEventListener("click", () => { credits.hidden = !credits.hidden; $("info").setAttribute("aria-expanded", !credits.hidden); });
  }
  const whole = () => map && map.fitBounds(L.latLngBounds([...shown().map((p) => p.at), ...keys.map(([, at]) => at)]), { padding: [44, 44], animate: false });
  function drawPins() {
    if (!map) return;
    const now = new Set(shown().map((p) => p.id));
    places.forEach((p) => {
      if (!now.has(p.id)) { markers[p.id]?.remove(); delete markers[p.id]; return; }
      const icon = L.divIcon({ className: "", iconSize: [0, 0], html: pinHtml(p) });
      if (markers[p.id]) markers[p.id].setIcon(icon);
      else markers[p.id] = L.marker(p.at, { icon }).addTo(map).on("click", () => select(p.id, { scroll: true })).on("mouseover", () => mark(p.id, true)).on("mouseout", () => mark(p.id, false));
      markers[p.id].getElement().setAttribute("aria-label", `${p.name}, ${usd(p.person)} per person`);
      markers[p.id].setZIndexOffset(p.id === open ? 2000 : 0);
    });
    spread();
  }
  // Pins that would cover each other move apart by a few pixels.
  function spread() {
    const list = Object.entries(markers).map(([id, m]) => { const q = map.latLngToContainerPoint(byId[id].at); return { m, x: q.x, y: q.y, x0: q.x, y0: q.y }; }), GAP = 29;
    for (let n = 0; n < 60; n++) {
      let moved = false;
      list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= GAP) return;
        if (d < .5) { dx = 1; dy = .3; d = 1.04; }
        const push = (GAP - d) / 2 + .1; moved = true; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push;
      }));
      if (!moved) break;
    }
    list.forEach(({ m, x, y, x0, y0 }) => { const el = m.getElement()?.firstElementChild; if (el) el.style.translate = `${Math.round(x - x0)}px ${Math.round(y - y0)}px`; });
  }
  const mark = (id, on) => { markers[id]?.getElement()?.firstElementChild?.classList.toggle("near", on); markers[id]?.setZIndexOffset(on ? 3000 : id === open ? 2000 : 0); document.querySelector(`[data-id="${id}"]`)?.classList.toggle("near", on); };
  function show(id) { if (map && !map.getBounds().pad(-.12).contains(byId[id].at)) map.panTo(byId[id].at, { animate: !still.matches }); }

  // ---------- start ----------
  $("sort").innerHTML = Object.entries(SORTS).map(([id, [name]]) => `<option value="${id}">${name}</option>`).join("");
  $("sort").value = sort; // A browser may restore an older choice.
  $("onsen").innerHTML = onsen.map((o) => `<article class="stay1 spa"><div class="face"><span class="mark">${svg(window.TRIP_ICONS.hot_tub)}</span><span class="who"><span class="kind1">${esc(o.area)}</span><b class="name1">${esc(o.name)}</b></span><span class="money1"><span class="cost"><b>${o.person}</b> per person</span><span class="cost"><b>${o.couple}</b> per couple</span></span></div>
    <p>${esc(o.when)}</p><p>${esc(o.water)} ${esc(o.way)}</p><p class="con"><b>Catch</b>${esc(o.bad)}</p><div class="acts"><a class="photos" href="${esc(o.url)}" target="_blank" rel="noopener">Photos on ${esc(o.on)}</a></div></article>`).join("");
  $("keybox").innerHTML = `<span class="hotel"><i>${svg(window.TRIP_ICONS.hotel)}</i>Hotel</span><span class="home"><i>${svg(HOUSE)}</i>Airbnb or home</span><small>Airbnb pins are approximate.</small>`;

  const saved = Object.fromEntries(location.hash.slice(1).split("&").map((x) => x.split("=")));
  picked = [...new Set((saved.compare || "").split(","))].filter((id) => byId[id]).slice(0, MOST); if (byId[saved.stay]) open = saved.stay;
  try { startMap(); } catch (e) { console.warn("Map unavailable", e); map = null; $("map").replaceChildren(); $("nomap").textContent = "The map could not load"; $("nomap").hidden = false; }
  draw(); whole(); if (open) { bringUp(open); show(open); }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-type], [data-open], [data-vs], [data-clear], [data-compare]"); if (!t) return;
    const d = t.dataset;
    if (d.type) { type = d.type; if (open && type !== "all" && byId[open].type !== type) open = null; draw(); address(); whole(); $("panel").scrollTop = 0; }
    else if (d.open) { if (getSelection().isCollapsed) select(d.open); }
    else if (d.vs) togglePick(d.vs);
    else if ("clear" in d) { picked = []; syncPicks(); }
    else openCompare();
  });
  $("sort").addEventListener("change", (e) => { sort = e.target.value; draw(); $("panel").scrollTop = 0; });
  $("list").addEventListener("mouseover", (e) => { const id = e.target.closest("[data-id]")?.dataset.id; document.querySelectorAll(".spin.near").forEach((x) => x.classList.remove("near")); if (id) markers[id]?.getElement()?.firstElementChild?.classList.add("near"); });
  $("list").addEventListener("mouseleave", () => document.querySelectorAll(".spin.near").forEach((x) => x.classList.remove("near")));
  // The box closes only when the press and the release are both outside it, so selecting text never closes it.
  const box = $("compare"); let from = null;
  box.addEventListener("pointerdown", (e) => { from = e.target; });
  box.addEventListener("click", (e) => { if (e.target === box && from === box) box.close(); });
  $("cmpclose").addEventListener("click", () => box.close());
})();
