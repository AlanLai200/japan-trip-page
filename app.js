(() => {
  const trip = window.TRIP, photos = window.TRIP_PHOTOS || {};
  const cities = window.TRIP_CITIES.sort((a, b) => a.order - b.order);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const MODES = { walk: "Walk", train: "Train", bus: "Bus", taxi: "Taxi" };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Every page in order: the trip overview, then each day and idea list of each stay.
  const HOME = { key: "trip" };
  const pages = [HOME, ...cities.flatMap((c) => [...c.days, ...c.lists].map((v) => ({ key: `${c.id}-${v.id}`, city: c, view: v })))];
  const dayPages = pages.filter((p) => !p.view || p.view.stops);
  let page = HOME, city = null, view = null, selected = null, altOpen = false;

  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  // ---------- map ----------
  const firstPlace = cities[0].at;
  const map = L.map("map", { zoomControl: false }).setView(firstPlace, 7); // The vector layer needs a view before it is added.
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
      // Soft colors: pale water, light roads, so the pins stand out.
      gl.getStyle().layers.filter((l) => l.type === "line" && /motorway|trunk|primary|secondary/.test(l.id))
        .forEach((l) => gl.setPaintProperty(l.id, "line-color", /casing/.test(l.id) ? "#ddd5c8" : /motorway/.test(l.id) ? "#f3dfc0" : "#faf3e2"));
      if (gl.getLayer("water")) gl.setPaintProperty("water", "fill-color", "#c5dbe8");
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
  const isDay = () => !!view?.stops;
  const items = () => (!view ? [] : isDay() ? view.stops : view.groups.flatMap((g) => g.items));
  const spot = (id) => `https://www.google.com/maps/search/?api=1&query=${place(id).at.join(",")}`;
  const route = (a, leg, b) => "https://www.google.com/maps/dir/?api=1&" + new URLSearchParams({
    origin: place(a).at.join(","), destination: leg.to ? leg.to.query : place(b).at.join(","),
    travelmode: { walk: "walking", train: "transit", bus: "transit", taxi: "driving" }[leg.mode] });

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
    if (!view) return drawTripMap(move);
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
      L.polyline([place(list[i].place).at, place(s.place).at], { color: active ? "#c93d22" : city.color, weight: active ? 5 : 3, opacity: active ? 1 : .7, dashArray: { walk: "1 8", taxi: "10 8", bus: "10 8" }[mode], interactive: false }).addTo(lines);
    });
    const sel = list[selected];
    let pts = [...here.keys()].map((id) => place(id).at);
    if (sel) {
      pts = [place(sel.place).at];
      if (isDay() && list[selected + 1]) pts.push(place(list[selected + 1].place).at); // Show where the day goes next.
      if (altOpen) (sel.nearby || []).forEach(([id, min, note]) => {
        pts.push(place(id).at);
        if (!here.has(id)) nearMarker(id, min, note);
      });
    }
    if (move) frame(pts);
  }
  // The overview map: one pin per stay.
  function drawTripMap(move) {
    const at = new Map();
    cities.forEach((c) => at.set(c.name.split(" ")[0], [...(at.get(c.name.split(" ")[0]) || []), c]));
    at.forEach((list, name) => pin(list[0].at, `${list.map((c) => c.order).join(", ")} &nbsp;${esc(name)}`, "", name, 0)
      .on("click", () => go(`${list[0].id}-${list[0].days[0].id}`)).addTo(pins));
    cities.slice(1).forEach((c, i) => L.polyline([cities[i].at, c.at], { color: "#2f5691", weight: 3, opacity: .6, interactive: false }).addTo(lines));
    pins.eachLayer((m) => m.getElement()?.style.setProperty("--accent", cities.find((c) => c.at[0] === m.getLatLng().lat).color));
    if (move) frame(cities.map((c) => c.at));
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
  const link = (href, text, cls = "") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next, p = place(s.place);
    const alts = !s.nearby?.length ? "" : `<details class="alts"${altOpen ? " open" : ""}><summary>Alternatives (${s.nearby.length})</summary><div class="near">${s.nearby.map(([id, min, note]) =>
      `<button type="button" data-near="${id}" data-min="${min}" data-note="${esc(note)}">${img(id)}<span class="n">${esc(place(id).name)}</span><span>${esc(place(id).about)}</span><span class="m">${esc(walkText(min, note))}</span></button>`).join("")}</div></details>`;
    const more = !on ? "" : `<div class="more">${figure(s.place)}
      ${s.undecided ? `<p class="warn">${esc(s.undecided)}</p>` : ""}${s.detail ? `<p class="key">${esc(s.detail)}</p>` : ""}
      <p>${s.title.includes(p.name) ? "" : `<b>${esc(p.name)}.</b> `}${esc(p.story || p.about)}</p>
      <p class="small">${p.ja ? `<span lang="ja">${esc(p.ja)}</span> &nbsp;` : ""}${link(spot(s.place), "Open in Google Maps")}</p>${alts}</div>`;
    const leg = !n ? "" : `<div class="leg ${n.mode}"><details><summary><b>${MODES[n.mode]}, ${esc(n.min)}</b>${n.leave ? ` <span>leave ${esc(n.leave)}</span>` : ""}</summary><p>${n.to ? `To ${esc(n.to.name)}. ` : ""}${esc(n.how)}. ${esc(n.walk)}.</p></details>${link(route(s.place, n, all[i + 1]?.place), "Directions")}</div>`;
    return `<section class="stop ${on ? "on" : ""}" data-i="${i}"><button class="row" type="button" aria-expanded="${on}">
      <span class="num ${s.undecided ? "open" : ""}">${i + 1}</span><span><span class="time">${esc(s.time)}</span><span class="name">${esc(s.title)}</span>${s.undecided ? '<span class="tag">Undecided</span>' : ""}</span>${img(s.place)}</button>${more}</section>${leg}`;
  }
  const plain = (a, title) => a ? `${title ? `<h3>${esc(title)}</h3>` : ""}<ul class="plain">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";

  const hero = (id) => photo(id) ? `<img class="hero" src="${esc(photo(id).src.replace("/500px-", "/960px-"))}" onerror="this.onerror=null;this.src='${esc(photo(id).src)}'" alt="">` : "";
  const photo = (id) => shots(id)[0];

  // ---------- pages ----------
  const ticks = { all: () => JSON.parse(store.get("trip-booked") || "{}"), set: (id, on) => store.set("trip-booked", JSON.stringify({ ...ticks.all(), [id]: on })) };
  function homeHtml() {
    const done = ticks.all();
    const thumb = (c, v) => { const f = (photos[c.places[v.hero]?.photo || v.hero] || [])[0]; return f ? `<img src="${esc(f.src)}" alt="" loading="lazy">` : "<span></span>"; };
    return `<div class="head"><h1>${esc(trip.title)}</h1><p>${esc(trip.dates)}. All times are local.</p></div>
      <p class="note">${esc(trip.trying)}</p>
      <div class="flights">${trip.flights.map((f) => `<button type="button" data-go-page="${f.go}"><span class="time">${esc(f.label)}, ${esc(f.code)}</span>
        <span class="fl"><b>${esc(f.from)}</b><span>${esc(f.leave)}</span></span><span class="fl"><b>${esc(f.to)}</b><span>${esc(f.land)}</span></span></button>`).join("")}</div>
      <details class="box"><summary>To book <span id="left"></span></summary>${trip.book.map((b) => `<label class="tick"><input type="checkbox" data-tick="${b.id}" ${done[b.id] ? "checked" : ""}><span><span class="time">${esc(b.when)}</span><b>${esc(b.what)}</b><span>${esc(b.note)}</span></span></label>`).join("")}<p class="small">Ticks are saved only in this browser.</p></details>
      <details class="box"><summary>Still open (${trip.open.length})</summary><ul>${trip.open.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>
      <details class="box"><summary>Good to know</summary>${trip.know.map(([t, x]) => `<p><b>${esc(t)}.</b> ${esc(x)}</p>`).join("")}</details>
      ${cities.map((c) => `<section class="stay" style="--accent:${c.color}"><h2>${esc(c.name)} <span>${esc(c.dates)}, ${c.nights} nights</span></h2>
        ${c.days.map((v) => `<button type="button" class="day" data-go-page="${c.id}-${v.id}">${thumb(c, v)}<span><span class="time">${esc(v.tab)}</span><span class="name">${esc(v.theme)}</span></span></button>`).join("")}</section>`).join("")}`;
  }
  const countLeft = () => { const d = ticks.all(), el = $("left"); if (el) el.textContent = `(${trip.book.filter((b) => !d[b.id]).length} left)`; };
  function viewHtml() {
    let k = 0;
    return `${hero(view.hero)}<div class="head"><h1>${esc(view.title)}</h1><p>${esc(view.theme)}</p></div>${view.alert ? `<p class="note">${esc(view.alert)}</p>` : ""}` + (isDay()
      ? plain(view.before, view.beforeTitle) + view.stops.map(stopHtml).join("") + (view.link ? `<button type="button" class="onward" data-go-page="${view.link[0]}">${esc(view.link[1])}</button>` : "")
      : view.groups.map((g) => `<h3>${esc(g.title)}</h3>` + g.items.map((it) => {
          const i = k++, p = place(it.place), on = i === selected;
          return `<section class="stop ${on ? "on" : ""}" data-i="${i}"><button class="row" type="button" aria-expanded="${on}"><span class="num">${i + 1}</span><span><span class="name">${esc(it.title || p.name)}</span><span class="time">${it.min ? `${it.min} min walk from Shijo` : esc(p.about)}</span></span>${img(it.place)}</button>
            ${on ? `<div class="more">${figure(it.place)}<p>${esc(p.story || p.about)}${it.text ? " " + esc(it.text) : ""}</p><p class="small">${p.ja ? `<span lang="ja">${esc(p.ja)}</span> &nbsp;` : ""}${link(spot(it.place), "Open in Google Maps")}</p></div>` : ""}</section>`;
        }).join("")).join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
  }
  function drawPanel() {
    $("content").innerHTML = view ? viewHtml() : homeHtml();
    countLeft();
    const list = items(), now = list[selected], at = dayPages.indexOf(page);
    $("jump").hidden = !view;
    $("jump").innerHTML = list.map((s, i) => `<button type="button" data-go="${i}" class="${s.undecided ? "open" : ""}" aria-pressed="${i === selected}" aria-label="Go to ${i + 1}, ${esc(s.title || place(s.place).name)}">${i + 1}</button>`).join("");
    if (now) $("jump").scrollLeft = $("jump").children[selected].offsetLeft - $("jump").clientWidth / 2; // Not scrollIntoView: it stops the panel's own scroll.
    $("pick").firstElementChild.textContent = view ? `${view.tab.split(",")[0]}, ${city.name}` : "All days";
    $("home").setAttribute("aria-pressed", !view);
    $("before").disabled = at === 0; $("after").disabled = at === dayPages.length - 1;
    const end = selected === list.length - 1 && isDay(), nextDay = dayPages[at + 1];
    $("where").textContent = now ? `${selected + 1} of ${list.length}: ${now.title || place(now.place).name}` : !view ? "Start the trip" : isDay() ? "Start the day" : "Go through the list";
    $("prev").disabled = !selected;
    $("next").disabled = view ? (selected === list.length - 1 && !(end && nextDay)) : false;
    $("next").setAttribute("aria-label", end ? "Next day" : "Next stop");
  }

  function select(i, fromMap) {
    selected = i === selected && !fromMap ? null : i;
    altOpen = false;
    drawPanel(); drawMap();
    const el = $("content").querySelector(`[data-i="${i}"]`);
    if (!fromMap) el?.querySelector(".row")?.focus({ preventScroll: true });
    if (selected !== null) el?.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  const jump = (i) => select(i, true);
  function go(key, push = true) {
    page = pages.find((p) => p.key === key) || HOME;
    city = page.city || null; view = page.view || null;
    selected = null; altOpen = false;
    document.documentElement.style.setProperty("--accent", city?.color || "#2f5691");
    document.title = view ? `${view.tab}, ${city.name}` : trip.title;
    if (push && location.hash.slice(1) !== page.key) history.pushState(null, "", `#${page.key}`);
    closePicker();
    $("panel").scrollTop = 0;
    drawPanel(); drawMap();
  }
  addEventListener("popstate", () => go(location.hash.slice(1), false));

  // ---------- the day picker ----------
  function closePicker() { $("picker").hidden = true; $("pick").setAttribute("aria-expanded", false); }
  $("pick").addEventListener("click", () => {
    const open = $("picker").hidden;
    $("picker").innerHTML = cities.map((c) => `<section style="--accent:${c.color}"><h2>${esc(c.name)} <span>${esc(c.dates)}</span></h2><div>${[...c.days, ...c.lists].map((v) => `<button type="button" data-go-page="${c.id}-${v.id}" aria-pressed="${v === view}" class="${v.stops ? "" : "list"}">${esc(v.tab.split(",")[0])}</button>`).join("")}</div></section>`).join("");
    $("picker").hidden = !open; $("pick").setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#picker, #pick")) closePicker(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("picker").hidden) { closePicker(); $("pick").focus(); } });
  $("home").addEventListener("click", () => go("trip"));
  $("before").addEventListener("click", () => go(nearestDay(-1)));
  $("after").addEventListener("click", () => go(nearestDay(1)));
  function nearestDay(step) { // From an idea list, go to the closest day before or after it.
    let i = pages.indexOf(page) + step;
    while (pages[i] && !dayPages.includes(pages[i])) i += step;
    return (pages[i] || page).key;
  }

  $("jump").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { jump(+b.dataset.go); $("jump").children[b.dataset.go].focus({ preventScroll: true }); } });
  $("prev").addEventListener("click", () => jump(selected - 1));
  $("next").addEventListener("click", () => {
    if (!view || selected === items().length - 1) go(nearestDay(1));
    else jump(selected === null ? 0 : selected + 1);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go-page]"); if (b) go(b.dataset.goPage); });
  $("content").addEventListener("click", (e) => {
    const near = e.target.closest("[data-near]");
    if (near) {
      const { near: id, min, note } = near.dataset;
      frame([place(items()[selected].place).at, place(id).at]);
      openPopup(id, walkText(min, note));
      return;
    }
    const b = e.target.closest(".row");
    if (b) select(+b.closest("[data-i]").dataset.i);
  });
  $("content").addEventListener("change", (e) => { if (e.target.dataset.tick) { ticks.set(e.target.dataset.tick, e.target.checked); countLeft(); } });
  // Alternatives appear on the map only while their list is open. "toggle" does not bubble, so listen on the way down.
  $("content").addEventListener("toggle", (e) => {
    if (!e.target.classList.contains("alts") || e.target.open === altOpen) return;
    altOpen = e.target.open;
    drawMap();
  }, true);

  // ---------- drag the bar between the list and the map ----------
  const app = $("app"), bar = $("split"), stacked = matchMedia("(max-width: 559px), (max-width: 820px) and (orientation: portrait)");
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
  go(location.hash.slice(1) || "trip", false);
})();
