(() => {
  const cities = window.TRIP_CITIES, photos = window.TRIP_PHOTOS || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const MODES = { walk: "Walk", train: "Train", taxi: "Taxi" };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let city, view, selected = null;

  // ---------- map ----------
  const firstPlace = Object.values(cities[0].places)[0].at;
  const map = L.map("map", { zoomControl: false }).setView(firstPlace, 13); // The vector layer needs a view before it is added.
  L.control.zoom({ position: "topright" }).addTo(map);
  const credit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const detailed = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: credit });
  // Keep the map calm: buildings, shops and small labels only appear close in. MapLibre zoom = Leaflet zoom - 1.
  const CLOSE_ONLY = { "building": [16, 17], "building-3d": [17, 24], "poi_r1": [16, 24], "poi_r7": [17, 24], "poi_r20": [18, 24], "label_other": [16, 24], "highway-shield-non-us": [16, 24], "road_shield_us": [16, 24], "highway-name-minor": [16, 24], "highway-name-path": [17, 24], "road_one_way_arrow": [18, 24], "road_one_way_arrow_opposite": [18, 24] };
  let english = null;
  try {
    english = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty" });
    // The vector map needs a few seconds. Show a faded image map until it is fully drawn;
    // if it never loads, the image map simply stays.
    const starter = L.tileLayer(detailed._url, { maxZoom: 19, opacity: .55, attribution: credit }).addTo(map);
    english.addTo(map);
    english.getContainer().style.opacity = 0;
    const gl = english.getMaplibreMap();
    gl.once("style.load", () => {
      Object.entries(CLOSE_ONLY).forEach(([id, z]) => gl.getLayer(id) && gl.setLayerZoomRange(id, ...z));
      // English names only, without the Japanese line under each one.
      gl.getStyle().layers.filter((l) => l.type === "symbol" && /name/.test(JSON.stringify(l.layout?.["text-field"])))
        .forEach((l) => gl.setLayoutProperty(l.id, "text-field", ["coalesce", ["get", "name_en"], ["get", "name:latin"], ["get", "name"]]));
    });
    gl.once("idle", () => { english.getContainer().style.opacity = 1; map.removeLayer(starter); });
  } catch (e) { // No WebGL: the plain image map still works.
    console.warn("Vector map unavailable", e);
    if (english) map.removeLayer(english);
    detailed.addTo(map);
  }
  // The map data license needs a credit. It shows at first, then folds into a small "i" button.
  map.attributionControl.setPrefix(false);
  const credits = map.attributionControl.getContainer(), info = $("info");
  const showCredits = (on) => { credits.hidden = !on; info.setAttribute("aria-expanded", on); };
  info.addEventListener("click", () => showCredits(credits.hidden));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#info, .leaflet-control-attribution")) showCredits(false); });
  const lines = L.layerGroup().addTo(map), nearPins = L.layerGroup().addTo(map), pins = L.layerGroup().addTo(map);
  // Far out, the small pins would only pile up on the stop.
  const thinOut = () => $("map").classList.toggle("far", map.getZoom() < 14);
  map.on("zoomend", thinOut);

  const place = (id) => city.places[id];
  const shots = (id) => photos[place(id).photo || id] || [];
  const isDay = () => !!view.stops;
  const items = () => (isDay() ? view.stops : view.groups.flatMap((g) => g.items));
  const spot = (id) => `https://www.google.com/maps/search/?api=1&query=${place(id).at.join(",")}`;
  const route = (a, leg, b) => "https://www.google.com/maps/dir/?api=1&" + new URLSearchParams({
    origin: place(a).at.join(","), destination: leg.to ? leg.to.query : place(b).at.join(","),
    travelmode: { walk: "walking", train: "transit", taxi: "driving" }[leg.mode] });

  const ja = (id) => place(id).ja ? ` <span class="ja" lang="ja">${esc(place(id).ja)}</span>` : "";
  const collage = (id) => shots(id).length ? `<div class="collage n${Math.min(shots(id).length, 3)}">${shots(id).slice(0, 3).map((f) => `<img src="${esc(f.src)}" alt="">`).join("")}</div>` : "";
  function popup(id, extra) {
    return `${collage(id)}<b>${esc(place(id).name)}</b><span class="long">${ja(id)}<br>${esc(place(id).about)}</span><br>${extra ? `${esc(extra)}. ` : ""}<a href="${esc(spot(id))}" target="_blank" rel="noopener">Open in Google Maps</a>`;
  }
  const openPopup = (id, extra) => L.popup({ offset: [0, -8], minWidth: 230, maxWidth: 230, autoPanPaddingTopLeft: [12, 12], autoPanPaddingBottomRight: [12, 72] }).setLatLng(place(id).at).setContent(popup(id, extra)).openOn(map);
  function pin(at, html, cls, title, z) {
    return L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin ${cls}">${html}</div>` }), title, alt: title, zIndexOffset: z });
  }

  function drawMap(move = true) {
    map.closePopup(); pins.clearLayers(); nearPins.clearLayers(); lines.clearLayers();
    const list = items(), here = new Map();
    // Stops at the same spot share one pin, such as "2, 7".
    list.forEach((s, i) => here.set(s.place, [...(here.get(s.place) || []), i]));
    here.forEach((idx, id) => {
      const on = idx.includes(selected), open = idx.every((i) => list[i].undecided);
      pin(place(id).at, idx.map((i) => i + 1).join(", "), `${on ? "on" : ""} ${open ? "open" : ""}`, place(id).name, on ? 1000 : 0)
        .on("click", () => { select(idx[(idx.indexOf(selected) + 1) % idx.length], true); openPopup(id); }).addTo(pins);
    });
    if (isDay()) list.slice(1).forEach((s, i) => {
      const mode = list[i].next?.mode, active = selected === i;
      L.polyline([place(list[i].place).at, place(s.place).at], { color: active ? "#c93d22" : "#1f6b4c", weight: active ? 5 : 3, opacity: active ? 1 : .7, dashArray: { walk: "1 8", taxi: "10 8" }[mode], interactive: false }).addTo(lines);
    });
    const sel = list[selected];
    let pts = [...here.keys()].map((id) => place(id).at);
    if (sel) {
      pts = [place(sel.place).at];
      if (isDay() && list[selected + 1]) pts.push(place(list[selected + 1].place).at); // Show where the day goes next.
      (sel.nearby || []).forEach(([id, min, note]) => {
        pts.push(place(id).at);
        if (!here.has(id)) nearMarker(id, min, note);
      });
    }
    if (move) frame(pts);
  }
  function frame(pts) {
    map.invalidateSize(false);
    const pad = map.getSize().y < 400 ? 34 : 70;
    map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [pad, pad], paddingBottomRight: [pad, pad + 40], maxZoom: 16, animate: false });
    thinOut();
  }
  function nearMarker(id, min, note) {
    return pin(place(id).at, "", "small", place(id).name, 500).on("click", () => openPopup(id, walkText(min, note))).addTo(nearPins);
  }
  const walkText = (min, note) => note ? `Walk: ${note}` : `${min} min walk`;

  // ---------- agenda ----------
  const img = (id) => shots(id).length ? `<img src="${esc(shots(id)[0].src)}" alt="" loading="lazy">` : "<span></span>";
  function figure(id) {
    const notes = [...new Set(shots(id).slice(0, 3).map((f) => f.note).filter(Boolean))];
    return shots(id).length ? `<figure>${collage(id)}${notes.length ? `<figcaption>${esc(notes.join(". "))}</figcaption>` : ""}</figure>` : "";
  }
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next;
    const more = !on ? "" : `<div class="more">${figure(s.place)}
      ${s.undecided ? `<p class="warn">${esc(s.undecided)}</p>` : ""}${s.detail ? `<p>${esc(s.detail)}</p>` : ""}
      <p>${s.title === place(s.place).name ? "" : `${esc(place(s.place).name)}. `}${esc(place(s.place).story || place(s.place).about)}${ja(s.place)} <a href="${esc(spot(s.place))}" target="_blank" rel="noopener">Open in Google Maps</a></p>
      ${s.nearby?.length ? `<h3>Alternatives</h3><div class="near">${s.nearby.map(([id, min, note]) =>
        `<button type="button" data-near="${id}" data-min="${min}" data-note="${esc(note)}">${img(id)}<span class="n">${esc(place(id).name)}</span><span>${esc(place(id).about)}</span><span class="m">${esc(walkText(min, note))}</span></button>`).join("")}</div>` : ""}</div>`;
    const leg = !n ? "" : `<div class="leg ${n.mode}"><b>${MODES[n.mode]}, ${esc(n.min)}</b>${n.leave ? `. Leave ${esc(n.leave)}` : ""}${n.to ? `. To ${esc(n.to.name)}` : ""}<br>${esc(n.how)}.<br>${esc(n.walk)}.<br>
      <a href="${esc(route(s.place, n, all[i + 1]?.place))}" target="_blank" rel="noopener">Open in Google Maps</a></div>`;
    return `<section class="stop ${on ? "on" : ""}" data-i="${i}"><button class="row" type="button" aria-expanded="${on}">
      <span class="num ${s.undecided ? "open" : ""}">${i + 1}</span><span><span class="time">${esc(s.time)}</span><span class="name">${esc(s.title)}</span>${s.undecided ? '<span class="tag">Undecided</span>' : ""}</span>${img(s.place)}</button>${more}</section>${leg}`;
  }
  const plain = (a, title) => a ? `${title ? `<h3>${esc(title)}</h3>` : ""}<ul class="plain">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";

  function drawPanel() {
    let k = 0;
    $("content").innerHTML = `<div class="head"><h2>${esc(view.title)}</h2><p>${esc(view.theme)}</p></div>` + (isDay()
      ? plain(view.before, view.beforeTitle) + view.stops.map(stopHtml).join("") + plain(view.after, view.afterTitle)
      : view.groups.map((g) => `<h3>${esc(g.title)}</h3>` + g.items.map((it) => {
          const i = k++, p = place(it.place);
          return `<div class="card ${i === selected ? "on" : ""}" data-i="${i}">${figure(it.place)}<button type="button" class="pick"><span class="name">${i + 1}. ${esc(it.title || p.name)}</span></button>
            <p>${ja(it.place)} ${esc(p.story || p.about)}${it.text ? " " + esc(it.text) : ""}</p><p>${it.min ? `${it.min} min walk from Shijo. ` : ""}<a href="${esc(spot(it.place))}" target="_blank" rel="noopener">Open in Google Maps</a></p></div>`;
        }).join("")).join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
    $("jump").innerHTML = items().map((s, i) => `<button type="button" data-go="${i}" class="${s.undecided ? "open" : ""}" aria-pressed="${i === selected}" aria-label="Go to ${i + 1}, ${esc(s.title || place(s.place).name)}">${i + 1}</button>`).join("");
    const list = items(), now = list[selected];
    if (now) $("jump").scrollLeft = $("jump").children[selected].offsetLeft - $("jump").clientWidth / 2; // Not scrollIntoView: it stops the panel's own scroll.
    $("where").textContent = now ? `${selected + 1} of ${list.length}: ${now.title || place(now.place).name}` : isDay() ? "Start the day" : "Go through the list";
    $("prev").disabled = !selected; $("next").disabled = selected === list.length - 1;
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === view.id));
  }

  function select(i, fromMap) {
    selected = i === selected && !fromMap ? null : i;
    drawPanel(); drawMap();
    const el = $("content").querySelector(`[data-i="${i}"]`);
    if (!fromMap) el?.querySelector(".row, .pick")?.focus({ preventScroll: true });
    if (selected !== null) el?.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  // The number strip always opens a stop, never closes it, and keeps focus on the strip.
  const jump = (i) => select(i, true);
  function show(id) {
    view = [...city.days, ...city.lists].find((v) => v.id === id);
    selected = null;
    $("panel").scrollTop = 0;
    drawPanel(); drawMap();
  }
  function openCity(c) {
    city = c;
    document.title = `${c.name}, ${c.dates}`;
    $("city").textContent = `${c.name}, ${c.dates}`;
    $("note").textContent = c.note;
    $("cities").innerHTML = cities.length < 2 ? "" : cities.map((x) => `<button type="button" data-city="${x.id}" aria-pressed="${x === c}">${esc(x.name)}</button>`).join("");
    $("tabs").innerHTML = [...c.days, ...c.lists].map((v) => `<button type="button" data-id="${v.id}">${esc(v.tab)}</button>`).join("");
    show(c.days[0].id);
  }

  $("cities").addEventListener("click", (e) => { const b = e.target.closest("[data-city]"); if (b) openCity(cities.find((c) => c.id === b.dataset.city)); });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) show(b.dataset.id); });
  $("jump").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { jump(+b.dataset.go); $("jump").children[b.dataset.go].focus({ preventScroll: true }); } });
  $("prev").addEventListener("click", () => jump(selected - 1));
  $("next").addEventListener("click", () => jump(selected === null ? 0 : selected + 1));
  $("content").addEventListener("click", (e) => {
    const near = e.target.closest("[data-near]");
    if (near) {
      const { near: id, min, note } = near.dataset;
      frame([place(items()[selected].place).at, place(id).at]);
      openPopup(id, walkText(min, note));
      return;
    }
    const b = e.target.closest(".row, .pick");
    if (b) select(+b.closest("[data-i]").dataset.i);
  });

  // ---------- drag the bar between the list and the map ----------
  const app = $("app"), bar = $("split"), stacked = matchMedia("(max-width: 559px), (max-width: 820px) and (orientation: portrait)");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let share; // Percent of the screen: list width side by side, map height when stacked.
  const key = () => (stacked.matches ? "trip-map-height" : "trip-list-width");
  function setShare(v) {
    share = Math.min(stacked.matches ? 75 : 70, Math.max(stacked.matches ? 18 : 25, v));
    app.style.setProperty("--share", share + "%");
    bar.setAttribute("aria-valuenow", Math.round(share));
    map.invalidateSize(false);
  }
  function loadShare() {
    bar.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical");
    setShare(+store.get(key()) || (stacked.matches ? 38 : Math.min(42, 48000 / innerWidth)));
  }
  const saveShare = () => { store.set(key(), share); drawMap(); };
  bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); app.classList.add("dragging"); e.preventDefault(); });
  bar.addEventListener("pointermove", (e) => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    const r = app.getBoundingClientRect();
    setShare(stacked.matches ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100);
  });
  bar.addEventListener("lostpointercapture", () => { app.classList.remove("dragging"); saveShare(); });
  bar.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3 }[e.key];
    if (step) { e.preventDefault(); setShare(share + step); saveShare(); }
  });
  stacked.addEventListener("change", () => { loadShare(); drawMap(); });
  addEventListener("resize", () => map.invalidateSize(false));
  loadShare();
  openCity(cities[0]);
})();
