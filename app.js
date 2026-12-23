(() => {
  const trip = window.TRIP, photos = window.TRIP_PHOTOS || {}, tools = window.TRIP_TOOLS;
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

  const MOON = "M20.500 14.500A8.500 8.500 0 0 1 9.500 3.500a8.500 8.500 0 1 0 11 11z", SUN = "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4.200 5.600l1.400-1.400 2.800 2.800L7 8.400zM15.600 17l1.400-1.400 2.800 2.800-1.400 1.400zM4.200 18.400L7 15.600 8.400 17l-2.800 2.800zM15.600 7l2.800-2.800 1.400 1.400L17 8.400z";
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  const app = $("app"), bar = $("split"), stacked = matchMedia("(max-width: 559px), (max-width: 820px) and (orientation: portrait)");
  // Phones show one thing at a time: the plan or the map, each full screen. Wider screens show both.
  const phone = matchMedia("(max-width: 559px)");
  let share; // Percent of the screen: list width side by side, map height when stacked.
  const key = () => (stacked.matches ? "trip-map-height" : "trip-plan-part"); // A new name whenever the first width changes, so older saved widths no longer count.
  function setShare(v) {
    share = Math.min(75, Math.max(stacked.matches ? 18 : 25, v));
    app.style.setProperty("--share", share + "%");
    bar.setAttribute("aria-valuenow", Math.round(share));
  }
  function loadShare() {
    bar.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical");
    setShare(+store.get(key()) || (stacked.matches ? 38 : 48));
  }
  loadShare();

  document.querySelectorAll("[data-icon]").forEach((e) => { e.innerHTML = window.TRIP_KINDS.svg(e.dataset.icon); });

  // ---------- switches in the tools menu and on the map, remembered in this browser ----------
  const isDark = () => document.documentElement.dataset.theme === "dark";
  let tint = () => {}, tidyMap = () => {}, sunOn = false, rides = true, walksOn = false;
  // Each switch: its box, the saved name, the saved words for off and on, and what it does.
  const SWITCHES = [
    ["theme", "trip-theme", ["light", "dark"], false, (on) => { document.documentElement.dataset.theme = on ? "dark" : "light"; tint(); }], // Light first, whatever the device uses.
    ["ridebtn", "trip-ride", ["off", "on"], true, (on) => { rides = on; }],
    ["walks", "trip-walks", ["off", "on"], false, (on) => { walksOn = on; tidyMap(); }],
    ["sunbtn", "trip-sun", ["off", "on"], false, (on, tap) => { sunOn = on; if (tap && isDay()) { const y = panel.scrollTop; drawPanel(); panel.scrollTop = y; } }]
  ];
  SWITCHES.forEach(([id, name, words, first, use]) => {
    const set = (on, tap) => { $(id).setAttribute("aria-pressed", on); if (id !== "sunbtn" && $(id).querySelector("span")) $(id).querySelector("span").textContent = on ? "On" : "Off"; use(on, tap); };
    const saved = words.indexOf(store.get(name));
    set(saved < 0 ? first : saved === 1);
    $(id).addEventListener("click", () => { const on = $(id).getAttribute("aria-pressed") !== "true"; store.set(name, words[+on]); set(on, true); });
  });
  // With animation off, or when the device asks for less motion, the map cuts straight to each stop.
  const quiet = () => still.matches || !rides;

  // Airport codes stay short on the page. Hover, focus or tap shows the full name.
  const CODES = { IAD: "Washington Dulles International Airport", HND: "Tokyo Haneda Airport" };
  const coded = (text) => esc(text).replace(/\b(IAD|HND)\b/g, (c) => `<span class="code" tabindex="0" data-tip="${CODES[c]}">${c}</span>`);
  const tip = document.body.appendChild(Object.assign(document.createElement("div"), { id: "tip", role: "tooltip", hidden: true }));
  const showTip = (e) => {
    const c = e.target.closest?.("[data-tip]"); tip.hidden = !c; if (!c) return;
    tip.textContent = c.dataset.tip; const r = c.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; tip.style.top = `${r.bottom + 7}px`;
  };
  ["pointerover", "focusin", "click"].forEach((k) => document.addEventListener(k, showTip));
  document.addEventListener("scroll", () => { tip.hidden = true; }, true);

  // One menu for every small tool. A new tool is one more box in index.html.
  const closeTools = () => { $("toolbox").hidden = true; $("tools").setAttribute("aria-expanded", false); };
  $("tools").addEventListener("click", () => { const open = $("toolbox").hidden; $("toolbox").hidden = !open; $("tools").setAttribute("aria-expanded", open); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#toolbox, #tools")) closeTools(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("toolbox").hidden) { closeTools(); $("tools").focus(); } });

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
    transit = window.TRIP_TRANSIT?.(map, gl, 62); // The same number as ?v= in index.html.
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
      // The dark map keeps its colors, only deeper, with light labels.
      const first = {}, put = (l, k, v) => { (first[l.id] ??= {})[k] ??= [gl.getPaintProperty(l.id, k)]; gl.setPaintProperty(l.id, k, isDark() ? v : first[l.id][k][0]); };
      tint = () => gl.getStyle().layers.forEach((l) => {
        const id = l.id;
        if (l.type === "background") put(l, "background-color", "#1d2433");
        else if (l.type === "fill" && gl.getPaintProperty(id, "fill-pattern")) gl.setLayoutProperty(id, "visibility", isDark() ? "none" : "visible");
        else if (l.type === "fill") put(l, "fill-color", /water/.test(id) ? "#17405c" : /park|wood|grass|cemetery|pitch/.test(id) ? "#1f4234" : /building/.test(id) ? "#2b3448" : "#222b3d");
        else if (l.type === "fill-extrusion") put(l, "fill-extrusion-color", "#2b3448");
        else if (id.startsWith("tr-") && l.type === "line" && id.endsWith("case")) put(l, "line-color", "#1d2433");
        else if (l.type === "line" && !id.startsWith("tr-")) put(l, "line-color", /water/.test(id) ? "#17405c" : /rail|transit/.test(id) ? "#56607a" : /casing/.test(id) ? "#1d2433" : /motorway|trunk|primary|secondary/.test(id) ? "#59607a" : "#3b455c");
        else if (l.type === "symbol") { put(l, "text-color", "#eef1f8"); put(l, "text-halo-color", "#1d2433"); }
      });
      window.TRIP_TINT = () => tint(); tint();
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
  showCredits(false); // Folded at first.
  info.addEventListener("click", () => showCredits(credits.hidden));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#info, .leaflet-control-attribution")) showCredits(false); });
  const lines = L.layerGroup().addTo(map), pins = L.layerGroup().addTo(map);
  // The middle mouse button drags the map too.
  let grab = null;
  $("map").addEventListener("mousedown", (e) => { if (e.button === 1) { e.preventDefault(); grab = [e.clientX, e.clientY]; $("map").classList.add("grab"); } });
  addEventListener("mousemove", (e) => { if (grab) { map.panBy([grab[0] - e.clientX, grab[1] - e.clientY], { animate: false }); grab = [e.clientX, e.clientY]; } });
  addEventListener("mouseup", () => { grab = null; $("map").classList.remove("grab"); });
  const place = (id) => places[id];
  const WALKS = window.TRIP_WALKS || {}; // "stop>place": [meters, minutes] on foot.
  // How far a place is on foot from the hub of the day: the station now, the hotel later.
  const fromHub = (id, v = view, base) => { const w = v?.hub?.walk[id] || (base && WALKS[`${base}>${id}`]); return w ? { min: w[1], far: w[0] < 1000 ? `${Math.round(w[0] / 10) * 10} m` : `${(w[0] / 1000).toFixed(1)} km` } : null; };
  // Photos of a place, a stop or both. "haneda:1" is one photo of a set.
  const pick = (refs) => refs.flatMap((ref) => { const [id, n] = ref.split(":"), set = photos[id] || []; return n ? set.slice(+n, +n + 1) : set.slice(0, 1); });
  const shots = (id) => (place(id).photos ? pick(place(id).photos) : (photos[place(id).photo || id] || []).slice(0, 3));
  // The flight crosses the Pacific, so its American end is drawn to the right of Japan.
  const spotAt = (id) => { const [a, b] = place(id).at; return [a, b < 0 ? b + 360 : b]; };
  const letter = (i) => String.fromCharCode(65 + i);
  // Letters for the things to do that have a pin, in order.
  const lettered = (s) => { let n = 0; return (s.todo || []).map(([id, text, site, more]) => ({ id: place(id) ? id : null, name: place(id)?.name || id, text, site, more, mark: place(id) ? letter(n++) : "" })); };
  // A big stop has places of its own: its steps that name a place, then the ones to add if there is time.
  const parts = (s) => [...(s?.steps || []).filter((x) => x[4]).map((x) => ({ id: x[4], text: x[3] })), ...(s?.extra || []).map(([id, , text]) => ({ id, text, more: true })), ...(view?.hub || !s?.todo?.every(([id]) => place(id)) ? [] : s.todo.map(([id, text, , more]) => ({ id, text, more })))];
  const isDay = () => !!view?.stops;
  const slug = (a) => a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const areaOf = (it) => place(it.place).area;
  const areaName = () => view?.areas?.find((a) => slug(a) === area);
  const hasArea = (p, a) => p.view.groups.some((g) => g.items.some((it) => areaOf(it) === a));
  // The area filter keeps only that area's items, still grouped by time of day. Numbers, pins and the map all follow it.
  const byRank = (list) => [...list].sort((a, b) => !!b.top - !!a.top), STAR = '<span class="star" role="img" aria-label="Must do" title="Must do"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.270 18.180 21l-1.640-7.030L22 9.240l-7.190-.61L12 2 9.190 8.630 2 9.240l5.460 4.730L5.820 21z"/></svg></span>', TOP = STAR;
  const groups = () => view.groups.map((g) => ({ ...g, items: byRank(g.items.filter((it) => !area || slug(areaOf(it)) === area)) })).filter((g) => g.items.length);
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
  const maps = (id) => `<a class="gm" href="${esc(spot(id))}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(place(id).name)} in Google Maps">${window.TRIP_KINDS.svg("place")}</a>`;
  // Maps and directions are icons only; the name shows on hover and to screen readers.
  const dirs = (href, name) => `<a class="gm" href="${esc(href)}" target="_blank" rel="noopener" title="Directions" aria-label="Directions${name ? ` to ${esc(name)}` : ""}">${window.TRIP_KINDS.svg("directions")}</a>`;
  // One photo at a time: swipe, or use the arrows.
  function strip(id) {
    const list = shots(id), n = list.length ? keep(list, place(id).name) : 0;
    return !list.length ? "" : `<div class="strip"><div class="reel">${list.map((f, i) => `<button type="button" data-set="${n}" data-n="${i}" aria-label="Enlarge photo ${i + 1} of ${list.length}, ${esc(place(id).name)}">${pic(f)}</button>`).join("")}</div>${list.length < 2 ? "" : `<button type="button" class="turn" data-turn="-1" aria-label="Previous photo" disabled>&#8249;</button><button type="button" class="turn" data-turn="1" aria-label="Next photo">&#8250;</button><span class="at">1 / ${list.length}</span>`}</div>`;
  }
  // what: the line on what we do there.
  const popup = (id, what) => `${strip(id)}<div class="ptitle"><b>${esc(place(id).name)}</b>${maps(id)}</div>${what ? `<p>${esc(what)}</p>` : ""}${fromHub(id) ? `<p class="hubfar">${walkLine(id)} ${dirs(hubRoute(id), place(id).name)}</p>` : ""}${what === place(id).about ? "" : `<p class="long">${esc(place(id).about)}</p>`}${site(place(id).site, place(id).name)}`;
  const walkLine = (id, base) => { const f = fromHub(id, view, base); return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.walk}"/></svg><span><b>${f.min} min</b> from ${esc(view.hub ? view.hub.name : place(base).name)}, ${f.far}</span>`; };
  const hubRoute = (id) => "https://www.google.com/maps/dir/?api=1&" + new URLSearchParams({ origin: view.hub.at.join(","), destination: place(id).at.join(","), travelmode: "walking" });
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
  const around = (list) => list.flatMap((s) => [spotAt(s.place), ...lettered(s).filter((t) => t.id).map((t) => spotAt(t.id)), ...parts(s).map((t) => spotAt(t.id)), ...(s.todo && view?.hub ? [view.hub.at] : [])]);
  const doing = (s) => (s.title && !s.title.includes(place(s.place).name) ? s.title : s.detail ? sentences(s.detail)[0] : place(s.place).about);

  // An area to wander has no spot of its own: close in, its places stand for it.
  const areaStop = (s) => !!view.hub && !!s.todo?.length && s.todo.every(([id]) => place(id));
  const routes = window.TRIP_ROUTES || {}, optLines = L.layerGroup(), areaLine = L.layerGroup(), sideLine = L.layerGroup(), pickLine = L.layerGroup().addTo(map);
  let stopPins = [], legs = [];
  // The way from stop i to the next one: train lines in their own color along the track, walks along the streets.
  function legOf(i) {
    const s = items()[i], to = items()[i + 1], mode = s.next?.mode;
    if (!to || !mode || areaStop(to)) return null;
    const a = spotAt(s.place), b = spotAt(to.place), known = routes[`${s.place}>${to.place}`], color = owner[s.place].color;
    if (mode === "plane") return { mode, segs: [{ kind: "plane", color, pts: arc(a, b) }] };
    if (!known) return { mode, segs: [{ kind: mode, color, pts: [a, b] }] };
    const segs = known.map((k) => ({ kind: k.color ? "train" : mode, name: k.line, color: k.color || color, pts: k.pts }));
    const first = segs[0].pts[0], last = segs.at(-1).pts.at(-1);
    // A train ride always reaches both pins: the last bit on foot is drawn too.
    const foot = (p, q) => ({ kind: "walk", color, pts: [p, q], tiny: map.distance(p, q) < 260 });
    if (mode === "train" && map.distance(a, first) > 25) segs.unshift(foot(a, first));
    if (mode === "train" && map.distance(b, last) > 25) segs.push(foot(last, b));
    return { mode, segs };
  }
  const DASH = { walk: "1 10", taxi: "12 9", bus: "12 9" };
  // A route is a wide soft band of its color, a white edge and the line. Trains have white dashes. Nothing moves by itself.
  function trace(pts, color, kind, layer, weight = 6) {
    const line = (o) => L.polyline(pts, { interactive: false, ...o }).addTo(layer), foot = kind === "walk";
    if (!foot) line({ color, weight: weight + 14, opacity: .28 });
    line({ color: "#fff", weight: weight + 4, opacity: foot ? .8 : 1 });
    line({ color, weight, opacity: 1, dashArray: DASH[kind] });
    if (kind === "train") line({ color: "#fff", weight: 2.2, opacity: .75, dashArray: "8 26" });
  }
  // A point part of the way along a line, by distance.
  function along(pts, t) {
    const d = pts.map((p, i) => (i ? map.distance(p, pts[i - 1]) : 0)), sum = d.reduce((x, y) => x + y, 0);
    let left = sum * Math.max(0, Math.min(1, t));
    for (let i = 1; i < pts.length; i++) { if (left <= d[i] && d[i]) { const f = left / d[i]; return [0, 1].map((k) => pts[i - 1][k] + (pts[i][k] - pts[i - 1][k]) * f); } left -= d[i]; }
    return pts.at(-1);
  }
  const walkTag = (at, text, cls, layer) => L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="wt ${cls}">${esc(text)}</div>` }), interactive: false, keyboard: false, zIndexOffset: 300 }).addTo(layer);

  function drawMap(move = true) {
    stopCam(); map.closePopup(); [pins, lines, optLines, areaLine, sideLine, pickLine].forEach((l) => l.clearLayers()); stopPins = []; legs = []; rider = null;
    const least = view?.focus === false ? 0 : 5;
    if (map.getZoom() < least) map.setView(city?.at || firstPlace, least, { animate: false }); // Leaflet would glide there and undo the framing below.
    map.setMinZoom(least);
    if (!view) { zoomButtons(); return drawTripMap(move); }
    const list = items(), here = new Map();
    // Stops at the same spot share one pin, such as "2, 7".
    list.forEach((s, i) => here.set(s.place, [...(here.get(s.place) || []), i]));
    here.forEach((idx, id) => {
      const m = pin(spotAt(id), idx.map((i) => i + 1).join(", "), `spot ${isDay() && idx.every((i) => areaStop(list[i])) ? "area" : ""}`, place(id).name, 0).addTo(pins);
      const own = { m, idx, at: spotAt(id), group: null };
      m.on("click", () => {
        if (own.group?.length > 1) { at = ""; zoomButtons(); return frame(own.group.map((p) => p.at)); }
        const i = idx[(idx.indexOf(selected) + 1) % idx.length]; select(i, true); if (!isDay() || !areaStop(list[i])) openPopup(id, isDay() ? doing(list[i]) : list[i].near?.[0]);
      });
      m.getElement().style.setProperty("--accent", owner[id].color); stopPins.push(own);
    });
    if (isDay()) {
      legs = list.map((s, i) => legOf(i));
      legs.forEach((l, i) => {
        l?.segs.forEach((s) => trace(s.pts, s.color, s.kind, lines));
        if (l?.mode === "walk") walkTag(along(l.segs[0].pts, .5), list[i].next.min, "", lines);
        // The way to an area to wander: one dotted line, until its places open up close in.
        const to = list[i + 1]; if (!l && to && list[i].next && areaStop(to)) trace([spotAt(list[i].place), spotAt(to.place)], owner[to.place].color, "walk", areaLine);
      });
      // Things to do at an area stop: a straight dotted line from the hub, with the name and the minutes in one label.
      if (view.hub) list.forEach((s) => lettered(s).forEach((t) => {
        if (!t.id || here.has(t.id)) return; // A store inside the stop's own building has no pin of its own.
        const f = fromHub(t.id), m = pin(spotAt(t.id), `<i></i><span><b>${esc(t.name)}</b>${f ? `<em>${f.min} min</em>` : ""}</span>`, "todo", t.name, 600).on("click", () => { openPopup(t.id, t.text); mark(t.id, true); }).addTo(pins);
        m.getElement().style.setProperty("--accent", owner[s.place].color); m.getElement().dataset.place = t.id;
        if (f) trace([view.hub.at, spotAt(t.id)], owner[s.place].color, "walk", optLines, 4);
      }));
      list.forEach((s, i) => parts(s).forEach((t) => {
        const m = pin(spotAt(t.id), `<i></i><span><b>${esc(place(t.id).name)}</b></span>`, `todo ${t.more ? "more" : ""}`, place(t.id).name, 600).on("click", () => { openPopup(t.id, t.text); mark(t.id, true); }).addTo(pins), el = m.getElement();
        el.style.setProperty("--accent", owner[s.place].color); el.dataset.place = t.id; el.firstChild.dataset.of = i;
      }));
      // The path inside a big stop, from step to step.
      list.forEach((s) => { const ids = (s.steps || []).map((x) => x[4]).filter(Boolean); ids.slice(1).forEach((id, k) => routes[`${ids[k]}>${id}`]?.forEach((x) => trace(x.pts, owner[s.place].color, "walk", sideLine, 6))); });
    }
    paintPins();
    if (move) { if (isDay()) camNow(); else { const sel = list[selected]; at = "part"; frame(sel ? around([sel]) : [...here.keys()].map(spotAt), !!sel); } }
    respread(); zoomButtons();
  }
  function paintPins() {
    stopPins.forEach((p) => { const on = (p.group || [p]).some((q) => q.idx.includes(selected)); p.m.getElement().firstChild.classList.toggle("on", on); p.m.setZIndexOffset(on ? 1000 : 0); });
  }
  // Only the places of one stop are named on the map, never those of the stop before.
  const ownPins = (i) => document.querySelectorAll("#map .pin.todo[data-of]").forEach((e) => e.classList.toggle("gone", +e.dataset.of !== i));
  // Options show only at their own stop, close in. Far out, pins that would cover each other become one, such as "2, 3".
  function tidy() {
    const area = isDay() ? items().findIndex(areaStop) : -1, big = isDay() && parts(items()[selected]).length > 0, i = big ? selected : area, open = i > -1 && at !== "whole" && at !== "way" && map.getZoom() >= 14.4 && (selected === i || (selected === null && at === "part"));
    ownPins(open ? i : -1);
    $("map").classList.toggle("opts", open); $("map").classList.toggle("far", map.getZoom() < 14);
    // The lines to each option are off at first; the button on the map switches them on.
    if (open && big) sideLine.addTo(map); else sideLine.remove();
    $("walks").hidden = !open || big; if (open && !big && walksOn) optLines.addTo(map); else optLines.remove();
    if (open) areaLine.remove(); else areaLine.addTo(map);
    const groups = [];
    stopPins.forEach((p) => {
      p.group = null; p.spot = map.latLngToContainerPoint(p.at);
      if (open && isDay() && p.idx.every((k) => areaStop(items()[k]))) return;
      const g = groups.find((x) => x[0].spot.distanceTo(p.spot) < 27); if (g) g.push(p); else groups.push([p]);
    });
    groups.forEach((g) => g.forEach((p, k) => {
      const nums = [...new Set(g.flatMap((q) => q.idx))].sort((x, y) => x - y).map((n) => n + 1), run = nums.length > 2 && nums.at(-1) - nums[0] === nums.length - 1;
      const el = p.m.getElement().firstChild; p.group = g; el.classList.toggle("gone", k > 0);
      if (!k) el.textContent = run ? `${nums[0]}-${nums.at(-1)}` : nums.join(", ");
    }));
    paintPins();
  }
  // Name pins that would cover each other hang below their spot instead. Far out, only dots are left.
  function spread() {
    tidy();
    if (!$("map").classList.contains("opts")) return;
    const SIDES = ["", "low", "east", "west"], els = [...document.querySelectorAll("#map .pin.todo:not(.gone)")];
    const put = (e, c) => { e.classList.remove("low", "east", "west"); if (c) e.classList.add(c); };
    const over = (p, q) => Math.max(0, Math.min(p.right, q.right) - Math.max(p.left, q.left) + 4) * Math.max(0, Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) + 4);
    // Every label may sit above, below, right or left of its dot. Take the sides with the least overlap.
    const frame = $("map").getBoundingClientRect(), fixed = [...document.querySelectorAll("#map .pin.spot:not(.gone):not(.area), #walks, #zoomto, #legend, .leaflet-control-zoom")].map((e) => e.getBoundingClientRect());
    const dots = els.map((e) => e.querySelector("i").getBoundingClientRect());
    const boxes = els.map((e, n) => SIDES.map((c, k) => {
      put(e, c); const r = e.querySelector("span").getBoundingClientRect(), out = Math.max(0, frame.left - r.left) + Math.max(0, r.right - frame.right);
      return { r, cost: k * 30 + out * 40 + fixed.concat(dots.filter((_, m) => m !== n)).reduce((t, b) => t + over(r, b), 0) };
    }));
    let best = null;
    const walk = (n, sides, cost) => {
      if (best && cost >= best.cost) return;
      if (n === els.length) { best = { sides, cost }; return; }
      SIDES.forEach((_, k) => walk(n + 1, [...sides, k], cost + boxes[n][k].cost + sides.reduce((t, s, m) => t + over(boxes[n][k].r, boxes[m][s].r), 0)));
    };
    walk(0, [], 0);
    els.forEach((e, n) => put(e, SIDES[best.sides[n]]));
  }
  let settle = 0;
  const respread = tidyMap = () => { spread(); clearTimeout(settle); settle = setTimeout(spread, 500); }; // Once more when a move or a fold has settled.
  // While the plan scrolls the map moves on every frame, so tidying up waits for a pause.
  let calmAt = 0;
  map.on("zoomend moveend resize", () => { if (!riding) return respread(); clearTimeout(calmAt); calmAt = setTimeout(() => { riding = false; respread(); }, 140); });
  // The chosen thing to do is marked on both sides. From the map, the plan moves to it.
  function mark(id, move) {
    pickLine.clearLayers();
    if (id && fromHub(id)) trace([view.hub.at, spotAt(id)], KEY, "walk", pickLine, 6);
    document.querySelectorAll("#map [data-place]").forEach((e) => e.querySelector(".pin").classList.toggle("pick", e.dataset.place === id));
    const tile = id && $("content").querySelector(`[data-tile="${id}"]`), shut = tile?.closest(".body[hidden]"); if (shut) setOpen(shut.id, true);
    document.querySelectorAll("#content [data-tile]").forEach((e) => { const on = e.dataset.tile === id; e.classList.toggle("pick", on); if (on && move && !phone.matches) e.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" }); });
  }
  map.on("popupclose", () => mark(null));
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
  let at = "whole", riding = false, rider = null, ride = 0;
  const shortName = (s) => s.short || s.title || place(s.place).name;
  const under = () => { const l = $("legend"); $("zoomto").style.top = l.hidden ? "" : `${l.offsetTop + l.offsetHeight + 8}px`; };
  function zoomButtons() {
    under();
    $("zoomto").hidden = !isDay() || view.focus === false;
    if ($("zoomto").hidden) return;
    const part = items()[selected] || focusOf(view), areas = Array.isArray(part) ? [...new Set(part.map((s) => place(s.place).area))] : [];
    const name = areas.length === 1 ? areas[0] || shortName(part[0]) : areas.length ? owner[view.hero].name : part ? shortName(part) : "";
    $("part").hidden = !part; $("part").textContent = name;
    $("whole").setAttribute("aria-pressed", at === "whole"); $("part").setAttribute("aria-pressed", at === "part");
  }
  // The camera is one path through the day: position 0 is the first stop, 1 the second, and between them it rides along.
  const soft = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
  const pads = () => { const y = map.getSize().y, small = phone.matches; return { side: small ? 48 : 70, top: small ? 104 : y < 400 ? 60 : 104, low: small ? covered() + 24 : y < 400 ? 70 : 100 }; };
  function fit(pts, most = 16) {
    const p = pads(), b = L.latLngBounds(pts), snap = map.options.zoomSnap; map.options.zoomSnap = 0;
    const zoom = Math.min(most, map.getBoundsZoom(b, false, L.point(p.side * 2, p.top + p.low))); map.options.zoomSnap = snap;
    return { c: map.project(b.getCenter(), 0), z: Math.max(map.getMinZoom(), zoom) };
  }
  const point = (p) => map.project(L.latLng(p), 0);
  // From one view to another so that the target stays put on screen while zooming.
  function blend(a, b, t) {
    const z = a.z + (b.z - a.z) * t, k = Math.abs(a.z - b.z) < .05 ? 1 - t : (2 ** -z - 2 ** -b.z) / (2 ** -a.z - 2 ** -b.z);
    return { z, c: b.c.add(a.c.subtract(b.c).multiplyBy(k)) };
  }
  const wide = () => fit(legs.some((l) => l) ? [...items().map((s) => spotAt(s.place)), ...legs.flatMap((l) => (l ? l.segs.flatMap((s) => s.pts) : []))] : items().map((s) => spotAt(s.place)));
  function viewAt(i) {
    const s = items()[i];
    if (areaStop(s)) return fit([view.hub.at, ...lettered(s).map((t) => spotAt(t.id))]);
    if (parts(s).length) return fit([spotAt(s.place), ...parts(s).map((t) => spotAt(t.id))], 17);
    // Stops a few minutes apart need a closer look than stops across town.
    const near = Math.min(...[i - 1, i + 1].map((k) => (items()[k] ? map.distance(spotAt(s.place), spotAt(items()[k].place)) || 1e6 : 1e6)));
    return fit([spotAt(s.place)], view.focus === false ? 4 : near < 400 ? 17 : near < 1000 ? 16 : 15);
  }
  const STAY = .35, GO = .95; // The first third of a stop holds still, then the way to the next one starts.
  function camera(v) {
    const n = items().length - 1, i = Math.max(0, Math.min(n, Math.floor(v + 1e-6))), a = viewAt(i), t = i < n ? (v - i - STAY) / (GO - STAY) : 0, leg = legs[i];
    if (t <= 0 || i === n) return a;
    const b = viewAt(i + 1);
    if (t >= 1) return b;
    if (!leg) return blend(a, b, soft(t));
    const pts = leg.segs.flatMap((s) => s.pts), go = Math.max(0, Math.min(1, (t - .12) / .76)), here = along(pts, go), c = point(here), mid = Math.min(a.z, b.z, Math.max(view.focus === false ? 2 : 9, fit(pts).z + 1.4));
    const z = t < .5 ? a.z + (mid - a.z) * soft(t / .25) : b.z + (mid - b.z) * soft((1 - t) / .25);
    const lead = a.c.subtract(point(pts[0])).multiplyBy(1 - soft(t / .15)), tail = b.c.subtract(point(pts.at(-1))).multiplyBy(soft((t - .85) / .15));
    return { z, c: c.add(lead).add(tail), here, seg: segAt(leg, go) };
  }
  // Which part of a trip the traveler is on. A few steps on foot do not swap the train for a walker.
  function segAt(leg, go) {
    let run = 0; const lens = leg.segs.map((s) => s.pts.slice(1).reduce((x, p, k) => x + map.distance(p, s.pts[k]), 0)), all = lens.reduce((x, y) => x + y, 0), seg = leg.segs[Math.max(0, lens.findIndex((x) => (run += x) >= go * all - 1))];
    return seg.tiny ? leg.segs.find((s) => !s.tiny) || seg : seg;
  }
  function setCam(v) {
    const p = pads(), zoom = Math.max(map.getMinZoom(), v.z), c = map.unproject(v.c.multiplyBy(2 ** zoom).add([0, (p.low - p.top) / 2]), zoom);
    map.options.zoomSnap = 0; map.setView(c, zoom, { animate: false }); map.options.zoomSnap = .25;
    if (!v.here) { rider?.remove(); rider = null; return; }
    const kind = v.seg.kind in ICONS ? v.seg.kind : "walk";
    if (!rider) rider = L.marker(v.here, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: '<div class="rider"></div>' }), interactive: false, keyboard: false, zIndexOffset: 2000 }).addTo(map);
    rider.setLatLng(v.here); const el = rider.getElement().firstChild;
    if (el.dataset.kind !== kind + v.seg.color) { el.dataset.kind = kind + v.seg.color; el.style.background = v.seg.color; el.innerHTML = icon(kind); }
  }
  const stopCam = () => { cancelAnimationFrame(ride); ride = 0; $("map").classList.remove("moving"); rider?.remove(); rider = null; };
  const mapSeen = () => !phone.matches || app.dataset.show === "map";
  // Where the map belongs right now: the whole day at the top of the plan, else the stop being read.
  function camNow() {
    if (!isDay() || !legs.length) return;
    map.invalidateSize(false); stopCam();
    at = selected === null ? "whole" : "part"; setCam(selected === null ? wide() : viewAt(selected)); respread(); zoomButtons();
  }
  function glide(to, ms, path) {
    if (quiet()) return;
    const t0 = performance.now(); $("map").classList.add("moving"); // Names of places wait until the map stands still.
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); riding = true; setCam(t < 1 ? path(soft(t)) : to); if (t < 1) ride = requestAnimationFrame(step); else { ride = 0; riding = false; $("map").classList.remove("moving"); respread(); } };
    ride = requestAnimationFrame(step);
  }
  // Every jump on the map is instant: arrows, numbered pins, the plan and the two zoom buttons.
  function see(view, name) { map.closePopup(); stopCam(); map.invalidateSize(false); at = name; setCam(view); respread(); zoomButtons(); }
  const travel = (i) => { if (mapSeen()) see(viewAt(i), "part"); };
  // A click on a way between two stops shows all of it. The traveler goes along it once; that is the only animation of the map.
  function playLeg(i) {
    const leg = legs[i], pts = leg ? leg.segs.flatMap((s) => s.pts) : [spotAt(items()[i].place), spotAt(items()[i + 1].place)], all = fit(pts, 17);
    see(all, "way");
    if (leg) glide(all, leg.mode === "walk" ? 1300 : 1700, (t) => ({ ...all, here: along(pts, t), seg: segAt(leg, t) }));
  }
  const zoomTo = (which) => see(which === "whole" ? wide() : items()[selected] ? viewAt(selected) : items().some(areaStop) ? viewAt(items().findIndex(areaStop)) : fit(around(focusOf(view))), which);
  // A hand on the map takes over until the plan moves again.
  ["pointerdown", "wheel"].forEach((k) => $("map").addEventListener(k, () => { if (ride) stopCam(); riding = false; }, { passive: true }));
  map.on("dragstart", () => { at = ""; zoomButtons(); });
  $("whole").addEventListener("click", () => zoomTo("whole")); $("part").addEventListener("click", () => zoomTo("part"));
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
    const side = small || size.y < 400 ? (view?.hub && at === "part" ? 58 : 34) : view?.hub && at === "part" ? 76 : 60, top = small ? 100 : size.y < 400 ? 60 : 104, low = small ? covered() + 26 : side + 40;
    if (calm) {
      const seen = pts.every((p) => { const q = map.latLngToContainerPoint(p); return q.x > 30 && q.y > (small ? 54 : 30) && q.x < size.x - 30 && q.y < size.y - (small ? covered() + 16 : 70); });
      const want = Math.min(16, map.getBoundsZoom(b, false, L.point(side * 2, top + low)));
      if (seen && Math.abs(want - map.getZoom()) <= 1) return;
    }
    map[slow && !still.matches ? "flyToBounds" : "fitBounds"](b, { paddingTopLeft: [side, top], paddingBottomRight: [side, low], maxZoom: 16, ...(slow && !still.matches ? { animate: true, duration: slow } : { animate: !!calm && !still.matches, duration: .3 }) });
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
  // "More" is only for a stop with a "more" text of its own. Everything else is short enough to show.
  const more = (html) => (html ? `<details class="fold"><summary>More</summary>${html}</details>` : "");
  const GLOBE = window.TRIP_ICONS.language;
  const site = (href, name) => (href ? `<a class="site" href="${esc(href)}" target="_blank" rel="noopener" aria-label="Website of ${esc(name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLOBE}"/></svg>Website</a>` : "");
  const web = (href, name) => (href ? `<a class="gm web" href="${esc(href)}" target="_blank" rel="noopener" title="Website" aria-label="Website of ${esc(name)}"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${GLOBE}"/></svg></a>` : "");
  // Around when and where to eat. A line of its own, because no table is booked and any place on the way works.
  const eatHtml = (s) => (s.eat || []).map(([when, meal, text]) => `<p class="eat">${KINDS.svg("ramen_dining")}<span class="time">${glue(when)}</span><b>${esc(meal)}</b><span class="where">${esc(text)}</span></p>`).join("");
  // Stops that are only about getting around need no story of their place.
  const CHORE = /^(arrive|back|bullet|catch|check|drop|leave|pack|pick|rest|slow)/i;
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
  // Which line, where to get on, where to change.
  const rideHtml = (n) => `<ol class="ride">${n.start ? `<li class="foot"><b>Leave ${esc(n.leaves || "hotel")}</b><span>Walk to ${esc(n.ride[0][2])} Station<em>${esc(n.start)}</em></span></li>` : ""}${n.ride.map(([line, color, from, to, min], k) => `<li style="--line:${color}"><b>${k ? "Transfer" : "Get on"} at ${esc(from)}</b>${k ? `<span>${esc(n.change)} to transfer</span>` : ""}<span><i>${esc(line)}</i>toward ${esc(to)}<em>${esc(min)}</em></span></li>`).join("")}${n.foot ? `<li class="foot"><b>Get off at ${esc(n.off)}</b><span>Walk to ${esc(n.goal || "the hotel")}<em>${esc(n.foot)}</em></span></li><li class="off"><b>${esc(n.goal || "Hotel")}</b><span>${esc(n.arrive)}</span></li>` : `<li class="off"><b>Get off at ${esc(n.off)}</b>${n.arrive ? `<span>${esc(n.arrive)}</span>` : ""}</li>`}</ol>`;
  const KINDS = window.TRIP_KINDS, kindChip = (id) => { const k = KINDS.place(id); return `<small class="kind">${k.icon}${k.word}</small>`; };
  // A stop reads "activity | location". The location is left out when the activity already names it.
  const whereOf = (s) => s.where ?? ((a) => (a && !/ and /.test(a) && !s.title.includes(a) ? a : ""))(place(s.place).area);
  const TRAVEL = { walk: "directions_walk", train: "train", bus: "directions_bus", taxi: "local_taxi", plane: "flight" };
  // Every line shows when and for how long, events and travel alike. The last stop of a day has no end: "7:30 PM -".
  const whenOf = (s, next) => { const t = tools.range(s, next); return !next && !s.once && tools.minutes(s.time) !== null && tools.end(s, next) === null ? `${t} -` : t; };
  const lasts = (s, next) => { const a = tools.minutes(s.time), b = tools.end(s, next); return a === null || b === null ? "" : tools.span(b - a); };
  // A trip starts when the stop before it ends. A flight crosses time zones, so it only shows when it leaves.
  const goes = (s, next) => { const n = s.next, a = s.departs ? tools.minutes(s.time) : tools.end(s, next), d = tools.travel(n.min); return a === null || d === null ? "" : n.mode === "plane" ? tools.clock(a) : tools.range({ time: tools.clock(a), end: tools.clock(a + d) }); };
  const timeHtml = (when, long) => `<span class="time">${when ? `<span>${glue(when)}</span>` : ""}${long ? `<small>${esc(long)}</small>` : ""}</span>`;
  const glue = (t) => esc(t).replace(/ (AM|PM)/g, "&nbsp;$1").replace(/ -/g, "&nbsp;-"); // A long time breaks after its dash, never before AM or PM.
  // A step that names a place is a button that shows it on the map.
  const stepRow = (when, what, note, id, i, must) => { const f = id && shots(id)[0], b = `${f ? pic(f) : ""}<b>${coded(what)}${note ? `<small>${esc(note)}</small>` : ""}</b>`; return `<li ${id ? `data-tile="${id}"` : ""}>${must ? STAR : ""}<span>${when}</span>${id ? `<button type="button" data-todo="${id}" data-stop="${i}" title="Show on the map">${b}</button>` : b}</li>`; };
  const stepsHtml = (list, i) => `<ol class="steps">${list.map(([from, to, what, note, id]) => stepRow(`${glue(to ? tools.range({ time: from, end: to }) : from)}${to ? `<small>${tools.span(tools.minutes(to) - tools.minutes(from))}</small>` : ""}`, what, note, id, i, !!id)).join("")}</ol>`;
  const extraHtml = (list, i) => `<h4 class="extrahead">If there is time</h4><ol class="steps">${list.map(([id, min, note]) => stepRow(`+ ${esc(min)}`, place(id).name, note, id, i)).join("")}</ol>`;
  // Every stop and every trip between stops starts closed. A click on its line opens it. opened: the ones open now, such as "b0".
  const opened = new Set(), chevron = `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="${window.TRIP_ICONS.expand_more}"/></svg>`;
  const expands = (id, has) => (has ? `aria-expanded="${opened.has(id)}" aria-controls="${id}"` : "");
  function setOpen(id, on) {
    const box = $(id); if (!box) return;
    box.hidden = !on; $("content").querySelector(`[aria-controls="${id}"]`).setAttribute("aria-expanded", on); if (on) opened.add(id); else opened.delete(id);
    drawAll();
    if (on) { fitTiles(); if (!still.matches) box.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" }); }
  }
  // One button for the whole day: it closes everything when anything is open, else it opens everything.
  const theadHtml = () => `<div class="thead"><span>Time</span><span>Activity</span><span>Location</span><button id="allopen" type="button"></button></div>`;
  const drawAll = () => { const b = $("allopen"); if (b) b.innerHTML = `${KINDS.svg(opened.size ? "unfold_less" : "unfold_more")}${opened.size ? "Collapse all" : "Expand all"}`; };
  function toggleAll() {
    const on = !opened.size;
    $("content").querySelectorAll(".plan .row[aria-controls]").forEach((r) => setOpen(r.getAttribute("aria-controls"), on));
    if (!on) panel.scrollTop = 0;
  }
  const tile = (id, text, i, extra, must) => { const f = shots(id)[0]; return `<li data-tile="${id}" ${extra ? 'class="extra"' : ""}>${must ? STAR : ""}<button type="button" data-todo="${id}" data-stop="${i}">${f ? pic(f) : `<i class="nopic">${KINDS.place(id).icon}</i>`}${kindChip(id)}<b>${esc(place(id).name)}</b><span>${extra ? "Alternative | " : ""}${esc(text)}</span></button><div>${fromHub(id, view, view.stops[i].place) ? `<span class="onfoot">${walkLine(id, view.stops[i].place)}</span>` : "<span></span>"}<span class="links">${web(place(id).site, place(id).name)}${maps(id)}</span></div></li>`; };
  // Places from the alternatives list for the same area and time of day, used when there is room for more tiles.
  function spare(s) {
    const a = place(s.place).area, list = a && listPages.find((q) => hasArea(q, a)), whens = a ? whenIn(slug(a)) : [];
    return !list ? [] : list.view.groups.filter((g) => whens.includes(g.when)).flatMap((g) => g.items).filter((it) => areaOf(it) === a && !view.stops.some((x) => x.place === it.place || x.todo?.some(([id]) => id === it.place))).map((it) => it.place).filter((id) => shots(id).length);
  }
  // Both groups of a stop use the same columns, as many as fit without leaving one tile alone in a row.
  function tileCols(box, w) {
    const counts = [...box.parentNode.querySelectorAll(".tiles")].filter((b) => !b.querySelector(".moretile")).map((b) => b.children.length), most = Math.max(2, Math.min(4, Math.floor((w + 12) / 190)));
    for (let c = most; c > 1; c--) if (counts.every((n) => n % c === 0)) return c;
    return most;
  }
  // Tiles always fill their rows: spare places first, then the last tile stretches.
  function fitTiles() {
    document.querySelectorAll(".tiles").forEach((box) => {
      const w = box.clientWidth, cols = tileCols(box, w), own = box.querySelectorAll("li:not(.extra):not(.moretile)").length, extra = [...box.querySelectorAll(".extra")], last = box.querySelector(".moretile");
      if (!w) return;
      const room = Math.max(0, Math.ceil((own + 1) / cols) * cols - own - 1), used = Math.min(room, extra.length);
      box.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`; extra.forEach((e, k) => { e.hidden = k >= used; });
      if (last) last.style.gridColumn = `span ${1 + room - used}`;
    });
  }
  new ResizeObserver(() => fitTiles()).observe($("content"));
  // The last tile opens the other places in the same area.
  function moreTile(s) {
    const a = place(s.place).area, p = a && listPages.find((q) => hasArea(q, a));
    return p ? `<li class="moretile"><button type="button" aria-haspopup="dialog" data-alts="${p.key}" data-area="${slug(a)}" data-name="${esc(a)} Alternatives"><b>See all in ${esc(a)}</b></button></li>` : "";
  }
  const tiled = () => view.stops.filter((s) => s.todo?.every(([id]) => place(id))).map((s) => place(s.place).area);
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next, p = place(s.place), next = all[i + 1], chore = CHORE.test(s.title), full = s.todo?.length || s.steps, story = s.story ?? (full || chore ? "" : p.story || ""), line = s.detail || (story || full || chore || s.story === "" ? "" : p.about), home = chore ? "" : p.site;
    // Things to do are optional, so they carry the letters of their map pins and no numbers.
    const tiles = s.todo?.every(([id]) => place(id)), own = lettered(s), tail = tiles ? spare(s).map((id) => tile(id, place(id).about, i, true)).join("") + moreTile(s) : "";
    const todo = !s.todo?.length ? "" : tiles ? `<ul class="tiles">${own.map((t) => tile(t.id, t.text, i, false, !t.more)).join("")}${tail}</ul>` : `<h4>Things to do</h4><ul class="todo">${lettered(s).map((t) => {
      const body = `${t.mark ? `<span class="tn">${t.mark}</span>` : ""}<span><b>${esc(t.name)}</b><span>${esc(t.text)}</span></span>`;
      // A place gets a button that shows it on the map. A store inside the stop's building has nothing to show, so it is plain text.
      return `<li>${t.more ? "" : STAR}${t.id ? `<button type="button" data-todo="${t.id}" data-stop="${i}">${body}</button>${gmap(t.id)}` : `<div class="ti">${body}${site(t.site, t.name)}</div>`}</li>`;
    }).join("")}</ul>`;
    // A way between stops: how long, by what, from where to where. Without more to say it has nothing to open.
    const swaps = n?.ride ? n.ride.length - 1 : 0, from = shortName(s), to = next && shortName(next), way = n && (n.way || (from === to ? to : `${from} \u2192 ${to}`));
    const extra = !n || n.mode === "walk" ? "" : n.ride ? rideHtml(n) : n.how ? `<p>${n.to ? `To ${esc(n.to.name)}. ` : ""}${esc(n.how)}.${n.walk && !(n.mode === "walk" && n.walk === "Walkable") ? ` ${esc(n.walk)}.` : ""}</p>` : "";
    const leg = !n ? "" : `<div class="leg ${n.mode}"><div class="row way" role="button" tabindex="0" title="Show the way on the map" ${extra ? expands(`h${i}`, true) : ""}>${KINDS.svg(TRAVEL[n.mode])}${timeHtml(goes(s, next), n.min)}<span class="name">${esc(n.name || MODES[n.mode])}${swaps ? `<small>${swaps} transfer${swaps > 1 ? "s" : ""}</small>` : ""}</span><span class="where">${coded(way.replace(/-/g, "\u2011"))}</span>${extra ? chevron : ""}</div>${n.mode === "plane" ? "" : dirs(route(s.place, n, next?.place), next ? place(next.place).name : "")}
      ${extra ? `<div id="h${i}" class="how" ${opened.has(`h${i}`) ? "" : "hidden"}>${extra}</div>` : ""}</div>`;
    const fly = view.flight !== undefined && all.findIndex((x) => ["haneda", "dulles"].includes(x.place)) === i ? trip.flights[view.flight] : null;
    const where = whereOf(s), core = `${leaveBy(s, next)}${s.undecided ? '<span class="tag">Undecided</span>' : ""}${line ? `<p class="key">${coded(line)}</p>` : ""}${story ? `<p>${esc(story)}</p>` : ""}${site(home, p.name)}${s.steps ? stepsHtml(s.steps, i) : ""}${s.extra ? extraHtml(s.extra, i) : ""}${fly ? `<div class="flight">${flight(fly)}</div>` : ""}${s.guide ? `<p>${link(s.guide[1], s.guide[0], "out")}</p>` : ""}${todo}${tiles ? "" : figure(fresh(s.photos ? pick(s.photos) : shots(s.place)), p.name)}`;
    const inside = core ? core + more(s.more ? `<p>${esc(s.more)}</p>` : "") : "";
    return `<section class="stop ${on ? "on" : ""} ${n ? n.mode : "last"}" data-i="${i}" style="--accent:${owner[s.place].color}"><div class="box2">
      <div class="head">${badge(i)}<div class="row" role="button" tabindex="0" ${expands(`b${i}`, inside)}>${timeHtml(whenOf(s, next), lasts(s, next))}<span class="name">${KINDS.stop(s)}<span>${coded(s.title)}</span></span>${where ? `<span class="where">${esc(where)}</span>` : ""}${inside ? chevron : ""}</div>${onMap(i)}<span class="links">${web(home, p.name)}${maps(s.place)}</span></div>
      ${inside ? `<div id="b${i}" class="body" ${opened.has(`b${i}`) ? "" : "hidden"}>${inside}</div>` : ""}</div>${eatHtml(s)}${leg}</section>`;
  }
  // The stops of a day. With the sun switched on, sunrise and sunset sit between them at their own time.
  function planHtml() {
    const out = view.stops.map(stopHtml);
    if (!sunOn || view.sun) return out.join("");
    const { rise, set } = tools.sun(dateOf(view), ends(page)[1].at, "Asia/Tokyo"), when = view.stops.map((s) => tools.minutes(s.time));
    const put = (time, name) => { const m = tools.minutes(time), k = when.findIndex((x) => x !== null && x >= m), at = k < 0 ? out.length - 1 : k, line = `<p class="sunline">${KINDS.svg("wb_twilight")}${name} <b>${time}</b></p>`; out[at] = k < 0 ? out[at] + line : line + out[at]; };
    if (view.flight !== 1) put(set, "Sunset"); // Not while flying in or out.
    if (view.flight !== 0) put(rise, "Sunrise");
    return out.join("");
  }

  const photo = (id) => shots(id)[0];
  const hero = (id) => { if (!photo(id)) return ""; shown.add(photo(id).src); return `<button type="button" class="hero" data-set="${keep(shots(id), place(id).name)}" data-n="0" aria-label="Enlarge photo of ${esc(place(id).name)}">${pic(photo(id), 960)}</button>`; };

  // ---------- cities and the calendar ----------
  const cityOf = (id) => cities.find((c) => c.id === id);
  const ends = (p) => (p.view?.travel ? p.view.travel.map(cityOf) : [p.city, p.city]);
  const cityText = (p) => { if (p.view?.route) return p.view.route; const [a, b] = ends(p); return a === b ? a.name : `${a.name} \u2192 ${b.name}`; };
  // The two halves of a day in the calendar. A flight day can have DC as one of them.
  const DC = { name: "DC", color: "#96590a" }, halves = (p) => (p.view?.cal ? p.view.cal.map((x) => (x === "DC" ? DC : cityOf(x))) : ends(p));
  const colors = (p) => { const [a, b] = halves(p); return `--from:${a.color};--to:${b.color}`; };
  function calendar() {
    const cells = [];
    for (let d = new Date(2027, 3, 11); d <= new Date(2027, 4, 8); d.setDate(d.getDate() + 1)) {
      const label = d.toLocaleDateString("en-US", { month: "long", day: "numeric" }), n = d.getDate();
      const p = dayPages.find((q) => q.view?.title.endsWith(label));
      if (!p) cells.push(`<span class="off">${n}</span>`);
      else {
        const [a, b] = halves(p);
        cells.push(`<button type="button" class="${a === b ? "" : "split"}" style="${colors(p)}" data-go-page="${p.key}" aria-pressed="${p === page}" aria-label="${esc(p.view.title)}, ${esc(cityText(p))}"><b>${n}</b><span>${esc(a.name)}</span>${a === b ? "" : `<span>${esc(b.name)}</span>`}</button>`);
      }
    }
    const lists = pages.filter((p) => p.view && !p.view.stops);
    return `<button type="button" class="overview" data-go-page="trip" aria-pressed="${!view}">Whole trip</button><div class="cal"><div class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<span>${x}</span>`).join("")}</div><div class="grid">${cells.join("")}</div></div>
      <div class="chips">${lists.map((p) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}" aria-pressed="${p === page}">${esc(p.city.name)} ${esc(p.view.tab)}</button>`).join("")}</div>`;
  }
  // "Thu Apr 15, 12:30 PM" becomes the time with its day below.
  const flight = (f) => { const end = (word, at) => { const [day, time] = at.split(", "); return `<span class="fl"><small>${word}</small><b>${esc(time)}</b><small>${esc(day)}</small></span>`; };
    return `<span class="time">${coded(`${f.from} \u2192 ${f.to}`)} | ${esc(f.code)}</span><span class="legs">${end("Depart", f.leave)}<span class="path"></span>${end("Arrive", f.land)}</span>`; };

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
      .map((a) => [a, listPages.find((p) => hasArea(p, a))]).filter(([a, p]) => p && !tiled().includes(a));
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
    const inArea = list.view.groups.map((g) => ({ ...g, items: byRank(g.items.filter((it) => slug(areaOf(it)) === a && !view.stops.some((s) => s.place === it.place || s.todo?.some(([id]) => id === it.place)))) })).filter((g) => g.items.length);
    const now = inArea.filter((g) => whens.includes(g.when)), use = now.length ? now : inArea;
    opener = b;
    $("alts").style.setProperty("--accent", list.city.color);
    $("altstitle").textContent = b.dataset.name || b.textContent;
    $("altslist").innerHTML = use.map((g) => groupHead(g) + `<div class="list">${g.items.map((it) => { const p = place(it.place); return `<article class="alt ${shots(it.place).length ? "" : "bare"}" style="--accent:${owner[it.place].color}">${shots(it.place).length ? `<button type="button" class="thumb" data-set="${keep(shots(it.place), p.name)}" data-n="0" aria-label="Enlarge photo of ${esc(p.name)}">${pic(shots(it.place)[0])}</button>` : ""}<div><div class="ptitle"><b>${esc(it.title || p.name)}${it.top ? TOP : ""}</b>${gmap(it.place)}</div><p>${esc(p.about)}${it.text ? ` ${esc(it.text)}` : ""}</p>${(it.near || []).map((x) => `<span class="fit">${esc(x)}</span>`).join("")}${site(p.site, p.name)}</div></article>`; }).join("")}</div>`).join("");
    $("altsall").dataset.key = list.key;
    $("alts").showModal(); $("altslist").scrollTop = 0;
  }
  $("altsclose").addEventListener("click", () => $("alts").close());
  $("altsall").addEventListener("click", () => { opener = null; $("alts").close(); go($("altsall").dataset.key); });
  $("alts").addEventListener("click", (e) => { if (e.target === $("alts")) $("alts").close(); }); // The dialog itself is hit only outside its sheet.
  $("alts").addEventListener("close", () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); opener = null; });

  // Sunrise and sunset where the day is. A travel day has the sunrise of the first city and the sunset of the second.
  const dayName = (v) => `${v.tab.slice(0, 3)}, ${v.title.split(", ")[1]}`; // "Fri, April 16"
  const dateOf = (v) => { const d = new Date(`${v.title.split(", ")[1]}, 2027`); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
  // The box in the tools menu always has both times. Away from a day in Japan it uses the first one, Apr 16 in Tokyo.
  function drawSun() {
    const here = isDay() && !view.sun, t = tools.sun(here ? dateOf(view) : [2027, 4, 16], here ? ends(page)[1].at : cities[0].at, "Asia/Tokyo");
    $("sunnow").textContent = `${t.rise} | ${t.set}`;
  }
  function viewHtml() {
    let k = 0;
    return isDay() ? `${view.alert ? `<p class="note">${esc(view.alert)}</p>` : ""}<div class="list plan">${theadHtml()}${planHtml()}</div>${view.stops.some((s) => s.steps?.some((x) => x[4]) || s.todo?.some((t) => !t[3])) ? `<p class="starkey">${STAR}Must do</p>` : ""}${nearbyHtml()}` : `${hero(view.hero)}<div class="sign" style="${colors(page)}"><p class="city">${esc(cityText(page))}</p><h1>${esc(view.title)}</h1><p class="kind">${esc(view.theme)}</p></div>${view.alert ? `<p class="note">${esc(view.alert)}</p>` : ""}` + (areaChips() + groups().map((g) => `${groupHead(g)}<div class="list">` + g.items.map((it) => {
          const i = k++, p = place(it.place), on = i === selected, near = it.near || [];
          return `<section class="stop last ${on ? "on" : ""}" data-i="${i}" style="--accent:${owner[it.place].color}"><div class="head">${badge(i)}<div class="row" role="button" tabindex="0" aria-expanded="${on}"><span class="name">${esc(it.title || p.name)}${it.top ? TOP : ""}</span>${near.length ? near.map((x) => `<span class="fit">${esc(x)}</span>`).join("") : `<span class="time">${esc(p.about)}</span>`}</div>${on ? onMap(i) : ""}${gmap(it.place)}${on ? "" : `<span class="side">${img(it.place)}</span>`}</div>
            ${on ? `<div class="body"><p>${esc(p.story || p.about)}${it.text ? " " + esc(it.text) : ""}</p>${site(p.site, p.name)}${figure(shots(it.place), p.name)}</div>` : ""}</section>`;
        }).join("") + "</div>").join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
  }

  // ---------- the stop slider ----------
  // A line with one dot per stop. The marker follows the reading position; tap, drag or use the arrow keys to move.
  const rail = $("jump"), panel = $("panel");
  let held = false, pinned = null; // held: a finger is on it. pinned: the stop just jumped to, until the next scroll by hand.
  function drawRail() {
    const list = items();
    rail.hidden = !isDay() || list.length < 2;
    rail.innerHTML = rail.hidden ? "" : `<div class="line"><i></i>${list.map((s, i) => `<span class="dot" style="left:${i / (list.length - 1) * 100}%;--accent:${owner[s.place].color}"><b>${esc(shortName(s))}<small>${esc(s.time.replace(/^About /, ""))}</small></b></span>`).join("")}<span class="grip"></span></div>`;
    rail.setAttribute("aria-valuemax", list.length);
    pinned = lastRead = null; fitRail(); moveRail(selected ?? 0);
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
  // How far the plan is scrolled, in stops: 1.5 is halfway from the second to the third.
  function scrolled() {
    const t = marks(), y = panel.scrollTop, i = t.findLastIndex((m) => m <= y);
    return i < 0 ? 0 : i >= t.length - 1 ? t.length - 1 : i + (y - t[i]) / (t[i + 1] - t[i] || 1);
  }
  const readAt = () => (panel.scrollTop < 8 ? null : Math.round(scrolled()));
  let lastRead = null; // The stop the scroll position last stood for. Closed stops are short, so the map rides on only when that changes.
  function followScroll() {
    if (rail.hidden || held) return;
    if (pinned !== null) return moveRail(pinned);
    if (panel.scrollHeight <= panel.clientHeight) return; // Nothing to scroll: the chosen stop stays.
    moveRail(scrolled());
    const i = readAt(), was = selected; if (i === lastRead) return;
    lastRead = i; if (i === was) return;
    reading(i);
    if (i !== null) travel(i); else if (mapSeen() && legs.length) zoomTo("whole");
  }
  const release = () => { if (pinned !== null) { pinned = null; lastRead = readAt(); } };
  // The stop being read is the chosen one. Only marks change, so photos and the map stay as they are.
  function reading(i) {
    if (i === selected) return;
    selected = i; map.closePopup(); ownPins(i);
    stopEls().forEach((el, k) => { el.classList.toggle("on", k === i); el.querySelector(".row").setAttribute("aria-pressed", k === i); });
    drawState(); paintPins(); zoomButtons();
  }
  panel.addEventListener("scroll", followScroll, { passive: true });
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach((k) => $("content").addEventListener(k, release, { passive: true }));
  new ResizeObserver(() => { fitRail(); followScroll(); }).observe(rail);
  new ResizeObserver(() => panel.style.setProperty("--barh", `${$("bar").offsetHeight}px`)).observe($("bar"));
  // Dragging scrolls the plan along, between stops too.
  let pulled = null;
  function scrollPlan(to) {
    const t = marks(), at = Math.max(0, Math.min(t.length - 1, to)), i = Math.floor(at), from = i ? t[i] : 0;
    panel.scrollTop = from + ((t[i + 1] ?? from) - from) * (at - i);
  }
  const railAt = (e) => { const r = rail.querySelector(".line").getBoundingClientRect(); return (e.clientX - r.left) / r.width * (items().length - 1); };
  rail.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; pulled = e.clientX; rail.setPointerCapture(e.pointerId); rail.classList.add("held"); });
  rail.addEventListener("pointermove", (e) => { if (!held || (pulled !== null && Math.abs(e.clientX - pulled) < 4)) return; pulled = null; pinned = null; scrub(railAt(e)); });
  // Dragging the slider drives the map along the real route, as slow or as fast as the hand.
  function scrub(to) {
    const v = Math.max(0, Math.min(items().length - 1, to)), i = Math.round(v), was = at;
    moveRail(v); reading(i); scrollPlan(v);
    if (!mapSeen() || !legs.length) return;
    if (ride) stopCam();
    riding = true; at = "part"; setCam(quiet() ? viewAt(i) : camera(v)); if (was !== at) zoomButtons();
  }
  const letGo = (e) => {
    if (!held) return;
    held = false; rail.classList.remove("held");
    lastRead = readAt();
    // A tap goes to the nearest stop. After a drag the plan and the map stay right where they were let go.
    if (e.type !== "pointercancel" && pulled !== null) jump(Math.max(0, Math.min(items().length - 1, Math.round(railAt(e)))));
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
    drawAll(); drawRail(); drawState(); drawSun(); fitTiles();
  }
  // Everything that changes with the chosen stop. The plan itself stays as it is, so photos do not reload.
  function drawState() {
    const list = items(), now = list[selected], at = dayPages.indexOf(page);
    const parts = !view ? [trip.title, trip.dates] : isDay() ? [dayName(view), cityText(page), view.theme] : [`${areaName() ? `${areaName()} ` : ""}${view.tab}`, cityText(page)];
    $("daytitle").innerHTML = parts.map((x, k) => `<span class="${k > 1 ? "theme" : ""}">${coded(x)}</span>`).join("");
    const used = isDay() ? ["plane", "train", "walk", "bus", "taxi"].filter((m) => view.stops.some((s) => s.next?.mode === m)) : [];
    $("legend").hidden = !used.length;
    const named = isDay() ? view.stops.flatMap((s, i) => (routes[`${s.place}>${view.stops[i + 1]?.place}`] || []).filter((k) => k.color)) : [], trains = [...new Map(named.map((k) => [k.line, k.color]))];
    // One "Train" for every line: its mark shows the colors in use today. The line names are in the train's own steps.
    const tones = trains.map(([, c]) => c), mix = tones.length > 1 ? `linear-gradient(90deg, ${tones.map((c, k) => `${c} ${k / tones.length * 100}% ${(k + 1) / tones.length * 100}%`).join(", ")})` : tones[0];
    $("legend").innerHTML = used.map((m) => (m === "train" && mix ? `<span class="rail" style="--c:${mix}">Train</span>` : `<span class="${m}">${MODES[m]}</span>`)).join("");
    $("before").disabled = at === 0; $("after").disabled = at === dayPages.length - 1;
    const end = selected === list.length - 1 && isDay(), nextDay = dayPages[at + 1];
    $("where").textContent = now ? `${selected + 1} of ${list.length}: ${now.title || place(now.place).name}` : !view ? "Start the trip" : isDay() ? "Start the day" : "Go through the list";
    const first = isDay() && !selected; $("prev").disabled = first ? at < 2 : !selected; $("prev").setAttribute("aria-label", first ? "Previous day" : "Previous stop");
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
    $("cmain").innerHTML = img(face) + (now ? text(`${selected + 1} of ${list.length}${now.time ? `, ${[whenOf(now, list[selected + 1]), lasts(now, list[selected + 1])].filter(Boolean).join(", ")}` : ""}`, now.title || place(now.place).name) : view ? text(view.title, view.theme) : text(trip.dates, trip.title));
    $("cleg").innerHTML = leg ? `${icon(leg.mode)}<b>${[MODES[leg.mode], goes(now, list[selected + 1]), leg.min].filter(Boolean).map(esc).join(", ")}</b>${leg.mode === "plane" ? "" : dirs(route(now.place, leg, list[selected + 1]?.place), "")}` : now ? `<span>${esc(place(now.place).name)}</span>${gmap(now.place)}` : `<span>${esc($("where").textContent)} with the right arrow</span>`;
    $("cprev").disabled = $("prev").disabled; $("cnext").disabled = $("next").disabled;
    $("cprev").setAttribute("aria-label", $("prev").getAttribute("aria-label"));
    $("cnext").setAttribute("aria-label", $("next").getAttribute("aria-label"));
    const was = cardAt; cardAt = pages.indexOf(page) * 100 + (selected ?? -1);
    if (was !== null && was !== cardAt && phone.matches && !still.matches) ["cmain", "cleg"].forEach((id) =>
      $(id).animate([{ opacity: 0, transform: `translateX(${Math.sign(cardAt - was) * 36}px)` }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING }));
  }

  function select(i, fromMap) {
    if (isDay()) {
      reading(i); pinned = i; moveRail(i); travel(i);
      const el = stopEls()[i], r = el.querySelector(".box2").getBoundingClientRect(), p = panel.getBoundingClientRect(), top = p.top + (phone.matches ? 0 : $("bar").offsetHeight);
      if (!fromMap) el.querySelector(".row").focus({ preventScroll: true });
      if (r.top >= top && r.bottom <= p.bottom - (phone.matches ? 90 : 10)) return; // Already in view: the list stays still.
      return el.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
    }
    const find = () => $("content").querySelector(`[data-i="${i}"]`), top = find()?.getBoundingClientRect().top;
    selected = i === selected && !fromMap ? null : i;
    drawPanel(); drawMap();
    const el = find();
    // Closing the item above must not make the list jump, so hold this one in place and then glide.
    if (el && top !== undefined) panel.scrollTop += el.getBoundingClientRect().top - top;
    if (!fromMap) el?.querySelector(".row")?.focus({ preventScroll: true });
    if (selected === null || !el) return;
    if (!still.matches) el.querySelector(".body")?.animate([{ opacity: 0, transform: "translateY(-10px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING });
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
    selected = null; at = "whole"; if (way) opened.clear();
    document.documentElement.style.setProperty("--accent", city?.color || "#0a62c4");
    document.title = view ? `${areaName() ? `${areaName()} ` : ""}${view.tab} | ${cityText(page)}` : trip.title;
    if (push && location.hash.slice(1) !== hash) history.pushState(null, "", `#${hash}`);
    closePicker(); closeTools(); if ($("alts").open) { opener = null; $("alts").close(); }
    if (view?.stops) tools.setDay(dateOf(view));
    if (way) $("panel").scrollTop = 0; // A new area chip on the same list keeps the chips where they are.
    drawPanel(); drawMap();
    transit?.cities(!view ? [] : isDay() ? view.stops.map((s) => owner[s.place].id) : [city.id]);
    if (way && !still.matches) $("content").animate([{ opacity: 0, transform: `translateX(${way * 40}px)` }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING });
  }
  addEventListener("popstate", () => go(location.hash.slice(1), false));

  // ---------- search ----------
  const plain = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\u2019']/g, "").replace(/[^a-z0-9\u3040-\u9fff]+/g, " ").trim();
  // How many letters differ, up to max. A search word only has to match the start of a word, so "ikom" finds Ikoma.
  function typos(q, w, max) {
    let row = Array.from({ length: w.length + 1 }, (_, j) => j), old = null;
    for (let i = 1; i <= q.length; i++) {
      const now = [i];
      for (let j = 1; j <= w.length; j++) {
        now[j] = Math.min(row[j] + 1, now[j - 1] + 1, row[j - 1] + (q[i - 1] !== w[j - 1]));
        if (old && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1]) now[j] = Math.min(now[j], old[j - 2] + 1);
      }
      old = row; row = now;
      if (Math.min(...row) > max) return 9;
    }
    return Math.min(...row);
  }
  const FILLER = new Set(["the", "a", "of", "in", "at", "to", "and", "when", "where", "is", "are", "we", "doing", "day"]);
  let finds = null;
  // Everything on the page by name: the stops, what is in them, then the alternatives.
  function findIndex() {
    const list = [], add = (p, i, id, name, text, time, rank) => { const q = id && place(id); list.push({ p, i, id, name, text, time, rank, head: plain(`${name} ${q?.name || ""} ${q?.find || ""} ${q?.ja || ""}`), rest: plain(`${text} ${q?.area || ""} ${q?.about || ""}`) }); };
    dayPages.filter((p) => p.view?.stops).forEach((p) => p.view.stops.forEach((s, i) => {
      const time = tools.minutes(s.time) === null ? "" : s.time;
      add(p, i, s.place, place(s.place).name && !s.departs && !/^(dinner|lunch|coffee|check|back)/i.test(s.title) ? (s.title.includes(place(s.place).name) ? s.title : `${place(s.place).name}`) : s.title, `${s.title} ${s.where || ""} ${s.short || ""} ${s.detail || ""}`, time, 0);
      (s.steps || []).filter((x) => x[4]).forEach((x) => add(p, i, x[4], place(x[4]).name, x[3], x[0], 1));
      (s.extra || []).forEach(([id, , note]) => add(p, i, id, place(id).name, note, time, 1));
      lettered(s).forEach((t) => add(p, i, t.id, t.name, `${t.text} ${s.title}`, time, 1));
    }));
    listPages.forEach((p) => p.view.groups.flatMap((g) => byRank(g.items)).forEach((it, i) => add(p, i, it.place, it.title || place(it.place).name, (it.near || []).join(" "), "", 2)));
    return list;
  }
  function search(text) {
    finds ||= findIndex();
    const words = plain(text).split(" ").filter(Boolean), use = words.filter((w) => !FILLER.has(w)), q = use.length ? use : words;
    if (!q.length) return [];
    const score = (hay, w) => {
      if (hay.includes(` ${w}`)) return 0;
      if (w.length > 2 && hay.replace(/ /g, "").includes(w)) return 1;
      const max = w.length > 7 ? 2 : w.length > 4 ? 1 : 0;
      return max && hay.split(" ").some((h) => h[0] === w[0] && typos(w, h, max) <= max) ? 2 : 9;
    };
    const hits = finds.map((f) => {
      const each = q.map((w) => { const a = score(` ${f.head}`, w); return a < 9 ? a : 10 + score(` ${f.rest}`, w); });
      return each.some((n) => n >= 19) ? null : { f, n: each.reduce((a, b) => a + b, 0) * 10 + f.rank };
    }).filter(Boolean).sort((a, b) => a.n - b.n);
    // One line per place and day. Alternatives are left out when the place is already planned.
    const named = hits.some((h) => h.n < 100); // A name matched, so alternatives that only mention the word are noise.
    const seen = new Set(), planned = new Set(hits.filter((h) => h.f.rank < 2 && h.f.id).map((h) => h.f.id));
    return hits.filter(({ f, n }) => { if (named && n >= 100 && f.rank === 2) return false; const k = `${f.p.key}|${f.id || f.name}`; return !(f.rank === 2 && planned.has(f.id)) && !seen.has(k) && seen.add(k); }).slice(0, 12).map((h) => h.f);
  }
  let found = [], picked = 0;
  function drawFinds() {
    const text = $("findtext").value; found = search(text); picked = 0;
    $("found").innerHTML = found.map((f, k) => `<li id="find${k}" role="option" aria-selected="${!k}" data-find="${k}" style="--accent:${f.p.city.color}"><b>${esc(f.name)}</b><span>${f.rank === 2 ? esc(f.p.view.title) : `${esc(dayName(f.p.view))}${f.time ? `<i>${glue(f.time)}</i>` : ""}`}</span></li>`).join("") || (plain(text) ? '<li class="none">No match. Try one word of the name.</li>' : "");
    $("findtext").setAttribute("aria-expanded", !!found.length); aim(0);
  }
  function aim(k) {
    picked = Math.max(0, Math.min(found.length - 1, k));
    $("found").querySelectorAll("[data-find]").forEach((e, n) => { e.setAttribute("aria-selected", n === picked); if (n === picked) e.scrollIntoView({ block: "nearest" }); });
    if (found.length) $("findtext").setAttribute("aria-activedescendant", `find${picked}`); else $("findtext").removeAttribute("aria-activedescendant");
  }
  // Go to that day, open the stop and point at the place inside it.
  function openFind(f) {
    closeFind(); show("plan"); go(f.p.key); if (f.rank === 2) return select(f.i, true);
    const box = `b${f.i}`; if ($(box)) setOpen(box, true);
    select(f.i, true);
    if (f.rank === 1 && f.id) { mark(f.id); $(box)?.querySelector(`[data-tile="${f.id}"]`)?.scrollIntoView({ block: "center" }); }
  }
  function closeFind() { $("finder").hidden = true; $("find").setAttribute("aria-expanded", false); }
  function openFinder() { closePicker(); closeTools(); $("finder").hidden = false; $("find").setAttribute("aria-expanded", true); $("findtext").focus(); $("findtext").select(); }
  $("find").addEventListener("click", () => ($("finder").hidden ? openFinder() : closeFind()));
  $("findtext").addEventListener("input", drawFinds);
  $("findtext").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); aim(picked + (e.key === "ArrowDown" ? 1 : -1)); }
    if (e.key === "Enter" && !e.isComposing && found[picked]) { e.preventDefault(); openFind(found[picked]); }
  });
  $("found").addEventListener("click", (e) => { const li = e.target.closest("[data-find]"); if (li) openFind(found[+li.dataset.find]); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#finder, #find")) closeFind(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("finder").hidden) { closeFind(); $("find").focus(); }
    else if ((e.key === "/" && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) || (e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openFinder(); }
  });

  // ---------- the day picker ----------
  function closePicker() { $("picker").hidden = true; $("pick").setAttribute("aria-expanded", false); }
  $("pick").addEventListener("click", () => {
    const open = $("picker").hidden;
    $("picker").innerHTML = calendar();
    $("picker").hidden = !open; $("pick").setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#picker, #pick")) closePicker(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("picker").hidden) { closePicker(); $("pick").focus(); } });
  $("before").addEventListener("click", () => go(nearestDay(-1)));
  $("after").addEventListener("click", () => go(nearestDay(1)));
  function nearestDay(step) { // From an idea list, go to the closest day before or after it.
    let i = pages.indexOf(page) + step;
    while (pages[i] && !dayPages.includes(pages[i])) i += step;
    return (pages[i] || page).key;
  }

  $("prev").addEventListener("click", () => { if (isDay() && !selected) go(nearestDay(-1)); else jump(selected - 1); });
  $("next").addEventListener("click", () => {
    if (!view || selected === items().length - 1) go(nearestDay(1));
    else jump(selected === null ? 0 : selected + 1);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go-page]"); if (b) go(b.dataset.goPage); });
  $("content").addEventListener("click", (e) => {
    const alts = e.target.closest("[data-alts]"), m = e.target.closest("[data-onmap]");
    if (e.target.closest("#allopen")) return toggleAll();
    if (alts) return openAlts(alts);
    if (m) { if (selected !== +m.dataset.onmap) select(+m.dataset.onmap, true); return show("map"); }
    const t = e.target.closest("[data-todo]");
    if (t) { // Show that place on the map, with its stop selected.
      const id = t.dataset.todo, i = +t.dataset.stop;
      if (selected !== i) { reading(i); pinned = i; moveRail(i); } if (phone.matches) show("map"); else if (items()[i] && (areaStop(items()[i]) || parts(items()[i]).length)) { stopCam(); at = "part"; setCam(viewAt(i)); respread(); }
      frame([spotAt(id)], true);
      stopCam(); at = "part"; zoomButtons(); openPopup(id, [...lettered(items()[i]), ...parts(items()[i])].find((x) => x.id === id)?.text || place(id).about); mark(id);
      return;
    }
    const b = e.target.closest(".row");
    // A drag or long press that selects title text must not also open or close the stop.
    if (b && !(getSelection().toString().trim() && b.contains(getSelection().anchorNode))) press(b);
  });
  // A click on a line opens or closes it. Opening a stop also takes the map there.
  function press(b) {
    const id = b.getAttribute("aria-controls"), on = b.getAttribute("aria-expanded") !== "true", i = +b.closest("[data-i]").dataset.i;
    if (!isDay()) return select(i);
    if (b.classList.contains("way")) { // A way with details opens them. Every way plays on the map; on a phone only one without details goes there.
      if (id) setOpen(id, on);
      if (phone.matches) { if (id) return; show("map"); }
      reading(i); pinned = i + .5; moveRail(i + .5); return playLeg(i);
    }
    // A stop that is open but not the current one stays open: the click is for going there.
    if (id && (on || i === selected)) setOpen(id, on);
    select(i);
  }
  // The row is a div so its text can be selected; Enter and Space still work like a button.
  $("content").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("row")) { e.preventDefault(); press(e.target); }
  });
  $("content").addEventListener("change", (e) => { if (e.target.dataset.tick) { ticks.set(e.target.dataset.tick, e.target.checked); countLeft(); } });

  // ---------- phone: switch between the plan and the map ----------
  function show(which) {
    app.dataset.show = which;
    document.querySelectorAll("#dock button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.show === which));
    $("panel").inert = phone.matches && which !== "plan";
    $("mapwrap").inert = phone.matches && which !== "map";
    if (phone.matches && which === "plan" && selected !== null) $("content").querySelector(`[data-i="${selected}"]`)?.scrollIntoView({ block: "start" });
    if (which === "map" && phone.matches && legs.length) camNow();
  }
  // On a phone the day bar sits above both views, so days can be changed from the map too.
  function arrange() {
    (phone.matches ? app : $("panel")).prepend($("bar"));
    show(app.dataset.show || "plan");
  }
  // Folding, unfolding or turning the phone: lay out first, then place the map once, without an animation.
  const relayout = () => { drawCard(); arrange(); loadShare(); drawMap(); };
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
  addEventListener("resize", () => { map.invalidateSize(false); under(); });
  // Left and right arrow keys step through the stops.
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("#split, #jump, #clock, input, .strip") || $("viewer").open || $("alts").open) return;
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
