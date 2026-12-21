(() => {
  const trip = window.TRIP, photos = window.TRIP_PHOTOS || {};
  const cities = window.TRIP_CITIES.sort((a, b) => a.order - b.order);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const MODES = { walk: "Walk", train: "Train", bus: "Bus", taxi: "Taxi" };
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
    taxi: "M18.92 6.01C18.72 5.42 18.16 5 17.5 5H15V3H9v2H6.5c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"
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
  const key = () => (stacked.matches ? "trip-map-height" : "trip-list-width");
  function setShare(v) {
    share = Math.min(stacked.matches ? 75 : 70, Math.max(stacked.matches ? 18 : 25, v));
    app.style.setProperty("--share", share + "%");
    bar.setAttribute("aria-valuenow", Math.round(share));
  }
  function loadShare() {
    bar.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical");
    setShare(+store.get(key()) || (stacked.matches ? 38 : Math.min(42, 50000 / innerWidth)));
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
  let english = null;
  try {
    english = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty" });
    english.addTo(map);
    Object.assign(english.getContainer().style, { opacity: 0, transition: "opacity .5s" });
    // If the English map is not ready after 8 seconds, show the plain image map until it is.
    const late = setTimeout(() => detailed.addTo(map), 8000);
    const gl = english.getMaplibreMap();
    // MapLibre ignores the first size change after it starts. Without this the map is cut off and the pins sit in the wrong place.
    map.on("resize", () => { english._resizeContainer(); gl.resize(); english._update(); });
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
  const shots = (id) => photos[place(id).photo || id] || [];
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
    travelmode: { walk: "walking", train: "transit", bus: "transit", taxi: "driving" }[leg.mode] });

  const collage = (id) => shots(id).length ? `<div class="collage n${Math.min(shots(id).length, 3)}">${shots(id).slice(0, 3).map((f, i) => `<button type="button" data-photo="${id}" data-n="${i}" aria-label="Enlarge photo ${i + 1} of ${esc(place(id).name)}"><img src="${esc(f.src)}" alt=""></button>`).join("")}</div>` : "";
  function popup(id, extra) {
    return `${collage(id)}<b>${esc(place(id).name)}</b><span class="long"><br>${esc(place(id).about)}</span><br>${extra ? `${esc(extra)}. ` : ""}<a href="${esc(spot(id))}" target="_blank" rel="noopener">Open in Google Maps</a>${place(id).site ? ` · <a href="${esc(place(id).site)}" target="_blank" rel="noopener">Website</a>` : ""}`;
  }
  // Phone: space at the bottom of the map taken by the stop card and the Plan/Map switch.
  const covered = () => $("mapwrap").clientHeight - $("card").offsetTop;
  function openPopup(id, extra) {
    L.popup({ offset: [0, -8], minWidth: 230, maxWidth: 230, autoPanPaddingTopLeft: [12, 12], autoPanPaddingBottomRight: [12, 72] }).setLatLng(place(id).at).setContent(popup(id, extra)).openOn(map);
  }
  function pin(at, html, cls, title, z) {
    return L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin ${cls}">${html}</div>` }), title, alt: title, zIndexOffset: z });
  }

  function drawMap(move = true, refit = false) {
    map.closePopup(); pins.clearLayers(); lines.clearLayers();
    if (!view) return drawTripMap(move);
    const list = items(), here = new Map();
    // Stops at the same spot share one pin, such as "2, 7".
    list.forEach((s, i) => here.set(s.place, [...(here.get(s.place) || []), i]));
    here.forEach((idx, id) => {
      const on = idx.includes(selected);
      const m = pin(place(id).at, idx.map((i) => i + 1).join(", "), on ? "on" : "", place(id).name, on ? 1000 : 0)
        .on("click", () => { select(idx[(idx.indexOf(selected) + 1) % idx.length], true); if (!phone.matches) openPopup(id); }).addTo(pins);
      m.getElement().style.setProperty("--accent", owner[id].color);
    });
    if (isDay()) list.slice(1).forEach((s, i) => {
      const mode = list[i].next?.mode, active = selected === i, pair = [place(list[i].place).at, place(s.place).at], weight = active ? 6 : 4;
      L.polyline(pair, { color: "#fff", weight: weight + 4, opacity: .85, interactive: false }).addTo(lines);
      // Like the plan, a line takes the city it leaves from. The selected one takes the fixed key color.
      L.polyline(pair, { color: active ? KEY : owner[list[i].place].color, weight, opacity: active ? 1 : .8, dashArray: { walk: "1 9", taxi: "12 9", bus: "12 9" }[mode], interactive: false }).addTo(lines);
    });
    // Things to do at an area stop get their own small numbered pins, white with the city color.
    if (isDay()) list.forEach((s, i) => (s.todo || []).forEach(([id], j) => {
      if (!place(id) || here.has(id)) return; // A store inside the stop's own building has no pin of its own.
      const m = pin(place(id).at, j + 1, "todo", place(id).name, 600)
        .on("click", () => { if (selected !== i) select(i, true); if (!phone.matches) openPopup(id); }).addTo(pins);
      m.getElement().style.setProperty("--accent", owner[s.place].color);
    }));
    const sel = list[selected], todoAt = (s) => (s?.todo || []).filter(([id]) => place(id)).map(([id]) => place(id).at);
    let pts = [...here.keys()].map((id) => place(id).at);
    if (sel) {
      pts = [place(sel.place).at, ...todoAt(sel)];
      if (isDay() && list[selected + 1]) pts.push(place(list[selected + 1].place).at); // Show where the day goes next.
    }
    if (move) frame(pts, !!sel && !refit);
  }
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
  // With "calm" on, the map stays still if everything is already in view at a useful zoom.
  function frame(pts, calm) {
    map.invalidateSize(false);
    const size = map.getSize(), b = L.latLngBounds(pts), small = phone.matches;
    map.options.zoomSnap = small ? .25 : 1; // Finer zoom steps fill the small map better.
    // On a phone, keep clear of the legend at the top and the stop card at the bottom.
    const side = small ? 34 : size.y < 400 ? 34 : 70, top = small ? 64 : side, low = small ? covered() + 26 : side + 40;
    if (calm) {
      const seen = pts.every((p) => { const q = map.latLngToContainerPoint(p); return q.x > 30 && q.y > (small ? 54 : 30) && q.x < size.x - 30 && q.y < size.y - (small ? covered() + 16 : 70); });
      const want = Math.min(16, map.getBoundsZoom(b, false, L.point(side * 2, top + low)));
      if (seen && Math.abs(want - map.getZoom()) <= 1) return;
    }
    map.fitBounds(b, { paddingTopLeft: [side, top], paddingBottomRight: [side, low], maxZoom: 16, animate: !!calm && !still.matches, duration: .45 });
  }

  // ---------- agenda ----------
  const img = (id) => shots(id).length ? `<img src="${esc(shots(id)[0].src)}" alt="" loading="lazy">` : "<span></span>";
  function figure(id) {
    const notes = [...new Set(shots(id).slice(0, 3).map((f) => f.note).filter(Boolean))];
    return shots(id).length ? `<figure>${collage(id)}${notes.length ? `<figcaption>${esc(notes.join(". "))}</figcaption>` : ""}</figure>` : "";
  }
  const ONMAP = '<button type="button" class="onmap" data-show="map">See on map</button>';
  const badge = (id, i) => `<span class="num">${i + 1}</span>`;
  const link = (href, text, cls = "") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next, p = place(s.place);
    // An area stop lists its things to do in the open, numbered like their pins on the map.
    const todo = !s.todo?.length ? "" : `<ol class="todo">${s.todo.map(([id, text, site], j) => {
      const body = `<span class="tn">${j + 1}</span><span><b>${esc(place(id)?.name || id)}</b><span>${esc(text)}</span>${site ? link(site, "Website") : ""}</span>`;
      // A place key gets a button that shows it on the map. A store name inside the stop's building has nothing to show, so it is plain text.
      return `<li>${place(id) ? `<button type="button" data-todo="${id}" data-stop="${i}">${body}</button>` : `<div class="ti">${body}</div>`}</li>`;
    }).join("")}</ol>`;
    const shops = !s.shops?.length ? "" : `<details class="alts shops"><summary>Shops (${s.shops.length})</summary><ul>${s.shops.map(([name, text]) => `<li><b>${esc(name)}</b><span>${esc(text)}</span></li>`).join("")}</ul></details>`;
    const more = !on ? "" : `<div class="more">${figure(s.place)}
      ${s.undecided ? `<p class="warn">${esc(s.undecided)}</p>` : ""}${s.detail ? `<p class="key">${esc(s.detail)}</p>` : ""}
      <p>${s.title.includes(p.name) ? "" : `<b>${esc(p.name)}.</b> `}${esc(p.story || p.about)}</p>
      <p class="small">${ONMAP}${link(spot(s.place), "Open in Google Maps")}${p.site ? link(p.site, "Website") : ""}</p>${shops}</div>`;
    const leg = !n ? "" : `<div class="leg ${n.mode}"><details><summary>${icon(n.mode)}<b>${MODES[n.mode]}, ${esc(n.min)}</b>${n.leave ? ` <span>leave ${esc(n.leave)}</span>` : ""}</summary><p>${n.to ? `To ${esc(n.to.name)}. ` : ""}${esc(n.how)}. ${esc(n.walk)}.</p></details>${link(route(s.place, n, all[i + 1]?.place), "Directions")}</div>`;
    return `<section class="stop ${on ? "on" : ""} ${n ? n.mode : "last"}" data-i="${i}" style="--accent:${owner[s.place].color}"><div class="row" role="button" tabindex="0" aria-expanded="${on}">
      ${badge(s.place, i)}<span><span class="time">${esc(s.time)}</span><span class="name">${esc(s.title)}</span>${s.undecided ? '<span class="tag">Undecided</span>' : ""}</span>${img(s.place)}</div>${todo}${more}${leg}</section>`;
  }

  const photo = (id) => shots(id)[0];
  const hero = (id) => photo(id) ? `<button type="button" class="hero" data-photo="${id}" data-n="0" aria-label="Enlarge photo of ${esc(place(id).name)}"><img src="${esc(photo(id).src.replace("/500px-", "/960px-"))}" onerror="this.onerror=null;this.src='${esc(photo(id).src)}'" alt=""></button>` : "";

  // ---------- cities and the calendar ----------
  const cityOf = (id) => cities.find((c) => c.id === id);
  const ends = (p) => (p.view?.travel ? p.view.travel.map(cityOf) : [p.city, p.city]);
  const cityText = (p) => { const [a, b] = ends(p); return a === b ? a.name : `${a.name} to ${b.name}`; };
  const colors = (p) => { const [a, b] = ends(p); return `--from:${a.color};--to:${b.color}`; };
  function calendar() {
    const cells = [];
    for (let d = new Date(2027, 3, 11); d <= new Date(2027, 4, 8); d.setDate(d.getDate() + 1)) {
      const label = d.toLocaleDateString("en-US", { month: "long", day: "numeric" }), n = d.getDate();
      const p = dayPages.find((q) => q.view?.title.endsWith(label));
      if (label === "April 15") cells.push(`<button type="button" class="fly" data-go-page="trip" aria-label="April 15, fly out"><b>15</b><span>Fly out</span></button>`);
      else if (!p) cells.push(`<span class="off">${n}</span>`);
      else {
        const [a, b] = ends(p);
        cells.push(`<button type="button" class="${a === b ? "" : "split"}" style="${colors(p)}" data-go-page="${p.key}" aria-pressed="${p === page}" aria-label="${esc(p.view.title)}, ${esc(cityText(p))}"><b>${n}</b><span>${esc(a.name)}</span>${a === b ? "" : `<span>${esc(b.name)}</span>`}</button>`);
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
    const thumb = (c, v) => { const f = photo(v.hero); return f ? `<img src="${esc(f.src)}" alt="" loading="lazy">` : "<span></span>"; };
    return `${hero("chureito")}<div class="sign"><h1>${esc(trip.title)}</h1><p>${esc(trip.dates)}. All times are local.</p><div class="band" style="${cities.map((c, i) => `--c${i}:${c.color}`).join(";")}"></div></div>
      ${calendar()}<p class="note">${esc(trip.trying)}</p>
      <div class="flights">${trip.flights.map((f) => `<button type="button" data-go-page="${f.go}">${flight(f)}</button>`).join("")}</div>
      <details class="box"><summary>To book <span id="left"></span></summary>${trip.book.map((b) => `<label class="tick"><input type="checkbox" data-tick="${b.id}" ${done[b.id] ? "checked" : ""}><span><span class="time">${esc(b.when)}</span><b>${esc(b.what)}</b><span>${esc(b.note)}</span></span></label>`).join("")}<p class="small">Ticks stay after a refresh, but only in this browser on this device.</p></details>
      <details class="box"><summary>Good to know</summary>${trip.know.map(([t, x]) => `<p><b>${esc(t)}.</b> ${esc(x)}</p>`).join("")}</details>
      ${cities.map((c) => `<section class="stay" style="--accent:${c.color}"><h2>${esc(c.name)} <span>${esc(c.dates)}, ${c.nights} nights</span></h2>
        ${c.days.map((v) => `<button type="button" class="day" data-go-page="${c.id}-${v.id}">${thumb(c, v)}<span><span class="time">${esc(v.tab)}${v.travel ? `, ${esc(v.travel.map((id) => cityOf(id).name).join(" to "))}` : ""}</span><span class="name">${esc(v.theme)}</span></span></button>`).join("")}</section>`).join("")}`;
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
    return !found.length ? "" : `<div class="chips nearby">${found.map(([a, p]) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}/${slug(a)}">${esc(a)} Alternatives</button>`).join("")}</div>`;
  }
  function viewHtml() {
    let k = 0;
    return `${hero(view.hero)}<div class="sign" style="${colors(page)}"><p class="city">${esc(cityText(page))}</p><h1>${esc(view.title)}</h1><p class="kind">${esc(view.theme)}</p></div>${view.flight === undefined ? "" : `<div class="flight">${flight(trip.flights[view.flight])}</div>`}${view.alert ? `<p class="note">${esc(view.alert)}</p>` : ""}` + (isDay()
      ? `<div class="list">${view.stops.map(stopHtml).join("")}</div>${nearbyHtml()}`
      : areaChips() + groups().map((g) => `<h3 class="when t-${esc(g.when || "all")}"><span>${esc(g.title)}</span><small>${g.items.length} ${g.items.length === 1 ? "place" : "places"}</small></h3><div class="list">` + g.items.map((it) => {
          const i = k++, p = place(it.place), on = i === selected, near = it.near || [];
          return `<section class="stop last ${on ? "on" : ""}" data-i="${i}" style="--accent:${owner[it.place].color}"><div class="row" role="button" tabindex="0" aria-expanded="${on}">${badge(it.place, i)}<span><span class="name">${esc(it.title || p.name)}</span>${near.length ? near.map((x) => `<span class="fit">${esc(x)}</span>`).join("") : `<span class="time">${esc(p.about)}</span>`}</span>${img(it.place)}</div>
            ${on ? `<div class="more">${figure(it.place)}<p>${esc(p.story || p.about)}${it.text ? " " + esc(it.text) : ""}</p><p class="small">${ONMAP}${link(spot(it.place), "Open in Google Maps")}</p></div>` : ""}</section>`;
        }).join("") + "</div>").join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
  }
  // The red marker glides from the old number to the new one.
  let thumbAt = null;
  function slideThumb() {
    const on = $("jump").children[selected];
    if (!on) { thumbAt = null; return; }
    const thumb = document.createElement("span"), to = on.offsetLeft;
    thumb.className = "thumb"; thumb.style.cssText = `left:${to}px;width:${on.offsetWidth}px`;
    $("jump").append(thumb);
    if (thumbAt !== null && !still.matches) thumb.animate([{ transform: `translateX(${thumbAt - to}px)` }, { transform: "none" }], { duration: MOVE, easing: SPRING });
    thumbAt = to;
  }
  new ResizeObserver(() => {
    const on = $("jump").children[selected], thumb = $("jump").querySelector(".thumb");
    if (selected !== null && on && thumb) { thumbAt = on.offsetLeft; thumb.style.left = `${thumbAt}px`; thumb.style.width = `${on.offsetWidth}px`; }
  }).observe($("jump"));
  function drawPanel() {
    $("content").innerHTML = view ? viewHtml() : homeHtml();
    countLeft();
    const list = items(), now = list[selected], at = dayPages.indexOf(page);
    $("jump").hidden = !view;
    $("jump").innerHTML = list.map((s, i) => `<button type="button" data-go="${i}" style="--accent:${owner[s.place].color}" aria-pressed="${i === selected}" aria-label="Go to ${i + 1}, ${esc(s.title || place(s.place).name)}">${i + 1}</button>`).join("");
    slideThumb();
    if (now) $("jump").scrollLeft = $("jump").children[selected].offsetLeft - $("jump").clientWidth / 2; // Not scrollIntoView: it stops the panel's own scroll.
    $("pick").textContent = view ? `${areaName() ? `${areaName()} ` : ""}${view.tab}, ${cityText(page)}` : "All days";
    const used = isDay() ? ["train", "walk", "bus", "taxi"].filter((m) => view.stops.some((s) => s.next?.mode === m)) : [];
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
    $("cmain").innerHTML = img(face) + (now ? text(`${selected + 1} of ${list.length}${now.time ? `, ${now.time}` : ""}`, now.title || place(now.place).name) : view ? text(view.title, view.theme) : text(trip.dates, trip.title));
    $("cleg").innerHTML = leg ? `${icon(leg.mode)}<b>${MODES[leg.mode]}, ${esc(leg.min)}</b>${link(route(now.place, leg, list[selected + 1]?.place), "Directions")}` : now ? `<span></span>${link(spot(now.place), "Open in Google Maps")}` : `<span>${esc($("where").textContent)} with the right arrow</span>`;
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
    drawPanel(); drawMap();
    const el = find();
    // Closing the stop above must not make the list jump, so hold this one in place and then glide.
    if (el && top !== undefined) $("panel").scrollTop += el.getBoundingClientRect().top - top;
    if (!fromMap) el?.querySelector(".row")?.focus({ preventScroll: true });
    if (selected === null || !el) return;
    if (!still.matches) el.querySelector(".more")?.animate([{ opacity: 0, transform: "translateY(-10px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING });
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
    selected = null; thumbAt = null;
    document.documentElement.style.setProperty("--accent", city?.color || "#0a62c4");
    document.title = view ? `${areaName() ? `${areaName()} ` : ""}${view.tab}, ${cityText(page)}` : trip.title;
    if (push && location.hash.slice(1) !== hash) history.pushState(null, "", `#${hash}`);
    closePicker();
    if (way) $("panel").scrollTop = 0; // A new area chip on the same list keeps the chips where they are.
    drawPanel(); drawMap();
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

  $("jump").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { jump(+b.dataset.go); $("jump").children[b.dataset.go].focus({ preventScroll: true }); } });
  $("prev").addEventListener("click", () => jump(selected - 1));
  $("next").addEventListener("click", () => {
    if (!view || selected === items().length - 1) go(nearestDay(1));
    else jump(selected === null ? 0 : selected + 1);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go-page]"); if (b) go(b.dataset.goPage); });
  $("content").addEventListener("click", (e) => {
    const t = e.target.closest("[data-todo]");
    if (t) { // Show that place on the map, with its stop selected.
      const id = t.dataset.todo, i = +t.dataset.stop;
      if (selected !== i) select(i, true);
      if (phone.matches) show("map");
      frame([place(id).at], true);
      if (!phone.matches) openPopup(id);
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
  $("cmain").addEventListener("click", (e) => { if (!e.target.closest("[data-photo]")) show("plan"); }); // A photo opens large instead.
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
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("#split, #viewer, input") || $("viewer").open) return;
    const b = { ArrowLeft: $("prev"), ArrowRight: $("next") }[e.key];
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-photo]");
    if (b) openPhotos(shots(b.dataset.photo).slice(0, 3), +b.dataset.n, place(b.dataset.photo).name, b);
  });
  arrange();
  go(location.hash.slice(1) || "trip", false);
})();
