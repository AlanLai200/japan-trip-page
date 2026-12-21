(() => {
  const trip = window.TRIP, photos = window.TRIP_PHOTOS || {}, tools = window.TRIP_TOOLS, guides = window.TRIP_GUIDES || {};
  const cities = window.TRIP_CITIES.sort((a, b) => a.order - b.order);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const MODES = { walk: "Walk", train: "Train", bus: "Bus", taxi: "Taxi", plane: "Plane" };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Every page in order: the trip overview, then each day and idea list of each stay.
  const HOME = { key: "trip" };
  // Places are shared, so a travel day can use stops from two cities.
  const places = Object.assign({}, ...cities.map((c) => c.places));
  const owner = {};
  cities.forEach((c) => Object.keys(c.places).forEach((id) => { owner[id] ??= c; }));
  const pages = [HOME, ...cities.flatMap((c) => [...c.days, ...c.lists].map((v) => ({ key: `${c.id}-${v.id}`, city: c, view: v })))];
  const dayPages = pages.filter((p) => !p.view || p.view.stops);
  const listPages = pages.filter((p) => p.view && !p.view.stops);
  let page = HOME, city = null, view = null, selected = null, area = null; // area: the slug of the area filter on an alternatives list.

  const ICONS = {
    walk: "M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7",
    train: "M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",
    bus: "M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z",
    taxi: "M18.92 6.01C18.72 5.42 18.16 5 17.5 5H15V3H9v2H6.5c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z",
    plane: "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z",
    pin: "M12 2C8.1 2 5 5.1 5 9c0 5.3 7 13 7 13s7-7.7 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.5 2.5 0 0 1 0 5z",
    map: "M20.5 3l-.2 0L15 5.100 9 3 3.400 4.900c-.2.1-.4.3-.4.5V20.500c0 .3.2.5.5.5l.2 0L9 18.900l6 2.100 5.600-1.900c.2-.1.4-.3.4-.5V3.500c0-.3-.2-.5-.5-.5zM15 19l-6-2.100V5l6 2.100V19z"
  };
  const SPRING = CSS.supports("transition-timing-function", "linear(0, 1)") ? "linear(0, .06 4%, .24 9%, .62 19%, .88 29%, 1 39%, 1.03 47%, 1.02 60%, 1)" : "cubic-bezier(.2, .9, .3, 1)";
  const KEY = getComputedStyle(document.documentElement).getPropertyValue("--key").trim() || "#c23b22";
  const MOVE = 450; // ms, the same as --move in style.css.
  const icon = (mode) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[mode]}"/></svg>`;

  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  const app = $("app"), bar = $("split"), stacked = matchMedia("(max-width: 559px), (max-width: 820px) and (orientation: portrait)");
  // Phones show one thing at a time: the plan or the map, each full screen. Wider screens show both.
  const phone = matchMedia("(max-width: 559px)");
  let share; // Percent of the screen: list width side by side, map height when stacked.
  const key = () => (stacked.matches ? "trip-map-height" : "trip-plan-width"); // A new name in version 34: widths saved for the old, narrower plan no longer count.
  function setShare(v) {
    share = Math.min(75, Math.max(stacked.matches ? 18 : 25, v));
    app.style.setProperty("--share", share + "%");
    bar.setAttribute("aria-valuenow", Math.round(share));
  }
  function loadShare() {
    bar.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical");
    setShare(+store.get(key()) || (stacked.matches ? 38 : 58));
  }
  loadShare();

  // ---------- map ----------
  const firstPlace = cities[0].at;
  const map = L.map("map", { zoomControl: false, minZoom: 5, keyboard: false }).setView(firstPlace, 7); // The vector layer needs a view before it is added.
  L.control.zoom({ position: "topright" }).addTo(map);
  const credit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const detailed = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: credit });
  // Keep the map calm: buildings, shops and small labels only appear close in. MapLibre zoom = Leaflet zoom - 1.
  const CLOSE_ONLY = { "building": [16, 17], "building-3d": [17, 24], "poi_r1": [16, 24], "poi_r7": [17, 24], "poi_r20": [18, 24], "label_other": [16, 24], "highway-shield-non-us": [16, 24], "road_shield_us": [16, 24], "highway-name-minor": [16, 24], "highway-name-path": [17, 24], "road_one_way_arrow": [18, 24], "road_one_way_arrow_opposite": [18, 24] };
  let english = null, transit = null;
  try {
    english = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty" });
    english.addTo(map);
    Object.assign(english.getContainer().style, { opacity: 0, transition: "opacity .5s" });
    // If the English map is not ready after 8 seconds, show the plain image map until it is.
    const late = setTimeout(() => detailed.addTo(map), 8000);
    const gl = english.getMaplibreMap();
    // MapLibre ignores the first size change after it starts. Without this the map is cut off and the pins sit in the wrong place.
    map.on("resize", () => { english._resizeContainer(); gl.resize(); english._update(); });
    transit = window.TRIP_TRANSIT?.(map, gl, 34); // The same number as ?v= in index.html.
    gl.once("style.load", () => {
      Object.entries(CLOSE_ONLY).forEach(([id, z]) => gl.getLayer(id) && gl.setLayerZoomRange(id, ...z));
      // Soft colors: pale water, light roads, so the pins stand out.
      gl.getStyle().layers.filter((l) => l.type === "line" && /motorway|trunk|primary|secondary/.test(l.id))
        .forEach((l) => gl.setPaintProperty(l.id, "line-color", /casing/.test(l.id) ? "#ddd5c8" : /motorway/.test(l.id) ? "#f3dfc0" : "#faf3e2"));
      if (gl.getLayer("water")) gl.setPaintProperty("water", "fill-color", "#c5dbe8");
      // English names only. Some "English" fields hold Japanese text; "<" compares the first letter and leaves those out.
      const latin = (f) => ["case", ["<", ["to-string", ["get", f]], "\u2e80"], ["to-string", ["get", f]], ""];
      const name = ["case", ["!=", latin("name_en"), ""], latin("name_en"), latin("name:latin")];
      gl.getStyle().layers.filter((l) => l.type === "symbol" && /name/.test(JSON.stringify(l.layout?.["text-field"])))
        .forEach((l) => gl.setLayoutProperty(l.id, "text-field", name));
      transit?.start();
    });
    gl.once("idle", () => { clearTimeout(late); english.getContainer().style.opacity = 1; map.removeLayer(detailed); });
  } catch (e) { // No WebGL: the plain image map still works.
    console.warn("Vector map unavailable", e);
    if (english) map.removeLayer(english);
    detailed.addTo(map);
  }
  // The map data license needs a credit. It sits behind the small "i" button.
  // The photo licenses need a credit too: the link sits next to the map credit.
  map.attributionControl.setPrefix('<a href="credits.html">Photo credits</a>');
  const credits = map.attributionControl.getContainer(), info = $("info");
  const showCredits = (on) => { credits.hidden = !on; info.setAttribute("aria-expanded", on); };
  showCredits(false); // Folded at first: Alan does not want a visible photo credit.
  info.addEventListener("click", () => showCredits(credits.hidden));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#info, .leaflet-control-attribution")) showCredits(false); });
  const lines = L.layerGroup().addTo(map), pins = L.layerGroup().addTo(map);
  const place = (id) => places[id];
  // Photos of a place, a stop or both. "haneda:1" is one photo of a set.
  const pick = (refs) => refs.flatMap((ref) => { const [id, n] = ref.split(":"), set = photos[id] || []; return n ? set.slice(+n, +n + 1) : set.slice(0, 1); });
  const shots = (id) => (place(id).photos ? pick(place(id).photos) : (photos[place(id).photo || id] || []).slice(0, 3));
  // The flight crosses the Pacific, so its American end is drawn to the right of Japan.
  const spotAt = (id) => { const [a, b] = place(id).at; return [a, b < 0 ? b + 360 : b]; };
  const letter = (i) => String.fromCharCode(65 + i);
  // Letters for the things to do that have a pin, in order.
  const lettered = (s) => { let n = 0; return (s.todo || []).map(([id, text, site]) => ({ id: place(id) ? id : null, name: place(id)?.name || id, text, site, mark: place(id) ? letter(n++) : "" })); };
  const isDay = () => !!view?.stops;
  const slug = (a) => a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const areaOf = (it) => place(it.place).area;
  const areaName = () => view?.areas?.find((a) => slug(a) === area);
  const hasArea = (p, a) => p.view.groups.some((g) => g.items.some((it) => areaOf(it) === a));
  // The area filter keeps only that area's items, still grouped by time of day. Numbers, pins and the map all follow it.
  const groups = () => view.groups.map((g) => ({ ...g, items: g.items.filter((it) => !area || slug(areaOf(it)) === area) })).filter((g) => g.items.length);
  const items = () => (!view ? [] : isDay() ? view.stops : groups().flatMap((g) => g.items));
  const spot = (id) => `https://www.google.com/maps/search/?api=1&query=${place(id).at.join(",")}`;
  const route = (a, leg, b) => "https://www.google.com/maps/dir/?api=1&" + new URLSearchParams({
    origin: place(a).at.join(","), destination: leg.to ? leg.to.query : place(b).at.join(","),
    travelmode: { walk: "walking", train: "transit", bus: "transit", taxi: "driving", plane: "transit" }[leg.mode] });

  const sets = []; // Every photo set on the page, so a tap can open the right one.
  const keep = (list, name) => sets.push({ list, name }) - 1;
  const pic = (f, size) => `<img src="${esc(size ? f.src.replace("/500px-", `/${size}px-`) : f.src)}" ${size ? `onerror="this.onerror=null;this.src='${esc(f.src)}'"` : 'loading="lazy"'} alt="" ${f.focus ? `style="object-position:${esc(f.focus)}"` : ""}>`;
  const collage = (list, name) => {
    if (!list.length) return "";
    const n = keep(list, name);
    return `<div class="collage n${list.length}">${list.map((f, i) => `<button type="button" data-set="${n}" data-n="${i}" aria-label="Enlarge photo ${i + 1} of ${esc(name)}">${pic(f, list.length === 1 ? 960 : 0)}</button>`).join("")}</div>`;
  };
  const gmap = (id) => `<a class="ico" href="${esc(spot(id))}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(place(id).name)} in Google Maps"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.pin}"/></svg></a>`;
  // One photo at a time: swipe, or use the arrows.
  function strip(id) {
    const list = shots(id), n = list.length ? keep(list, place(id).name) : 0;
    return !list.length ? "" : `<div class="strip"><div class="reel">${list.map((f, i) => `<button type="button" data-set="${n}" data-n="${i}" aria-label="Enlarge photo ${i + 1} of ${list.length}, ${esc(place(id).name)}">${pic(f)}</button>`).join("")}</div>${list.length < 2 ? "" : `<button type="button" class="turn" data-turn="-1" aria-label="Previous photo" disabled>&#8249;</button><button type="button" class="turn" data-turn="1" aria-label="Next photo">&#8250;</button><span class="at">1 / ${list.length}</span>`}</div>`;
  }
  // what: the line on what we do there.
  const popup = (id, what) => `${strip(id)}<div class="ptitle"><b>${esc(place(id).name)}</b>${gmap(id)}</div>${what ? `<p>${esc(what)}</p>` : ""}${what === place(id).about ? "" : `<p class="long">${esc(place(id).about)}</p>`}${place(id).site ? link(place(id).site, "Website") : ""}`;
  // Phone: space at the bottom of the map taken by the stop card and the Plan/Map switch.
  const covered = () => $("mapwrap").clientHeight - $("card").offsetTop;
  function openPopup(id, what) {
    const small = phone.matches;
    L.popup({ offset: [0, -8], minWidth: 240, maxWidth: 240, autoPanPaddingTopLeft: [12, small ? 92 : 98], autoPanPaddingBottomRight: [12, small ? covered() + 10 : 72] }).setLatLng(spotAt(id)).setContent(popup(id, what)).openOn(map);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-turn]"), reel = b?.closest(".strip").querySelector(".reel");
    if (reel) reel.scrollBy({ left: b.dataset.turn * reel.clientWidth, behavior: still.matches ? "auto" : "smooth" });
  });
  document.addEventListener("scroll", (e) => { // Swipes and arrows both end here.
    if (!e.target.classList?.contains("reel")) return;
    const box = e.target.parentElement, n = e.target.children.length, i = Math.round(e.target.scrollLeft / e.target.clientWidth), count = box.querySelector(".at");
    if (!count) return;
    count.textContent = `${i + 1} / ${n}`;
    box.querySelector('[data-turn="-1"]').disabled = i === 0; box.querySelector('[data-turn="1"]').disabled = i === n - 1;
  }, true);
  function pin(at, html, cls, title, z) {
    return L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin ${cls}">${html}</div>` }), title, alt: title, zIndexOffset: z });
  }

  // The part of a day with a long trip that matters most: the stops around its hero place.
  function focusOf(v) {
    if (!v?.stops || v.focus === false) return null;
    const far = (a, b) => map.distance(spotAt(a), spotAt(b)), all = v.stops.map((s) => s.place), size = (list) => Math.max(0, ...list.flatMap((a) => list.map((b) => far(a, b))));
    const whole = size(all), groups = [[v.stops[0]]];
    v.stops.slice(1).forEach((s, i) => (far(all[i], s.place) > whole / 4 ? groups.push([s]) : groups.at(-1).push(s)));
    const best = groups.find((g) => g.some((s) => s.place === v.hero)) || groups.reduce((a, b) => (b.length > a.length ? b : a));
    return whole > 12000 && whole > 2.5 * size(best.map((s) => s.place)) ? best : null;
  }
  const around = (list) => list.flatMap((s) => [spotAt(s.place), ...lettered(s).filter((t) => t.id).map((t) => spotAt(t.id))]);
  const doing = (s) => (s.title && !s.title.includes(place(s.place).name) ? s.title : s.detail ? sentences(s.detail)[0] : place(s.place).about);

  function drawMap(move = true, refit = false) {
    clearTimeout(intro); map.closePopup(); pins.clearLayers(); lines.clearLayers();
    map.setMinZoom(view?.focus === false ? 0 : 5);
    if (!view) { zoomButtons(); return drawTripMap(move); }
    const list = items(), here = new Map();
    // Stops at the same spot share one pin, such as "2, 7".
    list.forEach((s, i) => here.set(s.place, [...(here.get(s.place) || []), i]));
    here.forEach((idx, id) => {
      const on = idx.includes(selected);
      const m = pin(spotAt(id), idx.map((i) => i + 1).join(", "), on ? "on" : "", place(id).name, on ? 1000 : 0)
        .on("click", () => { const i = idx[(idx.indexOf(selected) + 1) % idx.length]; select(i, true); openPopup(id, isDay() ? doing(list[i]) : list[i].near?.[0]); }).addTo(pins);
      m.getElement().style.setProperty("--accent", owner[id].color);
    });
    if (isDay()) list.slice(1).forEach((s, i) => {
      const mode = list[i].next?.mode, active = selected === i, a = spotAt(list[i].place), b = spotAt(s.place), pair = mode === "plane" ? arc(a, b) : [a, b], weight = active ? 6 : 4;
      L.polyline(pair, { color: "#fff", weight: weight + 4, opacity: .85, interactive: false }).addTo(lines);
      // Like the plan, a line takes the city it leaves from. The selected one takes the fixed key color.
      L.polyline(pair, { color: active ? KEY : owner[list[i].place].color, weight, opacity: active ? 1 : .8, dashArray: { walk: "1 9", taxi: "12 9", bus: "12 9" }[mode], interactive: false }).addTo(lines);
    });
    // Things to do at an area stop get their own small pins, white with the letter from the list.
    if (isDay()) list.forEach((s, i) => lettered(s).forEach((t) => {
      if (!t.id || here.has(t.id)) return; // A store inside the stop's own building has no pin of its own.
      const m = pin(spotAt(t.id), t.mark, "todo", t.name, 600)
        .on("click", () => { if (selected !== i) select(i, true); openPopup(t.id, t.text); }).addTo(pins);
      m.getElement().style.setProperty("--accent", owner[s.place].color);
    }));
    const sel = list[selected];
    if (move) {
      if (sel) { at = "part"; frame(framed(sel), !refit); } else { at = "whole"; frame([...here.keys()].map(spotAt)); }
    }
    zoomButtons();
  }
  // Where a chosen stop zooms to: the stop, its things to do and the place the day goes next.
  const framed = (sel) => [...around([sel]), ...(isDay() && items()[selected + 1] ? [spotAt(items()[selected + 1].place)] : [])];
  // A great circle between two points: the way a long flight goes.
  function arc([a1, b1], [a2, b2]) {
    const r = Math.PI / 180, v = (a, b) => [Math.cos(a * r) * Math.cos(b * r), Math.cos(a * r) * Math.sin(b * r), Math.sin(a * r)], p = v(a1, b1), q = v(a2, b2), w = Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
    return Array.from({ length: 61 }, (_, i) => {
      const f = Math.sin((1 - i / 60) * w) / Math.sin(w), g = Math.sin(i / 60 * w) / Math.sin(w), [x, y, z] = p.map((n, k) => f * n + g * q[k]);
      let lng = Math.atan2(y, x) / r; if (lng < 0) lng += 360;
      return [Math.atan2(z, Math.hypot(x, y)) / r, lng];
    });
  }

  // ---------- whole day or the part that matters ----------
  // A day with a long trip opens on the whole route, then moves in. One button pair switches by hand.
  let intro = 0, at = "whole", played = null;
  const shortName = (s) => s.short || s.title || place(s.place).name;
  function zoomButtons() {
    const part = isDay() && (items()[selected] || focusOf(view));
    $("zoomto").hidden = !isDay() || view.focus === false; $("rails").hidden = !transit || !view || view.focus === false;
    if ($("zoomto").hidden) return;
    const areas = Array.isArray(part) ? [...new Set(part.map((s) => place(s.place).area))] : [];
    const name = areas.length === 1 ? areas[0] || shortName(part[0]) : areas.length ? owner[view.hero].name : part ? shortName(part) : "";
    $("part").hidden = !part; $("part").textContent = name;
    $("whole").setAttribute("aria-pressed", at === "whole"); $("part").setAttribute("aria-pressed", at === "part");
  }
  function zoomTo(which, slow) {
    clearTimeout(intro); map.closePopup(); at = which;
    const sel = items()[selected], pts = which === "whole" ? items().map((s) => spotAt(s.place)) : sel ? framed(sel) : around(focusOf(view));
    frame(pts, false, slow || .6); zoomButtons();
  }
  function playIntro() {
    if (played === page || selected !== null || !focusOf(view) || (phone.matches && app.dataset.show !== "map")) return;
    played = page;
    if (still.matches) { at = "part"; frame(around(focusOf(view))); zoomButtons(); return; } // No movement: start on the part that matters.
    intro = setTimeout(() => zoomTo("part", 1.8), 1500);
  }
  // A hand on the map stops the automatic move, and then neither button is the current view.
  $("map").addEventListener("pointerdown", () => clearTimeout(intro)); $("map").addEventListener("wheel", () => clearTimeout(intro), { passive: true });
  map.on("dragstart", () => { at = ""; zoomButtons(); });
  $("whole").addEventListener("click", () => zoomTo("whole")); $("part").addEventListener("click", () => zoomTo("part"));
  $("rails").addEventListener("click", () => { const on = $("rails").getAttribute("aria-pressed") !== "true"; $("rails").setAttribute("aria-pressed", on); transit.show(on); });
  // The overview map: one pin per stay.
  function drawTripMap(move) {
    const at = new Map();
    cities.forEach((c) => at.set(c.name, [...(at.get(c.name) || []), c]));
    // Two cities close together: the northern label moves up on phones, so neither is covered.
    const lift = (c) => cities.some((o) => o.name !== c.name && o.at[0] < c.at[0] && Math.hypot(o.at[0] - c.at[0], o.at[1] - c.at[1]) < 1);
    at.forEach((list, name) => pin(list[0].at, `${list.map((c) => c.order).join(", ")} &nbsp;${esc(name)}`, lift(list[0]) ? "up" : "", name, 0)
      .on("click", () => go(`${list[0].id}-${list[0].days[0].id}`)).addTo(pins));
    cities.slice(1).forEach((c, i) => L.polyline([cities[i].at, c.at], { color: "#1b2733", weight: 4, opacity: .55, interactive: false }).addTo(lines));
    pins.eachLayer((m) => m.getElement()?.style.setProperty("--accent", cities.find((c) => c.at[0] === m.getLatLng().lat).color));
    if (move) frame(cities.map((c) => c.at));
  }
  // With "calm" on, the map stays still if everything is already in view at a useful zoom. slow: seconds to glide there.
  function frame(pts, calm, slow) {
    map.invalidateSize(false);
    const size = map.getSize(), b = L.latLngBounds(pts), small = phone.matches;
    map.options.zoomSnap = .25; // Fine zoom steps fill the map better.
    // On a phone, keep clear of the legend at the top and the stop card at the bottom.
    const side = small ? 34 : size.y < 400 ? 34 : 60, top = small ? 100 : size.y < 400 ? 60 : 104, low = small ? covered() + 26 : side + 40;
    if (calm) {
      const seen = pts.every((p) => { const q = map.latLngToContainerPoint(p); return q.x > 30 && q.y > (small ? 54 : 30) && q.x < size.x - 30 && q.y < size.y - (small ? covered() + 16 : 70); });
      const want = Math.min(16, map.getBoundsZoom(b, false, L.point(side * 2, top + low)));
      if (seen && Math.abs(want - map.getZoom()) <= 1) return;
    }
    map[slow && !still.matches ? "flyToBounds" : "fitBounds"](b, { paddingTopLeft: [side, top], paddingBottomRight: [side, low], maxZoom: 16, ...(slow && !still.matches ? { animate: true, duration: slow } : { animate: !!calm && !still.matches, duration: .45 }) });
  }

  // ---------- agenda ----------
  const img = (id) => shots(id).length ? pic(shots(id)[0]) : "<span></span>";
  function figure(list, name) {
    const notes = [...new Set(list.map((f) => f.note).filter(Boolean))];
    return list.length ? `<figure>${collage(list, name)}${notes.length ? `<figcaption>${esc(notes.join(". "))}</figcaption>` : ""}</figure>` : "";
  }
  const onMap = (i) => `<button type="button" class="ico onmap" data-onmap="${i}" title="See on the map" aria-label="See ${esc(place(items()[i].place).name)} on the map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.map}"/></svg></button>`;
  const badge = (i) => `<span class="num">${i + 1}</span>`;
  const link = (href, text, cls = "") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const sentences = (t) => t.split(/(?<=[.!?]) (?=[A-Z])/);
  // A stop opens with one short line. The rest of a long detail waits behind "More".
  function brief(text) {
    const all = sentences(text || ""), first = [all.shift()];
    while (all.length && `${first.join(" ")} ${all[0]}`.length <= 120) first.push(all.shift());
    return [first.join(" "), all.join(" ")];
  }
  const more = (html) => (html ? `<details class="fold"><summary>More</summary>${html}</details>` : "");
  // The stop before a timed ticket, a train or a flight says when to go.
  function leaveBy(s, next) {
    if (!next?.fixed) return "";
    const n = s.departs ? tools.minutes(s.time) : tools.end(s, next);
    return n === null ? "" : `<span class="by">Leave by ${tools.clock(n)}</span>`;
  }
  // Photos already on the page (the day's big one, or an earlier stop at the same place) are not shown twice.
  let shown = new Set();
  const fresh = (list) => list.filter((f) => !shown.has(f.src) && shown.add(f.src));
  // One fixed order: time and title, one line, steps or things to do, photo, then the way to the next stop.
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next, p = place(s.place), next = all[i + 1], [line, rest] = brief(s.detail || (s.story === undefined && !p.story ? p.about : "")), story = s.story ?? p.story ?? "";
    const steps = !s.steps ? "" : `<ol class="steps">${s.steps.map(([when, what]) => `<li><span>${esc(when)}</span><b>${esc(what)}</b></li>`).join("")}</ol>`;
    // Things to do are optional, so they carry the letters of their map pins and no numbers.
    const todo = !s.todo?.length ? "" : `<h4>Things to do</h4><ul class="todo">${lettered(s).map((t) => {
      const body = `${t.mark ? `<span class="tn">${t.mark}</span>` : ""}<span><b>${esc(t.name)}</b><span>${esc(t.text)}</span></span>`;
      // A place gets a button that shows it on the map. A store inside the stop's building has nothing to show, so it is plain text.
      return `<li>${t.id ? `<button type="button" data-todo="${t.id}" data-stop="${i}">${body}</button>${gmap(t.id)}` : `<div class="ti">${body}${t.site ? link(t.site, "Website") : ""}</div>`}</li>`;
    }).join("")}</ul>`;
    const shops = !s.shops?.length ? "" : `<details class="fold shops"><summary>Shops (${s.shops.length})</summary><ul class="todo">${s.shops.map(([name, text]) => `<li><div class="ti"><span><b>${esc(name)}</b><span>${esc(text)}</span></span></div></li>`).join("")}</ul></details>`;
    const long = `${rest ? `<p>${esc(rest)}</p>` : ""}${story ? `<p>${s.title.includes(p.name) ? "" : `<b>${esc(p.name)}.</b> `}${esc(story)}</p>` : ""}${p.site ? `<p>${link(p.site, "Website")}</p>` : ""}`;
    const leg = !n ? "" : `<div class="leg ${n.mode}">${icon(n.mode)}<div><b>${MODES[n.mode]}, ${esc(n.min)}</b>${n.leave ? ` <span class="go">leave ${esc(n.leave)}</span>` : ""}</div>${n.mode === "plane" ? "" : link(route(s.place, n, next?.place), "Directions")}<p>${n.to ? `To ${esc(n.to.name)}. ` : ""}${esc(n.how)}.${n.walk && !(n.mode === "walk" && n.walk === "Walkable") ? ` ${esc(n.walk)}.` : ""}</p></div>`;
    return `<section class="stop ${on ? "on" : ""} ${n ? n.mode : "last"}" data-i="${i}" style="--accent:${owner[s.place].color}">
      <div class="head">${badge(i)}<div class="row" role="button" tabindex="0" aria-pressed="${on}"><span class="time">${esc(tools.range(s, next))}</span><span class="name">${esc(s.title)}</span></div>${onMap(i)}${gmap(s.place)}</div>
      <div class="body">${leaveBy(s, next)}${s.undecided ? '<span class="tag">Undecided</span>' : ""}${line ? `<p class="key">${esc(line)}</p>` : ""}${steps}${s.guide ? guides[s.guide] || "" : ""}${todo}${shops}${figure(fresh(s.photos ? pick(s.photos) : shots(s.place)), p.name)}${more(long)}</div>${leg}</section>`;
  }

  const photo = (id) => shots(id)[0];
  const hero = (id) => { if (!photo(id)) return ""; shown.add(photo(id).src); return `<button type="button" class="hero" data-set="${keep(shots(id), place(id).name)}" data-n="0" aria-label="Enlarge photo of ${esc(place(id).name)}">${pic(photo(id), 960)}</button>`; };

  // ---------- cities and the calendar ----------
  const cityOf = (id) => cities.find((c) => c.id === id);
  const ends = (p) => (p.view?.travel ? p.view.travel.map(cityOf) : [p.city, p.city]);
  const cityText = (p) => { if (p.view?.route) return p.view.route; const [a, b] = ends(p); return a === b ? a.name : `${a.name} to ${b.name}`; };
  const colors = (p) => { const [a, b] = ends(p); return `--from:${a.color};--to:${b.color}`; };
  function calendar() {
    const cells = [];
    for (let d = new Date(2027, 3, 11); d <= new Date(2027, 4, 8); d.setDate(d.getDate() + 1)) {
      const label = d.toLocaleDateString("en-US", { month: "long", day: "numeric" }), n = d.getDate();
      const p = dayPages.find((q) => q.view?.title.endsWith(label));
      if (!p) cells.push(`<span class="off">${n}</span>`);
      else {
        const [a, b] = ends(p);
        cells.push(`<button type="button" class="${a === b ? "" : "split"}" style="${colors(p)}" data-go-page="${p.key}" aria-pressed="${p === page}" aria-label="${esc(p.view.title)}, ${esc(cityText(p))}"><b>${n}</b><span>${esc(p.view.cell || a.name)}</span>${a === b ? "" : `<span>${esc(b.name)}</span>`}</button>`);
      }
    }
    const lists = pages.filter((p) => p.view && !p.view.stops);
    return `<div class="cal"><div class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<span>${x}</span>`).join("")}</div><div class="grid">${cells.join("")}</div></div>
      <div class="chips">${lists.map((p) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}" aria-pressed="${p === page}">${esc(p.city.name)} ${esc(p.view.tab)}</button>`).join("")}</div>`;
  }
  const flight = (f) => `<span class="time">${esc(f.label)}, ${esc(f.code)}</span><span class="legs"><span class="fl"><b>${esc(f.from)}</b><span>${esc(f.leave)}</span></span><span class="path"></span><span class="fl"><b>${esc(f.to)}</b><span>${esc(f.land)}</span></span></span>`;

  // ---------- pages ----------
  const ticks = { all: () => JSON.parse(store.get("trip-booked") || "{}"), set: (id, on) => store.set("trip-booked", JSON.stringify({ ...ticks.all(), [id]: on })) };
  function homeHtml() {
    const done = ticks.all();
    const thumb = (c, v) => { const f = photo(v.hero); return f ? pic(f) : "<span></span>"; };
    return `${hero("chureito")}<div class="sign"><h1>${esc(trip.title)}</h1><p>${esc(trip.dates)}. All times are local.</p><div class="band" style="${cities.map((c, i) => `--c${i}:${c.color}`).join(";")}"></div></div>
      ${calendar()}<p class="note">${esc(trip.trying)}</p>
      <div class="flights">${trip.flights.map((f) => `<button type="button" data-go-page="${f.go}">${flight(f)}</button>`).join("")}</div>
      <details class="box"><summary>To book <span id="left"></span></summary>${trip.book.map((b) => `<label class="tick"><input type="checkbox" data-tick="${b.id}" ${done[b.id] ? "checked" : ""}><span><span class="time">${esc(b.when)}</span><b>${esc(b.what)}</b><span>${esc(b.note)}</span></span></label>`).join("")}<p class="small">Ticks stay after a refresh, but only in this browser on this device.</p></details>
      <details class="box"><summary>Good to know</summary>${trip.know.map(([t, x]) => `<p><b>${esc(t)}.</b> ${esc(x)}</p>`).join("")}</details>
      ${cities.map((c) => `<section class="stay" style="--accent:${c.color}"><h2>${esc(c.name)} <span>${esc(c.dates)}, ${c.nights} nights</span></h2>
        ${c.days.map((v) => `<button type="button" class="day" data-go-page="${c.id}-${v.id}">${thumb(c, v)}<span><span class="time">${esc(v.tab)}${v.route ? `, ${esc(v.route)}` : v.travel ? `, ${esc(v.travel.map((id) => cityOf(id).name).join(" to "))}` : ""}</span><span class="name">${esc(v.theme)}</span></span></button>`).join("")}</section>`).join("")}`;
  }
  const countLeft = () => { const d = ticks.all(), el = $("left"); if (el) el.textContent = `(${trip.book.filter((b) => !d[b.id]).length} left)`; };
  // Area chips on an alternatives list: All, then each area that has items. Each is a link, so a filtered list can be shared.
  const areaChips = () => !view.areas ? "" : `<div class="chips areas">${[null, ...view.areas.filter((a) => hasArea(page, a))].map((a) =>
    `<button type="button" data-go-page="${page.key}${a ? `/${slug(a)}` : ""}" aria-pressed="${(a ? slug(a) : null) === area}">${a ? esc(a) : "All"}</button>`).join("")}</div>`;
  // A day links to the alternatives for each area its stops are in. A travel day skips its first stop, which is the place it leaves.
  function nearbyHtml() {
    const stops = view.travel ? view.stops.slice(1) : view.stops;
    const found = [...new Set(stops.flatMap((s) => [s.place, ...(s.todo || []).map(([id]) => id)]).map((id) => place(id)?.area).filter(Boolean))]
      .map((a) => [a, listPages.find((p) => hasArea(p, a))]).filter(([, p]) => p);
    return !found.length ? "" : `<div class="chips nearby">${found.map(([a, p]) => `<button type="button" aria-haspopup="dialog" style="--accent:${p.city.color}" data-alts="${p.key}" data-area="${slug(a)}">${esc(a)} Alternatives</button>`).join("")}</div>`;
  }
  // The times of day the plan is in an area, as groups of the alternatives list.
  const HOURS = { day: [300, 1020], noon: [720, 1080], dusk: [1020, 1260], night: [1200, 1680] };
  function whenIn(a) {
    const stops = view.stops, last = stops.length - 1, spans = [];
    stops.forEach((s, i) => {
      if (i < last && view.travel && !i) return;
      if (![s.place, ...(s.todo || []).map(([id]) => id)].some((id) => place(id)?.area && slug(place(id).area) === a)) return;
      const from = tools.minutes(s.time) ?? (i === last ? 1080 : null); // "Evening" at the end of a day.
      if (from !== null) spans.push([from, i === last ? 1440 : tools.end(s, stops[i + 1]) ?? from + 60]);
    });
    const hit = Object.keys(HOURS).filter((w) => spans.some(([x, y]) => x < HOURS[w][1] && y > HOURS[w][0]));
    return hit.includes("day") ? ["all", ...hit] : hit;
  }
  const groupHead = (g) => `<h3 class="when t-${esc(g.when || "all")}"><span>${esc(g.title)}</span><small>${g.items.length} ${g.items.length === 1 ? "place" : "places"}</small></h3>`;
  // Alternatives for one area slide out over the day, only for the time of day the plan is there.
  let opener = null;
  function openAlts(b) {
    const list = pages.find((p) => p.key === b.dataset.alts), a = b.dataset.area, whens = whenIn(a);
    const inArea = list.view.groups.map((g) => ({ ...g, items: g.items.filter((it) => slug(areaOf(it)) === a) })).filter((g) => g.items.length);
    const now = inArea.filter((g) => whens.includes(g.when)), use = now.length ? now : inArea;
    opener = b;
    $("alts").style.setProperty("--accent", list.city.color);
    $("altstitle").textContent = b.textContent;
    $("altslist").innerHTML = use.map((g) => groupHead(g) + `<div class="list">${g.items.map((it) => { const p = place(it.place); return `<article class="alt ${shots(it.place).length ? "" : "bare"}" style="--accent:${owner[it.place].color}">${shots(it.place).length ? `<button type="button" class="thumb" data-set="${keep(shots(it.place), p.name)}" data-n="0" aria-label="Enlarge photo of ${esc(p.name)}">${pic(shots(it.place)[0])}</button>` : ""}<div><div class="ptitle"><b>${esc(it.title || p.name)}</b>${gmap(it.place)}</div><p>${esc(p.about)}${it.text ? ` ${esc(it.text)}` : ""}</p>${(it.near || []).map((x) => `<span class="fit">${esc(x)}</span>`).join("")}${more(`${p.story ? `<p>${esc(p.story)}</p>` : ""}${p.site ? `<p>${link(p.site, "Website")}</p>` : ""}`)}</div></article>`; }).join("")}</div>`).join("");
    $("altsall").dataset.key = list.key;
    $("alts").showModal(); $("altslist").scrollTop = 0;
  }
  $("altsclose").addEventListener("click", () => $("alts").close());
  $("altsall").addEventListener("click", () => { opener = null; $("alts").close(); go($("altsall").dataset.key); });
  $("alts").addEventListener("click", (e) => { if (e.target === $("alts")) $("alts").close(); }); // The dialog itself is hit only outside its sheet.
  $("alts").addEventListener("close", () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); opener = null; });

  // Sunrise and sunset where the day is. A travel day has the sunrise of the first city and the sunset of the second.
  const dateOf = (v) => { const d = new Date(`${v.title.split(", ")[1]}, 2027`); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
  function sunHtml() {
    const [a, b] = view.sun ? [view.sun[0], view.sun[0]] : ends(page).map((c) => ({ name: c.name, at: c.at, zone: "Asia/Tokyo" })), date = dateOf(view), two = a.name !== b.name;
    return `<p class="sun"><span><i class="rise"></i>Sunrise ${tools.sun(date, a.at, a.zone).rise}${two ? ` in ${esc(a.name)}` : ""}</span><span><i class="set"></i>Sunset ${tools.sun(date, b.at, b.zone).set}${two || view.sun ? ` in ${esc(b.name)}` : ""}</span></p>`;
  }
  function viewHtml() {
    let k = 0;
    return `${hero(view.hero)}<div class="sign" style="${colors(page)}"><p class="city">${esc(cityText(page))}</p><h1>${esc(view.title)}</h1><p class="kind">${esc(view.theme)}</p>${isDay() ? sunHtml() : ""}</div>${view.flight === undefined ? "" : `<div class="flight">${flight(trip.flights[view.flight])}</div>`}${view.alert ? `<p class="note">${esc(view.alert)}</p>` : ""}` + (isDay()
      ? `<div class="list plan">${view.stops.map(stopHtml).join("")}</div>${nearbyHtml()}`
      : areaChips() + groups().map((g) => `${groupHead(g)}<div class="list">` + g.items.map((it) => {
          const i = k++, p = place(it.place), on = i === selected, near = it.near || [];
          return `<section class="stop last ${on ? "on" : ""}" data-i="${i}" style="--accent:${owner[it.place].color}"><div class="head">${badge(i)}<div class="row" role="button" tabindex="0" aria-expanded="${on}"><span class="name">${esc(it.title || p.name)}</span>${near.length ? near.map((x) => `<span class="fit">${esc(x)}</span>`).join("") : `<span class="time">${esc(p.about)}</span>`}</div>${on ? onMap(i) : ""}${gmap(it.place)}${on ? "" : `<span class="side">${img(it.place)}</span>`}</div>
            ${on ? `<div class="body"><p>${esc(p.story || p.about)}${it.text ? " " + esc(it.text) : ""}</p>${p.site ? `<p>${link(p.site, "Website")}</p>` : ""}${figure(shots(it.place), p.name)}</div>` : ""}</section>`;
        }).join("") + "</div>").join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
  }

  // ---------- the stop slider ----------
  // A line with one dot per stop. The marker follows the reading position; tap, drag or use the arrow keys to move.
  const rail = $("jump"), panel = $("panel");
  let held = false, pinned = null; // held: a finger is on it. pinned: the stop just jumped to, until the next scroll by hand.
  function drawRail() {
    const list = items();
    rail.hidden = !isDay() || list.length < 2;
    rail.innerHTML = rail.hidden ? "" : `<div class="line"><i></i>${list.map((s, i) => `<span class="dot" style="left:${i / (list.length - 1) * 100}%;--accent:${owner[s.place].color}"><b>${esc(shortName(s))}</b></span>`).join("")}<span class="grip"></span></div>`;
    rail.setAttribute("aria-valuemax", list.length);
    pinned = null; fitRail(); moveRail(selected ?? 0);
  }
  // All names show when they fit side by side. Otherwise only the current one does.
  function fitRail() {
    const n = items().length, w = rail.clientWidth;
    if (rail.hidden || !w) return;
    rail.classList.toggle("tight", false);
    const names = [...rail.querySelectorAll(".dot b")].map((b) => b.getBoundingClientRect());
    rail.classList.toggle("tight", names.some((r, i) => i < n - 1 && r.right + 5 > names[i + 1].left));
  }
  function moveRail(to) {
    const n = items().length - 1, at = Math.max(0, Math.min(n, to)), near = Math.round(at);
    if (rail.hidden) return;
    rail.style.setProperty("--at", at / n);
    [...rail.querySelectorAll(".dot")].forEach((d, i) => d.classList.toggle("now", i === near));
    rail.setAttribute("aria-valuenow", near + 1);
    rail.setAttribute("aria-valuetext", `${near + 1} of ${n + 1}, ${items()[near].title}, ${items()[near].time}`);
  }
  const stopEls = () => [...$("content").querySelectorAll(".plan > .stop")];
  // Scroll position at which each stop is reached. The last ones share what is left, since the page ends before they reach the top.
  function marks() {
    const max = Math.max(1, panel.scrollHeight - panel.clientHeight), base = panel.getBoundingClientRect().top + (phone.matches ? 0 : $("bar").offsetHeight) - panel.scrollTop + 24;
    const tops = stopEls().map((el) => Math.max(0, el.getBoundingClientRect().top - base)), n = tops.length, k = tops.findIndex((t) => t > max - 2);
    if (k > -1) { const from = k ? Math.min(tops[k - 1], max) : 0; for (let i = k; i < n; i++) tops[i] = from + (max - from) * (i - k + 1) / (n - k); }
    return tops;
  }
  function followScroll() {
    if (rail.hidden || held) return;
    if (pinned !== null) return moveRail(pinned);
    const t = marks(), y = panel.scrollTop, i = t.findLastIndex((m) => m <= y);
    moveRail(i < 0 ? 0 : i >= t.length - 1 ? t.length - 1 : i + (y - t[i]) / (t[i + 1] - t[i] || 1));
  }
  panel.addEventListener("scroll", followScroll, { passive: true });
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach((k) => $("content").addEventListener(k, () => { pinned = null; }, { passive: true }));
  new ResizeObserver(() => { fitRail(); followScroll(); }).observe(rail);
  const railAt = (e) => { const r = rail.querySelector(".line").getBoundingClientRect(); return (e.clientX - r.left) / r.width * (items().length - 1); };
  rail.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; rail.setPointerCapture(e.pointerId); rail.classList.add("held"); moveRail(railAt(e)); });
  rail.addEventListener("pointermove", (e) => { if (held) moveRail(railAt(e)); });
  const letGo = (e) => {
    if (!held) return;
    held = false; rail.classList.remove("held");
    if (e.type === "pointercancel") return followScroll();
    jump(Math.max(0, Math.min(items().length - 1, Math.round(railAt(e))))); rail.focus({ preventScroll: true });
  };
  rail.addEventListener("pointerup", letGo); rail.addEventListener("pointercancel", letGo);
  rail.addEventListener("keydown", (e) => {
    const n = items().length - 1, now = rail.getAttribute("aria-valuenow") - 1;
    const to = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, Home: 0, End: n }[e.key];
    if (to === undefined) return;
    e.preventDefault(); e.stopPropagation(); jump(Math.max(0, Math.min(n, to)));
  });

  function drawPanel() {
    sets.length = 0; shown = new Set();
    $("content").innerHTML = view ? viewHtml() : homeHtml();
    countLeft();
    drawRail(); drawState();
  }
  // Everything that changes with the chosen stop. The plan itself stays as it is, so photos do not reload.
  function drawState() {
    const list = items(), now = list[selected], at = dayPages.indexOf(page);
    $("pick").textContent = view ? `${areaName() ? `${areaName()} ` : ""}${view.tab}, ${cityText(page)}` : "All days";
    const used = isDay() ? ["plane", "train", "walk", "bus", "taxi"].filter((m) => view.stops.some((s) => s.next?.mode === m)) : [];
    $("legend").hidden = !used.length;
    $("legend").innerHTML = used.map((m) => `<span class="${m}">${icon(m)}${MODES[m]}</span>`).join("");
    $("home").setAttribute("aria-pressed", !view);
    $("before").disabled = at === 0; $("after").disabled = at === dayPages.length - 1;
    const end = selected === list.length - 1 && isDay(), nextDay = dayPages[at + 1];
    $("where").textContent = now ? `${selected + 1} of ${list.length}: ${now.title || place(now.place).name}` : !view ? "Start the trip" : isDay() ? "Start the day" : "Go through the list";
    $("prev").disabled = !selected;
    $("next").disabled = view ? (selected === list.length - 1 && !(end && nextDay)) : false;
    $("next").setAttribute("aria-label", end ? "Next day" : "Next stop");
    drawCard();
  }

  // ---------- phone: the stop card on the map ----------
  // Shows the trip, the day or a stop. New content slides in from the side it lies on.
  let cardAt = null;
  function drawCard() {
    const list = items(), now = list[selected], leg = now?.next;
    const face = now ? now.place : view ? view.hero : "chureito";
    $("card").style.setProperty("--accent", owner[now ? now.place : face]?.color || ""); // The travel icon takes the stop's city.
    const text = (time, name) => `<span><span class="time">${esc(time)}</span><span class="name">${esc(name)}</span></span>`;
    $("cmain").innerHTML = img(face) + (now ? text(`${selected + 1} of ${list.length}${now.time ? `, ${tools.range(now, list[selected + 1])}` : ""}`, now.title || place(now.place).name) : view ? text(view.title, view.theme) : text(trip.dates, trip.title));
    $("cleg").innerHTML = leg ? `${icon(leg.mode)}<b>${MODES[leg.mode]}, ${esc(leg.min)}</b>${leg.mode === "plane" ? "" : link(route(now.place, leg, list[selected + 1]?.place), "Directions")}` : now ? `<span>${esc(place(now.place).name)}</span>${gmap(now.place)}` : `<span>${esc($("where").textContent)} with the right arrow</span>`;
    $("cprev").disabled = $("prev").disabled; $("cnext").disabled = $("next").disabled;
    $("cprev").setAttribute("aria-label", "Previous stop");
    $("cnext").setAttribute("aria-label", $("next").getAttribute("aria-label"));
    const was = cardAt; cardAt = pages.indexOf(page) * 100 + (selected ?? -1);
    if (was !== null && was !== cardAt && phone.matches && !still.matches) ["cmain", "cleg"].forEach((id) =>
      $(id).animate([{ opacity: 0, transform: `translateX(${Math.sign(cardAt - was) * 36}px)` }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING }));
  }

  function select(i, fromMap) {
    const find = () => $("content").querySelector(`[data-i="${i}"]`), top = find()?.getBoundingClientRect().top;
    selected = i === selected && !fromMap ? null : i;
    if (isDay()) {
      stopEls().forEach((el, k) => { el.classList.toggle("on", k === selected); el.querySelector(".row").setAttribute("aria-pressed", k === selected); });
      drawState();
    } else drawPanel();
    drawMap();
    const el = find();
    // Closing the item above must not make the list jump, so hold this one in place and then glide.
    if (el && top !== undefined) panel.scrollTop += el.getBoundingClientRect().top - top;
    if (!fromMap) el?.querySelector(".row")?.focus({ preventScroll: true });
    if (selected === null || !el) return;
    if (!isDay() && !still.matches) el.querySelector(".body")?.animate([{ opacity: 0, transform: "translateY(-10px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING });
    if (isDay()) { pinned = i; moveRail(i); }
    el.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  const jump = (i) => select(i, true);
  // Old links: the Osaka half of Sat 24, and the idea and evening lists that became one alternatives list per city.
  const MOVED = { "osaka-sat24": "kyoto-sat24", "tokyo-ideas": "tokyo-alts", "kyoto-ideas": "kyoto-alts", "kyoto-evenings": "kyoto-alts", "osaka-ideas": "osaka-alts" };
  function go(key, push = true) {
    const was = pages.indexOf(page), [base, want] = key.split("/"); // An area filter rides after a slash: #tokyo-alts/shinjuku.
    page = pages.find((p) => p.key === (MOVED[base] || base)) || HOME;
    city = page.city || null; view = page.view || null;
    area = view?.areas?.some((a) => slug(a) === want) ? want : null;
    const way = Math.sign(pages.indexOf(page) - was), hash = page.key + (area ? `/${area}` : "");
    selected = null; played = null;
    document.documentElement.style.setProperty("--accent", city?.color || "#0a62c4");
    document.title = view ? `${areaName() ? `${areaName()} ` : ""}${view.tab}, ${cityText(page)}` : trip.title;
    if (push && location.hash.slice(1) !== hash) history.pushState(null, "", `#${hash}`);
    closePicker(); if ($("alts").open) { opener = null; $("alts").close(); }
    if (view?.stops) tools.setDay(dateOf(view));
    if (way) $("panel").scrollTop = 0; // A new area chip on the same list keeps the chips where they are.
    drawPanel(); drawMap(); playIntro();
    transit?.cities(!view ? [] : isDay() ? view.stops.map((s) => owner[s.place].id) : [city.id]);
    if (way && !still.matches) $("content").animate([{ opacity: 0, transform: `translateX(${way * 40}px)` }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING });
  }
  addEventListener("popstate", () => go(location.hash.slice(1), false));

  // ---------- the day picker ----------
  function closePicker() { $("picker").hidden = true; $("pick").setAttribute("aria-expanded", false); }
  $("pick").addEventListener("click", () => {
    const open = $("picker").hidden;
    $("picker").innerHTML = calendar();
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

  $("prev").addEventListener("click", () => jump(selected - 1));
  $("next").addEventListener("click", () => {
    if (!view || selected === items().length - 1) go(nearestDay(1));
    else jump(selected === null ? 0 : selected + 1);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go-page]"); if (b) go(b.dataset.goPage); });
  $("content").addEventListener("click", (e) => {
    const alts = e.target.closest("[data-alts]"), m = e.target.closest("[data-onmap]");
    if (alts) return openAlts(alts);
    if (m) { if (selected !== +m.dataset.onmap) select(+m.dataset.onmap, true); return show("map"); }
    const t = e.target.closest("[data-todo]");
    if (t) { // Show that place on the map, with its stop selected.
      const id = t.dataset.todo, i = +t.dataset.stop;
      if (selected !== i) select(i, true);
      if (phone.matches) show("map");
      frame([spotAt(id)], true);
      openPopup(id, lettered(items()[i]).find((x) => x.id === id).text);
      return;
    }
    const b = e.target.closest(".row");
    // A drag or long press that selects title text must not also open or close the stop.
    if (b && !(getSelection().toString().trim() && b.contains(getSelection().anchorNode))) select(+b.closest("[data-i]").dataset.i);
  });
  // The row is a div so its text can be selected; Enter and Space still work like a button.
  $("content").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("row")) { e.preventDefault(); select(+e.target.closest("[data-i]").dataset.i); }
  });
  $("content").addEventListener("change", (e) => { if (e.target.dataset.tick) { ticks.set(e.target.dataset.tick, e.target.checked); countLeft(); } });

  // ---------- phone: switch between the plan and the map ----------
  function show(which) {
    app.dataset.show = which;
    document.querySelectorAll("#dock button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.show === which));
    $("panel").inert = phone.matches && which !== "plan";
    $("mapwrap").inert = phone.matches && which !== "map";
    if (phone.matches && which === "plan" && selected !== null) $("content").querySelector(`[data-i="${selected}"]`)?.scrollIntoView({ block: "start" });
    if (which === "map" && phone.matches) playIntro();
  }
  // On a phone the day bar sits above both views, so days can be changed from the map too.
  function arrange() {
    (phone.matches ? app : $("panel")).prepend($("bar"));
    show(app.dataset.show || "plan");
  }
  // Folding, unfolding or turning the phone: lay out first, then place the map once, without an animation.
  const relayout = () => { drawCard(); arrange(); loadShare(); drawMap(true, true); };
  phone.addEventListener("change", relayout);
  document.addEventListener("click", (e) => { const b = e.target.closest("button[data-show]"); if (b) show(b.dataset.show); });
  $("cprev").addEventListener("click", () => $("prev").click());
  $("cnext").addEventListener("click", () => $("next").click());
  $("cmain").addEventListener("click", (e) => { show("plan"); });
  // The card follows the finger, then the next one slides in.
  let swipe = null;
  const drag = (x) => ["cmain", "cleg"].forEach((id) => { $(id).style.transform = x ? `translateX(${x}px)` : ""; $(id).style.opacity = x ? 1 - Math.abs(x) / 160 : ""; });
  $("card").addEventListener("touchstart", (e) => { drag(0); swipe = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  $("card").addEventListener("touchmove", (e) => {
    if (!swipe || still.matches) return;
    const dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) drag(Math.max(-70, Math.min(70, dx * .5)));
  }, { passive: true });
  const back = () => ["cmain", "cleg"].forEach((id) => {
    const { transform, opacity } = $(id).style;
    if (transform) $(id).animate([{ transform, opacity }, { transform: "none", opacity: 1 }], { duration: MOVE, easing: SPRING });
  });
  $("card").addEventListener("touchcancel", () => { back(); drag(0); swipe = null; });
  $("card").addEventListener("touchend", (e) => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y, to = $(dx < 0 ? "cnext" : "cprev");
    const far = Math.abs(dx) >= 45 && Math.abs(dx) >= Math.abs(dy) * 1.5;
    if (!far || to.disabled) back();
    drag(0); swipe = null;
    if (!far) return;
    e.preventDefault(); // Otherwise the swipe also counts as a tap.
    to.click();
  });

  // ---------- drag the bar between the list and the map ----------
  const saveShare = () => { store.set(key(), share); drawMap(); };
  bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); app.classList.add("dragging"); e.preventDefault(); });
  bar.addEventListener("pointermove", (e) => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    const r = app.getBoundingClientRect();
    setShare(stacked.matches ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100);
    map.invalidateSize(false);
  });
  bar.addEventListener("lostpointercapture", () => { app.classList.remove("dragging"); saveShare(); });
  bar.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3 }[e.key];
    if (step) { e.preventDefault(); setShare(share + step); saveShare(); }
  });
  stacked.addEventListener("change", relayout);
  addEventListener("resize", () => map.invalidateSize(false));
  // Left and right arrow keys step through the stops.
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("#split, #jump, input, .strip") || $("viewer").open || $("alts").open) return;
    const b = { ArrowLeft: $("prev"), ArrowRight: $("next") }[e.key];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set]");
    if (b) openPhotos(sets[b.dataset.set].list, +b.dataset.n, sets[b.dataset.set].name, b);
  });
  arrange();
  go(location.hash.slice(1) || "trip", false);
})();
