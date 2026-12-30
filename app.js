(() => {
  const trip = window.TRIP, photos = window.TRIP_PHOTOS || {}, tools = window.TRIP_TOOLS;
  const cities = window.TRIP_CITIES.sort((a, b) => a.order - b.order), plan = window.TRIP_PLAN; // "osaka-first" or "tokyo-first", chosen in index.html.
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const MODES = { walk: "Walk", train: "Train", bus: "Bus", taxi: "Taxi", boat: "Boat", lift: "Cable car", plane: "Plane" };
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Every page in order: the trip overview, then each day and the places of each stay.
  const HOME = { key: "trip" };
  // Places are shared, so a travel day can use stops from two cities.
  const places = Object.assign({}, ...cities.map((c) => c.places));
  // A chain is one card with one photo. Its locations stay places of their own, all with the photo of the chain.
  const CHAINS = window.TRIP_CHAINS || {}, chainOf = {};
  Object.entries(CHAINS).forEach(([key, c]) => Object.keys(c.places).forEach((id) => {
    const p = places[id]; chainOf[id] = key; delete p.photo; p.photos = c.photo ? [c.photo] : []; if (c.card) p.card = c.card; c.about ||= p.about;
    p.find = [p.find, c.name, (cities.find((x) => x.places[id]) || {}).name, ...(p.branches || []).flatMap((b) => [b[0], b[4]])].filter(Boolean).join(" ");
  }));
  const owner = {};
  cities.forEach((c) => Object.keys(c.places).forEach((id) => { owner[id] ??= c; }));
  tools.shorten(window.TRIP_CITIES); tools.shorten(window.TRIP.book);
  // The data keeps food in a list of its own. The page shows one list per city, see CATS.
  cities.forEach((c) => { if (c.lists.length) c.lists = [{ ...c.lists[0], tab: "Places", title: `${c.name} Places`, areas: [...new Set(c.lists.flatMap((l) => l.areas || []))], items: c.lists.flatMap((l) => l.items), foot: c.lists.map((l) => l.foot).filter(Boolean).join(" ") }]; });
  const pages = [HOME, ...cities.flatMap((c) => [...c.days, ...c.lists].map((v) => ({ key: `${c.id}-${v.id}`, city: c, view: v })))];
  // One list with the places of every city. It has no days of its own.
  const EVERY = { key: "places", city: { id: "places", name: "All", color: "#48484f", days: [], lists: [], places: {}, at: [35.2, 137.6] }, view: { id: "places", tab: "Places", title: "All Places", hero: "dotonbori", areas: [...new Set(cities.flatMap((c) => c.lists.flatMap((l) => l.areas)))], items: [] } };
  pages.push(EVERY);
  const dayPages = pages.filter((p) => !p.view || p.view.stops);
  const isDayPage = (p) => !!p.view?.stops;
  const listPages = pages.filter((p) => p.view && !p.view.stops && p !== EVERY);
  let page = HOME, city = null, view = null, selected = null, filter = {}; // filter: what a list of places shows, as in its address.

  const ICONS = {
    walk: window.TRIP_ICONS.directions_walk, train: window.TRIP_ICONS.train, bus: window.TRIP_ICONS.bus_side, taxi: window.TRIP_ICONS.taxi_side, boat: window.TRIP_ICONS.sail_boat, lift: window.TRIP_ICONS.gondola_lift, plane: window.TRIP_ICONS.plane_side,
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
  // On a computer the list is always 45% after a load, on an unfolded phone a little more. Only the height of the stacked map is remembered.
  const loadShare = window.TRIP_SPLIT({ app, bar, stacked, still, above: () => $("bar").offsetHeight,
    first: () => (stacked.matches ? +store.get("trip-map-height") || 38 : innerWidth < 1000 && matchMedia("(pointer: coarse)").matches ? 48 : 45),
    moving: () => map.invalidateSize(false), moved: (share) => { if (stacked.matches) store.set("trip-map-height", share); drawMap(); drawState(); } });

  document.querySelectorAll("[data-icon]").forEach((e) => { e.innerHTML = window.TRIP_KINDS.svg(e.dataset.icon); });

  // ---------- switches on the map, remembered in this browser ----------
  // The page is always light for now: nothing sets data-theme="dark", and the dark colors stay in the styles.
  const isDark = () => document.documentElement.dataset.theme === "dark";
  let tint = () => {}, tidyMap = () => {}, sunOn = false, rides = true;
  const nearOn = new Set(); // The kinds of places shown around the stops of a day.
  // Each switch: its box, the saved name, the saved words for off and on, and what it does.
  const SWITCHES = [
    ["ridebtn", "trip-ride", ["off", "on"], true, (on) => { rides = on; $("map").classList.toggle("rides", on); $("ridebtn").title = on ? "Pause animation" : "Play animation"; }],
    ["sunbtn", "trip-sun", ["off", "on"], false, (on, tap) => { sunOn = on; if (tap && isDay()) { const y = panel.scrollTop; drawPanel(); panel.scrollTop = y; } }],
    ...["activities", "food", "shops"].map((k) => [`near-${k}`, `trip-near-${k}`, ["off", "on"], false, (on, tap) => { if (on) nearOn.add(k); else nearOn.delete(k); if (tap) { map.closePopup(); drawNear(); } }])
  ];
  SWITCHES.forEach(([id, name, words, first, use]) => {
    const set = (on, tap) => { $(id).setAttribute("aria-pressed", on); use(on, tap); };
    const saved = words.indexOf(store.get(name));
    set(saved < 0 ? first : saved === 1);
    $(id).addEventListener("click", () => { const on = $(id).getAttribute("aria-pressed") !== "true"; store.set(name, words[+on]); set(on, true); });
  });
  // With animation off, or when the device asks for less motion, the map cuts straight to each stop.
  const quiet = () => still.matches || !rides;

  // Airport codes stay short on the page. Hover, focus or tap shows the full name.
  const CODES = { IAD: "Washington Dulles International Airport", KIX: "Kansai International Airport, Osaka", HND: "Tokyo Haneda Airport" };
  const coded = (text) => esc(text).replace(/\b(IAD|KIX|HND)\b/g, (c) => `<span class="code" tabindex="0" data-tip="${CODES[c]}">${c}</span>`);
  const tip = document.body.appendChild(Object.assign(document.createElement("div"), { id: "tip", role: "tooltip", hidden: true }));
  const showTip = (e) => {
    const c = e.target.closest?.("[data-tip]"); tip.hidden = !c; if (!c) return;
    tip.textContent = c.dataset.tip; const r = c.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; tip.style.top = `${r.bottom + 7}px`;
  };
  ["pointerover", "focusin", "click"].forEach((k) => document.addEventListener(k, showTip));
  document.addEventListener("scroll", () => { tip.hidden = true; }, true);

  // A click counts only if press, release and click are on the same side of a box's edge. Selecting text past the edge is no click, so it closes nothing.
  // A dialog itself is hit only outside its sheet, so it counts as outside.
  const boxAt = (t) => { const b = t?.closest?.("#convertbox, #finder, #picker, #detail, dialog"); return b === t && b?.matches("dialog") ? null : b || null; };
  let pressed = null;
  addEventListener("pointerdown", (e) => { pressed = { from: boxAt(e.target) }; }, true);
  addEventListener("pointerup", (e) => { if (pressed) pressed.to = boxAt(e.target); }, true);
  addEventListener("click", (e) => {
    const p = pressed; pressed = null;
    if (e.detail && p && (p.from !== p.to || p.from !== boxAt(e.target))) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // The converters for money and time, in one box under their button.
  const closeConvert = () => { $("convertbox").hidden = true; $("convert").setAttribute("aria-expanded", false); };
  $("convert").addEventListener("click", () => { const open = $("convertbox").hidden; $("convertbox").hidden = !open; $("convert").setAttribute("aria-expanded", open); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#convertbox, #convert, [data-convert]")) closeConvert(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("convertbox").hidden) { closeConvert(); $("convert").focus(); } });

  // ---------- map ----------
  const firstPlace = cities[0].at, CLOSEST = 20;
  const mapNote = (text) => { $("nomap").textContent = text; $("nomap").hidden = !text; };
  let L = window.L, map, noMap = false;
  try {
    map = L.map("map", { zoomControl: false, minZoom: 5, maxZoom: CLOSEST, keyboard: false, inertiaMaxSpeed: 600, scrollWheelZoom: false, zoomAnimation: false, bounceAtZoomLimits: false, zoomSnap: 0 }).setView(firstPlace, 7); // The vector layer needs a view before it is added. zoom.js does the zooming.
    if (getComputedStyle($("map").querySelector(".leaflet-pane")).position !== "absolute") throw new Error("leaflet.css is missing");
  } catch (e) { // The plan, the cards and the search work without a map.
    console.warn("Map unavailable", e); try { map?.remove(); } catch { /* It never started. */ }
    $("map").replaceChildren(); ({ L, map } = window.TRIP_NOMAP($("map"))); noMap = true; $("mapwrap").classList.add("nomap"); mapNote("The map could not load");
  }
  L.control.zoom({ position: "topright" }).addTo(map);
  const credit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const detailed = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: CLOSEST, maxNativeZoom: 19, attribution: credit });
  // Pins and routes stay when only the pictures of the map are missing.
  let painted = false; detailed.on("tileload", () => { painted = true; mapNote(""); }).on("tileerror", () => { if (!painted) mapNote("The map background could not load"); });
  // Keep the map calm: buildings, shops and small labels only appear close in. MapLibre zoom = Leaflet zoom - 1.
  const CLOSE_ONLY = { "building": [16, 24], "building-3d": [17, 24], "label_other": [16, 24], "highway-name-minor": [16, 24], "highway-name-path": [17, 24] };
  // Never shown: clinics, shops, bus stops, road numbers and one-way arrows. Our own pins are the only symbols.
  const NEVER = /^poi_|shield|one_way/;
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
    transit = window.TRIP_TRANSIT?.(map, gl, 176); // The same number as ?v= in index.html.
    gl.once("style.load", () => {
      Object.entries(CLOSE_ONLY).forEach(([id, z]) => gl.getLayer(id) && gl.setLayerZoomRange(id, ...z));
      gl.getStyle().layers.filter((l) => NEVER.test(l.id)).forEach((l) => gl.setLayoutProperty(l.id, "visibility", "none"));
      // Buildings are flat, because tall ones cover streets and pins. The 3D button raises them.
      const raise = (on) => { if (!gl.getLayer("building-3d")) return; gl.setLayoutProperty("building-3d", "visibility", on ? "visible" : "none"); gl.setLayerZoomRange("building", 16, on ? 17 : 24); $("tall").setAttribute("aria-pressed", on); };
      raise(false); $("tall").hidden = false; $("tall").addEventListener("click", () => { const on = $("tall").getAttribute("aria-pressed") !== "true"; raise(on); if (on && isDay() && map.getZoom() < 18) map.setZoom(18); });
      // Soft colors: pale water, light roads, so the pins stand out.
      gl.getStyle().layers.filter((l) => l.type === "line" && /motorway|trunk|primary|secondary/.test(l.id))
        .forEach((l) => gl.setPaintProperty(l.id, "line-color", /casing/.test(l.id) ? "#ddd5c8" : /motorway/.test(l.id) ? "#f3dfc0" : "#faf3e2"));
      if (gl.getLayer("water")) gl.setPaintProperty("water", "fill-color", "#c5dbe8");
      // English names only. Some "English" fields hold Japanese text; "<" compares the first letter and leaves those out, and so do the signs for station, line, floor and exit.
      const latin = (f) => ["case", ["all", ["<", ["to-string", ["get", f]], "\u2e80"], ...["\u99c5", "\u7dda", "\u968e", "\u53e3"].map((x) => ["!", ["in", x, ["to-string", ["get", f]]]])], ["to-string", ["get", f]], ""];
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
    // The map also turns idle when every one of its tiles failed. Then the image map has to stay.
    let drawn = false; gl.on("sourcedata", (e) => { if (e.sourceId === "openmaptiles" && e.tile?.hasData()) drawn = true; });
    const ready = () => { if (!drawn) return; gl.off("idle", ready); clearTimeout(late); english.getContainer().style.opacity = 1; map.removeLayer(detailed); painted = true; mapNote(""); };
    gl.on("idle", ready);
  } catch (e) { // No WebGL: the plain image map still works.
    console.warn("Vector map unavailable", e);
    if (english) { english._glMap ||= { remove() {} }; map.removeLayer(english); } // The layer cannot be taken off without a map of its own.
    detailed.addTo(map);
  }
  if (!noMap) window.TRIP_ZOOM(L, map, still, () => (english && map.hasLayer(english) ? english : null));
  // The map data license needs a credit. It sits behind the small "i" button.
  // The photo licenses need a credit too: the link sits next to the map credit.
  map.attributionControl.setPrefix('<a href="credits.html">Photo credits</a>');
  const credits = map.attributionControl.getContainer(), info = $("info");
  const showCredits = (on) => { credits.hidden = !on; info.setAttribute("aria-expanded", on); };
  showCredits(false); // Folded at first.
  info.addEventListener("click", () => showCredits(credits.hidden));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#info, .leaflet-control-attribution")) showCredits(false); });
  const lines = L.layerGroup().addTo(map), pins = L.layerGroup().addTo(map), nearPins = L.layerGroup().addTo(map), herePin = L.layerGroup().addTo(map);
  // The middle mouse button drags the map too.
  let grab = null;
  $("map").addEventListener("mousedown", (e) => { if (e.button === 1) { e.preventDefault(); grab = [e.clientX, e.clientY]; $("map").classList.add("grab"); } });
  addEventListener("mousemove", (e) => { if (grab) { map.panBy([grab[0] - e.clientX, grab[1] - e.clientY], { animate: false }); grab = [e.clientX, e.clientY]; } });
  addEventListener("mouseup", () => { grab = null; $("map").classList.remove("grab"); });
  const place = (id) => places[id];
  const label = (id) => window.TRIP_SHORT?.[id] || place(id).name; // The short name on the map.
  const WALKS = window.TRIP_WALKS || {}; // "stop>place": [meters, minutes] on foot.
  // How far a place is on foot from the hub of the day: the station now, the hotel later.
  const fromHub = (id, v = view, base) => { const w = v?.hub?.walk[id] || (base && WALKS[`${base}>${id}`]); return w ? { min: w[1], far: w[0] < 1000 ? `${Math.round(w[0] / 10) * 10} m` : `${(w[0] / 1000).toFixed(1)} km` } : null; };
  // Photos of a place, a stop or both. "haneda:1" is one photo of a set.
  const pick = (refs) => refs.flatMap((ref) => { const [id, n] = ref.split(":"), set = photos[id] || []; return n ? set.slice(+n, +n + 1) : set.slice(0, 1); });
  const shots = (id) => (place(id).photos ? pick(place(id).photos) : (photos[place(id).photo || id] || []).slice(0, place(id).shots || 3));
  // The flight crosses the Pacific, so its American end is drawn to the right of Japan.
  const spotAt = (id) => { const [a, b] = place(id).at; return [a, b < 0 ? b + 360 : b]; };
  const meters = (a, b) => map.distance(spotAt(a), spotAt(b));
  const isDay = () => !!view?.stops;
  const slug = (a) => a.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const STAR = '<span class="star" role="img" aria-label="Must do" title="Must do"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.270 18.180 21l-1.640-7.030L22 9.240l-7.190-.61L12 2 9.190 8.630 2 9.240l5.460 4.730L5.820 21z"/></svg></span>';
  const lettered = (s) => (s.todo || []).map(([id, text, , more]) => ({ id, name: place(id).name, text, more }));
  // Steps in order, or the appointments of an area, each with its place on the map. A step without one happens at the stop itself. back: the step returns to a place from before.
  const stepsOf = (s) => (s.steps || s.appts || []).map(([from, to, what, note, id, walk, must = true], k, all) => ({ from, to, what, note, walk, must, k, whole: !!s.out, id: id || s.place, own: !!id, back: !!id && all.slice(0, k).some((x) => x[4] === id) }));
  const starStep = (x) => x.must && x.own && !x.back && !x.whole && isThing(x.id);

  // ---------- the places: every one in the plan and every extra, each once ----------
  const isThing = (id) => !["stay", "train", "flight"].includes(KINDS.place(id).key) && id !== "shinjuku-night";
  const SERIES = [["one-piece", "One Piece", /^(mugi|one-piece)/], ["shonen-jump", "Shonen Jump", /^jump-/], ["nintendo", "Nintendo", /^(nintendo|kirby)/], ["pokemon", "Pok\u00e9mon", /^pokemon/]];
  const ANIME = /^(capcom|sega|godzilla-store|jojo|parco|lucua|akihabara|denden|gbl|ghibli|ghibli-store|chiikawa|sanrio|ultraman|gashapon|rilakkuma|radio-kaikan|animate|mandarake|super-potato|gachapon|kotobukiya|gigo|snoopy|miffy|disney-store|tomica|pop-mart|gundam-base|eva-yumoto|donguri)$/, CAPY = /^(moffu|capyneko|cappiness|capyba)/;
  const KINDS = window.TRIP_KINDS;
  // Every place is in exactly one of three groups, and has one type in it: [name, icon, color, types].
  const CATS = { activities: ["Activities", "photo_camera", "#6b4fc9", ["Sightseeing", "Theme parks", "Animals", "Experiences", "Nightlife"]], food: ["Food", "ramen_dining", "#c4560a", ["Restaurants & bars", "Snacks & desserts"]], shops: ["Shops", "shopping_bag", "#0f7f86", ["Anime & characters", "Streets & malls", "Fashion, home & more"]] };
  const STREETS = /^(lalaport-toyosu|azabujuban|ginza|ginza-six|mitsukoshi|miyashita|cat-street|ikspiari|isetan|shimokitazawa|takeshita|ameyoko|kappabashi|takashimaya|teramachi|shinkyogoku|bal|opa|kawaramachi|ebisubashi|shinsaibashi|doguyasuji|grand-front|namba-parks|amerikamura|orange-street|tenjinbashi)$/;
  const catOf = (id) => { const { key } = KINDS.place(id); return place(id).food || ["eat", "bar", "snack", "dessert"].includes(key) ? "food" : key === "shop" ? "shops" : "activities"; };
  const typeOf = (id) => { const c = catOf(id), { key, word } = KINDS.place(id), t = CATS[c][3]; return c === "food" ? t[+["snack", "dessert"].includes(key)] : c === "shops" ? t[seriesOf(id) || ANIME.test(id) ? 0 : STREETS.test(id) ? 1 : 2] : { park: t[1], animal: t[2], night: t[4] }[key] || (word === "Sightseeing" ? t[0] : t[3]); };
  const wordOf = (id) => (catOf(id) === "shops" ? "Shops" : typeOf(id));
  // The small types of before are words to search for: go-kart, capybara, boat, cable car, hot spring.
  const wordsOf = (id) => [KINDS.place(id).what, CATS[catOf(id)][0], catOf(id) === "food" ? `${KINDS.place(id).word}s` : typeOf(id), CAPY.test(id) && "Capybara", (seriesOf(id) || ANIME.test(id)) && "Anime", SERIES.find(([k]) => k === seriesOf(id))?.[1]].filter(Boolean).join(" ");
  const typeList = (kind) => CATS[kind]?.[3] || [];
  // The types of older links, and where each of them is now.
  const NOW_AT = { sightseeing: ["activities", "sightseeing"], "theme-park": ["activities", "theme-parks"], animals: ["activities", "animals"], nightlife: ["activities", "nightlife"], shop: ["shops"], anime: ["shops", "anime-characters"], restaurant: ["food", "", "restaurant"], bar: ["food", "", "bar"], snack: ["food", "", "snack"], dessert: ["food", "", "dessert"], capybara: ["activities", "", "capybara"], "eat-drink": ["food"], food: ["food"],
    ...Object.fromEntries(["Go-karts", "Workshop", "Culture", "Show", "Games", "Hot spring", "Digital art", "Boat ride", "Cable car", "Mountain train"].map((w) => [w.toLowerCase().replace(/ /g, "-"), ["activities", "", w.toLowerCase()]])) };
  const OLD_TYPES = { shopping: "shop", ...Object.fromEntries(["see", "sight", "shrine", "temple", "park", "view", "museum"].map((k) => [k, "sightseeing"])), ...Object.fromEntries(["katsu", "steak", "gyoza", "restaurants"].map((k) => [k, "restaurant"])), bars: "bar", ...Object.fromEntries(["sushi", "street-food", "food-halls"].map((k) => [k, "snack"])), ...Object.fromEntries(["matcha-sweets", "caf-s", "cafes"].map((k) => [k, "dessert"])) };
  // The color of a place: that of its city. Everything on a day trip has the color of the hotel city, and the flight to Japan that of DC.
  const tone = (id) => (isDay() && (view.trip || view.town || flies(page)) ? dayColor(page) : owner[id].color);
  const seriesOf = (id) => SERIES.find(([, , test]) => test.test(id))?.[0];
  const listOf = (town) => listPages.find((p) => p.city.name === town);
  // The heading of a list: "Everything in Tokyo", "Tokyo Food".
  const listName = (p, kind) => (kind ? `${p.city.name} ${CATS[kind][0]}` : p === EVERY ? "All Places" : `Everything in ${p.city.name}`);
  // A chain is one entry with its shops near the plan, so it is in the area of each of them.
  const shopsOf = (id) => (place(id).branches || []).map(([name, at, hours, near, area], k) => ({ key: `${id}#${k}`, name, at, hours: hours || place(id).hours, near, area: area || place(id).area }));
  const actsOf = {}, mergedOf = {};
  // The entries of a page: a chain is one, with its locations in this city as its parts.
  function acts(p) {
    if (mergedOf[p.key]) return mergedOf[p.key];
    const out = [], groups = new Map();
    rawActs(p).forEach((it) => { const c = chainOf[it.place], k = `${c} ${it.cat}`; if (!c) return out.push(it); if (groups.has(k)) return groups.get(k).push(it); groups.set(k, [it]); out.push({ chain: c, k }); });
    // A chain with cafés and shops is one entry in each group. Its only shop, or only café, goes by its own name.
    const mixed = (c) => [...groups.keys()].filter((k) => k.startsWith(`${c} `)).length > 1;
    return (mergedOf[p.key] = out.map((it) => (!it.chain ? it : mixed(it.chain) && groups.get(it.k).length === 1 ? groups.get(it.k)[0] : joined(it.chain, groups.get(it.k)))));
  }
  // The location that is a must do, or in the schedule, stands for its chain.
  function joined(chain, all) {
    const parts = [...all].sort((a, b) => b.top - a.top || !!b.days.length - !!a.days.length), many = (k) => [...new Set(parts.flatMap((x) => x[k]))], days = [];
    parts.forEach((x) => x.days.forEach((d) => days.some((y) => y.p === d.p) || days.push({ ...d, id: x.place })));
    return { ...parts[0], chain, parts, areas: many("areas"), types: many("types"), top: parts.some((x) => x.top), days: days.sort((a, b) => pages.indexOf(a.p) - pages.indexOf(b.p)), text: "", near: [] };
  }
  const holds = (it, id) => it.place === id || !!it.parts?.some((x) => x.place === id), nameOf = (it) => (it.chain ? CHAINS[it.chain].name : place(it.place).name);
  // Every location of a chain, city by city.
  const TOWNS = [...new Set(cities.map((c) => c.name))];
  const sitesOf = (c) => TOWNS.map((town) => [town, listPages.filter((p) => p.city.name === town).flatMap((p) => rawActs(p).filter((it) => chainOf[it.place] === c)).flatMap((it) => { const q = place(it.place), shops = shopsOf(it.place);
    return shops.length ? shops.map((b) => ({ ...b, id: it.place, near: b.near ? [b.near] : [], href: branchSpot(it.place, b), site: q.site })) : [{ id: it.place, name: CHAINS[c].places[it.place] || q.name, area: q.area, at: q.at, hours: q.hours, note: it.text || q.about, near: it.near || [], href: spot(it.place), site: q.site, top: it.top, days: it.days }]; })]).filter(([, list]) => list.length);
  function rawActs({ key, city: { name: town }, view: { items: more } }) {
    if (actsOf[key]) return actsOf[key];
    if (key === EVERY.key) return (actsOf[key] = listPages.flatMap((p) => rawActs(p)));
    const all = new Map(), add = (id, must, p, i) => {
      if (owner[id].name !== town || !isThing(id) || place(id).errand) return;
      const it = all.get(id) || { place: id, area: place(id).area, areas: [...new Set([place(id).area, ...shopsOf(id).map((b) => b.area)])], cat: catOf(id), types: [typeOf(id)], series: seriesOf(id), top: false, days: [] };
      it.top ||= !!must; if (p && !it.days.some((d) => d.p === p)) it.days.push({ p, i });
      all.set(id, it);
    };
    dayPages.forEach((p) => p.view?.stops.forEach((s, i) => {
      add(s.place, false, p, i);
      stepsOf(s).forEach((x) => add(x.id, starStep(x), p, i));
      (s.extra || []).forEach(([id]) => add(id, false, p, i));
      (s.todo || []).forEach(([id, , , more]) => add(id, !more, p, i));
    }));
    more.forEach(({ place: id, top, text, near }) => { add(id, top); Object.assign(all.get(id) || {}, { text, near }); });
    return (actsOf[key] = [...all.values()]);
  }
  // The filters of a list. They combine, drive the list and the map, and ride in the address.
  const STATUS = [["must", "Must do"], ["planned", "In the schedule"], ["open", "Not planned"]], SORTS = [["", "Must do first"], ["area", "Area"], ["day", "Day"], ["name", "Name"]];
  const passes = (it, f) => (it.parts ? it.parts.some((x) => passes(x, f)) : fitsAll(it, f));
  const fitsAll = (it, f) => (!f.kind || it.cat === f.kind) && (!f.q || hitsOf(f.q).has(it.place)) && (!f.area || it.areas.some((a) => slug(a) === f.area)) && (!f.type || it.types.some((t) => slug(t) === f.type)) && (!f.series || it.series === f.series) && (!f.status || (f.status === "must" ? it.top : (f.status === "planned") === !!it.days.length));
  const areaRank = (it) => view.areas.indexOf(it.area), dayRank = (it) => (it.days[0] ? pages.indexOf(it.days[0].p) * 100 + it.days[0].i : 1e6);
  const byName = (a, b) => nameOf(a).localeCompare(nameOf(b));
  const ORDER = { "": (a, b) => b.top - a.top || !!b.days.length - !!a.days.length || areaRank(a) - areaRank(b) || byName(a, b), area: (a, b) => areaRank(a) - areaRank(b) || b.top - a.top || byName(a, b), day: (a, b) => dayRank(a) - dayRank(b) || b.top - a.top || byName(a, b), name: byName };
  // What a word finds in the list: names and kinds of places before their texts, and only the best matches.
  let hits = ["", new Set()];
  function hitsOf(q) {
    const k = `${page.key}|${q}`; if (hits[0] === k) return hits[1];
    const words = searchWords(q), all = rawActs(page).map((it) => { const p = place(it.place), head = ` ${plain(`${p.name} ${p.find || ""} ${p.ja || ""} ${it.areas.join(" ")} ${wordsOf(it.place)} ${[p.food || ""].flat().join(" ")}`)}`, rest = ` ${plain(`${it.text || ""} ${p.about || ""}`)}`; return [it.place, Math.max(...words.map((w) => { const a = score(head, w); return a < 9 ? a : 10 + score(rest, w); }))]; });
    const best = Math.min(18, ...all.map(([, n]) => n)); hits = [k, new Set(all.filter(([, n]) => !words.length || n === best).map(([id]) => id))]; return hits[1];
  }
  let listed = ["", []];
  function items() {
    if (!view) return []; if (isDay()) return view.stops;
    const k = page.key + query(); if (listed[0] !== k) listed = [k, acts(page).filter((it) => passes(it, filter)).sort(ORDER[filter.sort || ""])];
    return listed[1];
  }
  const query = () => { const q = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString(); return q ? `?${q}` : ""; };
  // Only values the page knows. Old links ride after a slash: #tokyo-alts/shinjuku or #tokyo-alts/capybara. kind: for an old link to a Food page.
  function readFilter(text, old, kind = "") {
    const q = new URLSearchParams(text || ""), f = Object.fromEntries(["kind", "q", "area", "type", "series", "status", "sort"].map((k) => [k, (q.get(k) || "").trim().slice(0, 60)]));
    if (old) { if (old === "one-piece-and-jump") f.type = "anime"; else if (OLD_TYPES[old] || NOW_AT[old]) f.type = old; else f.area = old; }
    f.kind ||= kind; const to = f.kind in CATS && typeList(f.kind).some((t) => slug(t) === f.type) ? null : NOW_AT[OLD_TYPES[f.type] || f.type]; if (to) { [f.kind, f.type = ""] = to; f.q ||= to[2] || ""; }
    if (!(f.kind in CATS)) f.kind = "";
    // Two areas in one, such as ginza-and-tsukiji, are now two: an old link opens the first.
    if (f.area.includes("-and-")) f.area = view.areas.map(slug).find((a) => a.startsWith(f.area.split("-and-")[0])) || "";
    if (!view.areas.some((a) => slug(a) === f.area)) f.area = "";
    if (!typeList(f.kind).some((t) => slug(t) === f.type)) f.type = "";
    if (f.type !== "anime-characters" || !SERIES.some(([k]) => k === f.series)) f.series = "";
    if (!STATUS.some(([k]) => k === f.status)) f.status = "";
    if (!SORTS.some(([k]) => k === f.sort)) f.sort = "";
    return f;
  }

  // Things to do inside a stop: six places at most, must do first, over all of its groups together. The rest of the area is one tap away.
  const sixes = new Map();
  function six(s) {
    if (!s?.todo?.length) return [];
    if (!sixes.has(s)) {
      let own = lettered(s);
      if (s.groups) { let from = 0; const rows = s.groups.map(([, n]) => own.slice(from, from += n)); own = rows[0].flatMap((_, k) => rows.map((r) => r[k])).concat(rows.flatMap((r) => r.slice(rows[0].length))).filter(Boolean); } // One of each group in turn.
      own = own.filter((t, k) => own.indexOf(t) === k).sort((a, b) => !!a.more - !!b.more);
      sixes.set(s, own.slice(0, Math.max(6, own.filter((t) => !t.more).length)));
    }
    return sixes.get(s);
  }
  // Where the walk to a place of a stop starts: the first place of its group, or the stop itself.
  function baseOf(s, id) { let k = (s.todo || []).findIndex((t) => t[0] === id); if (k < 0 || !s.groups) return s.place; return s.groups.find(([, n]) => (k -= n) < 0)?.[3] || s.place; }
  // Every place of an area, to do and to eat.
  const inArea = (town, a) => [listOf(town)].filter(Boolean).flatMap((p) => acts(p)).filter((it) => it.areas.includes(a)).map((it) => (it.chain ? joined(it.chain, it.parts.filter((x) => x.areas.includes(a))) : it));
  // Around a stop: up to 1 km, so a small town does not list what is across the mountain.
  const close = (s, id) => meters(id, s.place) < 1000 && !view?.skip?.includes(id);
  const seenIn = (seen, it) => (it.parts || [it]).some((x) => seen.has(x.place));
  // What to pick from on a free day. It never makes the view of its stop wider.
  const pickOf = (s) => (s.pick ? s.extra.map(([id, , text]) => ({ id, text, more: true })) : []);
  // The stop of a day that is free: its ideas are on the page and on the whole map.
  const freeAt = () => (isDay() ? view.stops.findIndex((s) => s.free) : -1);
  // The places of a stop with a dot of their own on the map: its steps, or without steps the places on its cards. Anything else shows only when it is chosen.
  function parts(s) {
    if (!s) return []; const seen = new Set(), steps = stepsOf(s).filter((x) => x.own).map((x) => ({ id: x.id, text: x.note }));
    if (steps.length) return [...steps, ...(s.appts ? six(s) : [])].filter((x) => !seen.has(x.id) && seen.add(x.id));
    return [...pickOf(s), ...(s.free ? lettered(s) : six(s))].filter((x) => areaStop(s) || meters(x.id, s.place) > 25);
  }
  // An area to wander: its places come in any order, so it has no lines, only icons.
  const loose = (s) => { if (!s) return false; if (s.appts) return true; if (trailOf(s).length) return false; return parts(s).reduce((g, t) => (g.some((x) => meters(x, t.id) < 25) ? g : [...g, t.id]), []).length >= 3; };
  // What an area to wander shows on the map: its own places first, then the rest of the area, must do before the others. b: one location of a chain.
  const wider = new Map();
  function spots(s) {
    if (!loose(s)) return parts(s); if (wider.has(s)) return wider.get(s);
    const own = parts(s), picks = new Set(pickOf(s).map((t) => t.id)), town = owner[s.place].name, areas = [...new Set([s.place, ...own.map((t) => t.id).filter((id) => !picks.has(id))].map((id) => place(id).area))], seen = new Set(own.map((t) => t.id)), out = own.map((t) => ({ ...t, at: spotAt(t.id) }));
    const rest = areas.flatMap((a) => inArea(town, a).flatMap((it) => it.parts || [it]).filter((it) => it.areas.includes(a) && (shopsOf(it.place).length || close(s, it.place))).map((it) => ({ it, a }))).sort((x, y) => y.it.top - x.it.top || !!y.it.days.length - !!x.it.days.length);
    rest.forEach(({ it, a }) => { const id = it.place; if (seen.has(id)) return; const shops = shopsOf(id); if (!shops.length) { seen.add(id); return out.push({ id, at: spotAt(id), text: it.text || place(id).about }); } shops.filter((b) => b.area === a).forEach((b) => out.push({ id, at: b.at, text: "", b: { ...b, href: branchSpot(id, b) } })); });
    wider.set(s, out); return out;
  }
  const textOf = (s, id) => [...lettered(s), ...parts(s), ...(s.extra || []).map(([x, , text]) => ({ id: x, text }))].find((x) => x.id === id)?.text || place(id).about;
  const core = (s) => parts(s).filter((x) => !x.more || meters(x.id, s.place) < 700); // A place farther off does not widen the view.
  // Google opens the page of the place by its name and its number, from google-places.js. A place that is not there opens by its position.
  const onGoogle = (key, at) => window.TRIP_GOOGLE[key] || [(at || place(key).at).join(",")];
  const mapsLink = (path, params) => `https://www.google.com/maps/${path}/?api=1&${new URLSearchParams(Object.entries(params).filter(([, v]) => v))}`;
  // The end of a trip can be a gate, or our own position when the place is a long street or a large area.
  const endOf = (key) => { const [,, end] = onGoogle(key); return end === 1 ? [place(key).at.join(",")] : onGoogle(end || key); };
  const spotLink = ([query, query_place_id]) => mapsLink("search", { query, query_place_id });
  const spot = (id) => spotLink(onGoogle(id)), branchSpot = (id, b) => spotLink(onGoogle(b.key, b.at));
  // "via" keeps a walk on the way it was chosen for.
  const route = (a, leg, b) => { const [origin, origin_place_id] = endOf(a), [destination, destination_place_id] = leg.to ? [leg.to.query] : endOf(b), [waypoints, waypoint_place_ids] = leg.via ? endOf(leg.via) : [];
    return mapsLink("dir", { origin, origin_place_id, destination, destination_place_id, waypoints, waypoint_place_ids, travelmode: { walk: "walking", train: "transit", bus: "transit", taxi: "driving", boat: "transit", lift: "transit", plane: "transit" }[leg.mode] }); };

  const sets = []; // Every photo set on the page, so a tap can open the right one.
  const keep = (list, name) => sets.push({ list, name }) - 1;
  const pic = (f, size) => `<img src="${esc(size ? f.src.replace("/500px-", `/${size}px-`) : f.src)}" ${size ? `onerror="this.onerror=null;this.src='${esc(f.src)}'"` : 'loading="lazy"'} alt="" ${f.focus ? `style="object-position:${esc(f.focus)}"` : ""}>`;
  const gmap = (id) => `<a class="ico" href="${esc(spot(id))}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(place(id).name)} in Google Maps"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.pin}"/></svg></a>`;
  const maps = (id) => `<a class="gm" href="${esc(spot(id))}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(place(id).name)} in Google Maps">${window.TRIP_KINDS.svg("place")}</a>`;
  // Maps and directions are icons only; the name shows on hover and to screen readers.
  const dirs = (href, name) => `<a class="gm" href="${esc(href)}" target="_blank" rel="noopener" title="Directions" aria-label="Directions${name ? ` to ${esc(name)}` : ""}">${window.TRIP_KINDS.svg("route")}</a>`;
  // A place without a photo of its own shows its logo or a name card, never the photo of another place.
  const nameCard = ({ color, logo, text, sub }) => `<span class="ncard ${logo ? "" : "dark"}" style="--c:${color};--long:${Math.max(1, ...String(text || "").split(" ").map((w) => w.length))}">${logo ? `<img src="${esc(logo)}" alt="">` : `<b>${esc(text)}</b>`}${sub ? `<small>${esc(sub)}</small>` : ""}</span>`;
  const face = (id) => (shots(id).length ? pic(shots(id)[0]) : nameCard(place(id).card || { color: "#3d4660", text: place(id).name }));
  const signLink = (id) => { const p = place(id), c = p.card && !shots(id).length && nameCard(p.card); return !c ? "" : p.site ? `<a class="signlink" href="${esc(p.site)}" target="_blank" rel="noopener" aria-label="Website of ${esc(p.name)}">${c}</a>` : `<span class="signlink">${c}</span>`; };
  // What it costs to enter a place, from prices.js: [cost, note].
  const costOf = (id) => { const c = window.TRIP_PRICES[id]; return Array.isArray(c) ? c : c ? [c] : []; };
  const nbsp = (t) => esc(t).replace(/(\d) (AM|PM)/g, "$1&nbsp;$2").replace(/(¥[\d,]+) \(/g, "$1&nbsp;(");
  // The rows of a card, only those that apply. Each value is one line or a list of lines of HTML-safe text.
  const factRows = (rows) => { const list = rows.map(([k, icon, x, html]) => [k, icon, [x || []].flat().filter(Boolean), html]).filter(([, , x]) => x.length); return !list.length ? "" : `<dl class="know">${list.map(([k, icon, x, html]) => `<div class="k${k}"><dt>${KINDS.svg(icon)}${k}</dt><dd>${html ? x.join("") : x.map((y) => `<p>${nbsp(y)}</p>`).join("")}</dd></div>`).join("")}</dl>`; };
  // How to book a restaurant: a line, or [line, name of the booking page, its address].
  const bookLine = (r) => { const [text, name, url] = [r].flat(); return `<p>${nbsp(text)}${url ? ` ${link(url, name, "out")}` : ""}</p>`; };
  // One cost line for a whole stop, from the prices of its places. A stop's own "cost" wins, and false means none.
  function costLine(s) {
    if (s.cost !== undefined) return s.cost || "";
    const ids = (list) => [...new Set(list)].filter((id) => id && costOf(id)[0]), planned = ids([s.out ? "" : s.place, ...stepsOf(s).filter((x) => x.own).map((x) => x.id), ...(s.extra || []).map(([id]) => id)]), more = ids((s.todo || []).map(([id]) => id)).filter((id) => !planned.includes(id));
    const all = [...planned, ...more], paid = all.filter((id) => costOf(id)[0] !== "Free");
    if (all.length === 1 && all[0] === s.place) return costOf(s.place).join(", ");
    if (!paid.length) return planned.length ? "Free" : "";
    const priced = paid.filter((id) => costOf(id)[0] !== "Paid entry"), other = paid.filter((id) => !priced.includes(id)), rest = all.length > paid.length && (s.steps || costOf(s.place)[0] === "Free");
    return [priced.map((id) => `${label(id)} ${costOf(id)[0].replace("From", "from")}`).join(", "), other.length && `Paid entry at ${other.map(label).join(", ").replace(/, ([^,]*)$/, " and $1")}`, rest && "Everything else is free"].filter(Boolean).map((x) => `${x}.`).join(" ");
  }
  // The hours of a stop: its own, or each place of its steps by name.
  function openLines(s) {
    const steps = stepsOf(s).filter((x) => x.own && place(x.id).hours).map((x) => x.id), ids = [...new Set([...(place(s.place).hours && !s.out ? [s.place] : []), ...steps])];
    return ids.map((id) => (ids.length === 1 && (id === s.place && !s.steps || (s.title.includes(label(id)) && !s.title.includes(" & "))) ? place(id).hours : `${label(id)} ${place(id).hours}`));
  }
  const thumb = (id) => { const list = shots(id); return list.length ? `<button type="button" class="enlarge" data-set="${keep(list, place(id).name)}" data-n="0" aria-label="Enlarge photo of ${esc(place(id).name)}">${pic(list[0])}</button>` : face(id); };
  const flagOf = (id) => (place(id).flagship ? '<em class="flag">Flagship</em>' : place(id).optional ? '<em class="optional">Optional</em>' : "");
  // One photo at a time: swipe, or use the arrows.
  function reel(list, name, told) {
    const n = keep(list, name);
    return `<div class="strip"><div class="reel">${list.map((f, i) => `<button type="button" data-set="${n}" data-n="${i}" aria-label="Enlarge photo ${i + 1} of ${list.length}, ${esc(name)}">${pic(f)}${told && f.note ? `<span class="told">${esc(f.note)}</span>` : ""}</button>`).join("")}</div>${list.length < 2 ? "" : `<button type="button" class="turn" data-turn="-1" aria-label="Previous photo" disabled>&#8249;</button><button type="button" class="turn" data-turn="1" aria-label="Next photo">&#8250;</button><span class="at">1 / ${list.length}</span>`}</div>`;
  }
  // Phone: space at the bottom of the map taken by the stop card and the Plan/Map switch.
  const covered = () => $("mapwrap").clientHeight - $("card").offsetTop;
  // b: one location of a chain, when it is not the place itself.
  // A click on the map: the card of that place, with its mark on the map and in the panel. stop: the stop it belongs to on a day page.
  function openPin(id, stop, b) { map.closePopup(); mark(id, true, b?.at); openCard(isDay() ? stop === undefined ? { id, b } : ofStop(id, stop, b) : { id, b, list: true }); }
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
    if (!v?.stops || v.focus === false) return null; if (v.focus) return v.stops.slice(0, v.focus);
    const far = (a, b) => map.distance(spotAt(a), spotAt(b)), all = v.stops.map((s) => s.place), size = (list) => Math.max(0, ...list.flatMap((a) => list.map((b) => far(a, b))));
    const whole = size([...hotels(v), ...all]), groups = [[v.stops[0]]];
    v.stops.slice(1).forEach((s, i) => (far(all[i], s.place) > whole / 4 ? groups.push([s]) : groups.at(-1).push(s)));
    const best = groups.find((g) => g.some((s) => s.place === v.hero)) || groups.reduce((a, b) => (b.length > a.length ? b : a));
    return whole > 12000 && whole > 2.5 * size(best.map((s) => s.place)) ? best : null;
  }
  const around = (list) => list.map((s) => homeOf(s));

  // An area to wander has no spot of its own: its number stands in the middle of its places.
  const areaStop = (s) => !!view.hub && !!s.todo?.length;
  const homeOf = (s) => { if (!areaStop(s)) return spotAt(s.place); const c = L.latLngBounds(six(s).map((t) => spotAt(t.id))).getCenter(); return [c.lat, c.lng]; };
  // A stop of several places, one after the other, starts at one and ends at another: in and out say where.
  const inOf = (s) => s.in || s.place, outOf = (s) => s.out || s.place, wayKey = (s, to) => s.next?.route || `${outOf(s)}>${inOf(to)}`;
  // The path between two steps, along the way we came if only that one is known.
  // The way on foot to a place on a card, from the saved paths.
  const pathTo = (s, id) => { const a = view.hub && areaStop(s) ? "hub" : baseOf(s, id), p = window.TRIP_PATHS?.[`${a}>${id}`] || routes[`${a}>${id}`]?.flatMap((x) => x.pts); return p ? [a === "hub" ? view.hub.at : spotAt(a), ...p, spotAt(id)] : a === "hub" || a === id ? null : pathOf(a, id); };
  const pathOf = (a, b) => { const p = routes[`${a}>${b}`]?.flatMap((x) => x.pts) || routes[`${b}>${a}`]?.flatMap((x) => x.pts).reverse(); return p && [spotAt(a), ...p, spotAt(b)]; };
  // The way a returning step takes: back through every place since the first visit.
  function wayBack(s, k) {
    const list = stepsOf(s).filter((x) => x.own), n = list.findIndex((x) => x.k === k), start = list.findIndex((x) => x.id === list[n].id), ids = list.slice(start, n).map((x) => x.id).reverse();
    return ids.slice(1).flatMap((id, j) => pathOf(ids[j], id) || [spotAt(ids[j]), spotAt(id)]);
  }
  // A set path: two or more steps with a place, one after the other, such as Meiji Shrine. Only these take the arrows. Appointments and lists do not.
  const trailOf = (s) => { const t = s.steps ? stepsOf(s).filter((x) => x.own) : []; return t.length > 1 ? t : []; };
  const stepWay = (s, n) => { const t = trailOf(s); return !t[n] || !n ? null : pathOf(t[n - 1].id, t[n].id) || (t[n].back ? wayBack(s, t[n].k) : null); };
  const routes = window.TRIP_ROUTES || {}, sideLine = L.layerGroup(), pickLine = L.layerGroup().addTo(map);
  let stopPins = [], legs = [], startLeg = null, stepAt = null, stations = []; // stepAt: the chosen step inside the chosen stop.
  // Stop i of the day. -1 is the hotel in the morning: it has no row and no number, only its way to the first stop.
  const stopAt = (i) => (i < 0 ? view?.start : items()[i]), legAt = (i) => (i < 0 ? startLeg : legs[i]);
  // What comes after stop i. After the last stop that is the hotel at night, or where the flight lands, on a day that has a "finish": no row and no number, only the way there.
  const nextOf = (i) => items()[i + 1] || (isDay() && i === items().length - 1 ? view.finish : undefined);
  const hotels = (v) => [...new Set([v.start, v.finish].filter(Boolean).map((s) => s.place))];
  // The way from stop i to the next one: train lines in their own color along the track, walks along the streets.
  // Every way starts at one pin and ends at the other. What a saved route leaves out, such as the walk from a station, is filled in here.
  function legOf(i) {
    const s = stopAt(i), to = nextOf(i), mode = s?.next?.mode;
    if (!to || !mode) return null;
    const a = spotAt(outOf(s)), b = spotAt(inOf(to)), key = wayKey(s, to), known = routes[key], color = tone(s.place);
    if (mode === "plane") return { mode, segs: [{ kind: "plane", color, pts: s.next.via ? [...arc(a, s.next.via), ...arc(s.next.via, b).slice(1)] : arc(a, b) }] };
    if (!known) return { mode, segs: [{ kind: mode, color, pts: [a, b] }] };
    if (mode === "walk") return { mode, segs: [{ kind: mode, color, pts: [a, ...known.flatMap((k) => k.pts), b] }] };
    const segs = [], feet = window.TRIP_FEET?.[key] || {}, ride = s.next.ride, named = ride?.length === known.length ? ride.map((x, j) => [x[2], ride[j + 1]?.[2] || s.next.off]) : window.TRIP_STATIONS?.[key] || []; let from = a;
    const foot = (p, q, way = []) => { if (map.distance(p, q) > 1) segs.push({ kind: "walk", color, pts: [p, ...way, q], tiny: map.distance(p, q) < 260 }); };
    known.forEach((k, j) => { foot(from, k.pts[0], feet[j || "from"]); segs.push({ kind: k.mode || (k.color ? "train" : mode), name: k.line, color: k.color || color, pts: k.pts, ends: named[j] }); from = k.pts.at(-1); });
    foot(from, b, feet.to);
    return { mode, segs };
  }
  const DASH = { walk: "1 10", taxi: "12 9", bus: "12 9", boat: "12 9", lift: "12 9" };
  // A route is a wide soft band of its color, a white edge and the line. Every dash moves the way we go, as long as the animation is on.
  // way: the stop it leaves from, so that the ways of the chosen stop can stand out.
  function trace(pts, color, kind, layer, weight = 6, way) {
    const all = [], line = (o) => all.push(L.polyline(pts, { interactive: false, ...o }).addTo(layer)), foot = kind === "walk";
    traced.push({ pts, layer, way, all });
    if (!foot) line({ color, weight: weight + 14, opacity: .28 });
    line({ color: "#fff", weight: weight + 4, opacity: foot ? .8 : 1 });
    line({ color, weight, opacity: 1, dashArray: DASH[kind], className: DASH[kind] ? `flow ${foot ? "steps" : "dashes"}` : "" });
    if (kind === "train") line({ color: "#fff", weight: 2.2, opacity: .6, dashArray: "8 26", className: "flow" });
  }
  // A point part of the way along a line, by distance.
  function along(pts, t) {
    const d = pts.map((p, i) => (i ? map.distance(p, pts[i - 1]) : 0)), sum = d.reduce((x, y) => x + y, 0);
    let left = sum * Math.max(0, Math.min(1, t));
    for (let i = 1; i < pts.length; i++) { if (left <= d[i] && d[i]) { const f = left / d[i]; return [0, 1].map((k) => pts[i - 1][k] + (pts[i][k] - pts[i - 1][k]) * f); } left -= d[i]; }
    return pts.at(-1);
  }
  // Minutes on foot stand beside their line. placeTags finds the free spot for each and hides those without one.
  let tags = [], traced = [];
  const walkTag = (pts, text, way) => tags.push({ pts, way, m: L.marker(pts[0], { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="wt off">${esc(text)}</div>` }), interactive: false, keyboard: false, zIndexOffset: 300 }).addTo(lines) });

  const SAME = 3; // Meters: only places at the same address share one pin. The others part as soon as there is room.
  function drawMap(move = true) {
    stopCam(); map.closePopup(); [pins, lines, sideLine, pickLine, nearPins].forEach((l) => l.clearLayers()); drawInns(); stopPins = []; legs = []; startLeg = null; tags = []; traced = []; rider = null; onWay = null; stepAt = null; stations = [];
    const least = view?.focus === false ? 0 : 5;
    if (map.getZoom() < least) map.setView(city?.at || firstPlace, least, { animate: false }); // Leaflet would glide there and undo the framing below.
    map.setMinZoom(least);
    if (!view) { zoomButtons(); return app.classList.contains("wide") ? showDay(homeDay()) : drawTripMap(move); }
    if (!isDay()) return drawActs(move);
    const list = items(), here = new Map(), start = view.start, homes = hotels(view);
    // Stops at the same spot share one pin, such as "2, 7".
    list.forEach((s, i) => here.set(s.place, [...(here.get(s.place) || []), i]));
    homes.forEach((id) => here.has(id) || here.set(id, [])); // The hotel in the morning and at night: a house, no number.
    here.forEach((idx, id) => {
      const home = homes.includes(id), spot = idx.length ? homeOf(list[idx[0]]) : spotAt(id), m = pin(spot, idx.map((i) => i + 1).join(", "), "spot", place(id).name, 0).addTo(pins);
      const own = { m, id, idx, home, air: view.finish?.air && view.finish.place === id, at: spot, group: null };
      m.on("click", () => {
        if (own.group?.length > 1) { at = ""; zoomButtons(); return frame(own.group.map((p) => p.at)); }
        if (!idx.length) return openPin(id);
        const i = idx[(idx.indexOf(selected) + 1) % idx.length]; select(i, true); if (!areaStop(list[i]) && hasCard(i)) openCard({ stop: i });
      });
      m.getElement().style.setProperty("--accent", tone(id)); stopPins.push(own);
    });
    legs = list.map((s, i) => legOf(i)); startLeg = start ? legOf(-1) : null;
    [...(start ? [-1] : []), ...list.keys()].forEach((i) => {
      const l = legAt(i); l?.segs.forEach((s) => trace(s.pts, s.color, s.kind, lines, 6, i));
      if (l?.mode === "walk") walkTag(l.segs[0].pts, stopAt(i).next.min, i);
    });
    // Where we get on, change or get off. The names show with the stop or the way they belong to.
    [...(start ? [-1] : []), ...list.keys()].forEach((i) => legAt(i)?.segs.forEach((g) => g.ends?.forEach((name, end) => {
      const [title, change] = [name].flat(1), at = change || (end ? g.pts.at(-1) : g.pts[0]), text = stationName(title); if (!text) return; // A change in the middle of a way brings its own place.
      const same = stations.find((x) => x.text === text && map.distance(x.at, at) < 700); if (same) return same.ways.push(i);
      stations.push({ text, at, ways: [i], m: L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="stn off"><i></i><span>${esc(text)}</span></div>` }), interactive: false, keyboard: false, zIndexOffset: 200 }).addTo(pins) });
    })));
    // A dot for each place of a stop, all in one color. "onpin": the place under the number has only its name.
    const dot = (group, i) => {
      const [t] = group, name = label(t.id), s = list[i];
      const m = L.marker(spotAt(t.id), { riseOnHover: true, title: "", alt: place(t.id).name, zIndexOffset: 600, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin todo ${!areaStop(s) && meters(t.id, s.place) < 25 ? "onpin" : ""}"><i></i><span><b>${esc(name)}${group.length > 1 && !trailOf(s).some((x) => x.id === t.id) ? ` +${group.length - 1}` : ""}</b></span></div>` }) })
        .on("click", () => (group.length > 1 ? listPopup(group.map((x) => x.id), i) : openPin(t.id, i))).addTo(pins), el = m.getElement();
      el.style.setProperty("--accent", tone(s.place)); el.setAttribute("aria-label", group.map((x) => place(x.id).name).join(", ")); el.dataset.places = group.map((x) => x.id).join(" "); el.firstChild.dataset.of = i;
    };
    const shared = (all) => all.reduce((g, t) => { const same = g.find((x) => meters(x[0].id, t.id) < SAME); if (same) same.push(t); else g.push([t]); return g; }, []);
    // An area to wander has an icon for each place instead, the same as on its card. The one under the number is the number.
    const sign = (group, i) => {
      const [t] = group, s = list[i], mine = group.some((x) => parts(s).some((y) => y.id === x.id)), names = group.map((x) => (x.b ? `${place(x.id).name}, ${x.b.name}` : place(x.id).name)), k = KINDS.place(t.id);
      const m = L.marker(t.at, { riseOnHover: true, title: "", alt: names[0], zIndexOffset: 600, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin todo kindpin ${mine ? "" : "around"}">${k.icon}<em ${group.length > 1 ? "" : "hidden"}>${group.length}</em><span><b>${esc(names[0])}${group.length > 1 ? ` +${group.length - 1}` : ""}</b></span></div>` }) })
        .on("click", () => (group.length + el.under.length > 1 ? listPopup([...group, ...el.under].map((x) => x.id), i, t.at) : openPin(t.id, i, t.b))).addTo(pins), el = m.getElement();
      el.style.setProperty("--accent", tone(s.place)); el.setAttribute("aria-label", `${k.what}: ${names.join(", ")}`); el.dataset.places = group.map((x) => x.id).join(" "); el.firstChild.dataset.of = i; Object.assign(el, { group, under: [] }); // under: neighbors without room for a pin of their own yet.
    };
    const near = (all) => all.reduce((g, t) => { const same = g.find((x) => map.distance(x[0].at, t.at) < SAME); if (same) same.push(t); else g.push([t]); return g; }, []);
    list.forEach((s, i) => { if (loose(s)) near(spots(s).filter((t) => areaStop(s) || map.distance(t.at, homeOf(s)) >= SAME)).forEach((g) => sign(g, i)); else shared(parts(s)).forEach((g) => dot(g, i)); });
    // The path inside a stop, from step to step. An area in any order has none.
    list.forEach((s, i) => { if (!loose(s)) trailOf(s).forEach((x, n) => { const p = !x.back && stepWay(s, n); if (p) trace(p, tone(s.place), "walk", sideLine, 6, `in${i}`); }); });
    paintPins();
    if (move) camNow();
    respread(); zoomButtons();
  }
  // "Haneda Airport Terminal 3" is "Haneda Station" on the map.
  const STATIONS = { "Haneda Airport Terminal 3": "Haneda Station", "Toriimae (next to Ikoma)": "Toriimae Station", "Shitennoji-mae Yuhigaoka": "Shitennoji-mae", "Hakone Yuryo": "", "Tokyo DisneySea": "DisneySea Station" };
  const stationName = (n) => STATIONS[n] ?? `${n} Station`;
  function paintPins() {
    const marked = !isDay() ? [selected] : wayOn !== null ? [wayOn, wayOn + 1] : [selected ?? 0]; // A direction marks both of its ends.
    stopPins.forEach((p) => { const on = (p.group || [p]).some((q) => marked.some((i) => q.idx.includes(i))); p.m.getElement().firstChild.classList.toggle("on", on); p.m.getElement().firstChild.classList.toggle("faint", !on && isDay() && selected !== null && at === "part"); p.m.setZIndexOffset(on ? 1000 : 0); });
  }
  // With a stop chosen, the way there and the way on stand out and the others fade.
  let wayOn = null; // The direction that is chosen. Then its row is marked and the stop is not.
  let onWay = null; // The way being shown on its own.
  // An area without a set order has no lines at all. While the traveler rides in or out, the way still shows.
  const calm = () => isDay() && at === "part" && onWay === null && selected !== null && loose(items()[selected]);
  const shownWay = (way) => calm() ? stepAt === null && typeof way === "number" && $("map").classList.contains("moving") && (way === selected - 1 || way === selected) : way === undefined || (typeof way === "string" ? way === `in${selected}` && at === "part" && onWay === null : onWay !== null ? way === onWay : selected === null || at === "whole" || way === selected - 1 || way === selected);
  // The whole day is only numbers and routes. Names of places, stations and minutes wait for a chosen stop or way.
  const closeUp = () => isDay() && (onWay !== null || (selected !== null && at === "part"));
  function aimWays() {
    const none = calm(); // Faded elsewhere, gone altogether in an area without a set order.
    traced.forEach(({ way, all }) => { const off = !shownWay(way), side = none || typeof way === "string"; all.forEach((l) => { const c = l.getElement()?.classList; c?.toggle("gone", off && side); c?.toggle("dim", off && !side); }); });
  }
  // Such an area shows no train lines either, so no legend.
  let wasCalm = false;
  function hushTrains() {
    const on = calm(); if (on === wasCalm) return;
    wasCalm = on; transit?.show(!on); $("legend").hidden = on || !$("legend").innerHTML;
  }
  // Only the places of one stop are on the map, never those of the stop before.
  const ownPins = (i) => document.querySelectorAll("#map .pin.todo[data-of]").forEach((e) => e.classList.toggle("gone", +e.dataset.of !== i));
  // Options show only at their own stop, close in. Far out, pins that would cover each other become one, such as "2, 3".
  const HOUSE = `<svg class="house" viewBox="0 0 24 24" role="img" aria-label="Hotel"><path d="M12 3 2.500 11.500h2.700V20a1 1 0 0 0 1 1H10v-6h4v6h3.800a1 1 0 0 0 1-1v-8.500h2.700z"/></svg>`;
  function tidy() {
    const of = at === "part" ? selected : freeAt(), open = isDay() && of !== null && of >= 0 && spots(items()[of]).length > 0; // Never by zoom or drag: the places stay until another stop or "All stops" is chosen.
    ownPins(open ? of : -1); hushTrains(); $("map").classList.toggle("ideas", open && at !== "part");
    $("map").classList.toggle("opts", open); $("map").classList.toggle("far", map.getZoom() < 13);
    sideLine.addTo(map);
    const groups = [];
    stopPins.forEach((p) => {
      p.group = null; p.spot = map.latLngToContainerPoint(p.at);
      const g = groups.find((x) => x[0].spot.distanceTo(p.spot) < 27); if (g) g.push(p); else groups.push([p]);
    });
    groups.forEach((g) => g.forEach((p, k) => {
      const nums = [...new Set(g.flatMap((q) => q.idx))].sort((x, y) => x - y).map((n) => n + 1), run = nums.length > 2 && nums.at(-1) - nums[0] === nums.length - 1;
      const el = p.m.getElement().firstChild; p.group = g; const inn = g.every((q) => q.air || !q.home || innOf(q.id)); el.classList.toggle("gone", k > 0 || (!nums.length && inn && !g.some((q) => q.air))); // The hotel has its own house.
      if (!k) { const home = g.some((q) => q.home); el.classList.toggle("home", home && !nums.length); el.innerHTML = (home ? (g.some((q) => q.air) ? KINDS.svg(TRAVEL.plane).replace("<svg", '<svg data-air') : inn ? "" : HOUSE) : "") + (run ? `${nums[0]}-${nums.at(-1)}` : nums.join(", ")); }
    }));
    paintPins(); aimWays();
  }
  const over = (p, q, gap = 4) => Math.max(0, Math.min(p.right, q.right) - Math.max(p.left, q.left) + gap) * Math.max(0, Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) + gap);
  const CONTROLS = "#dayside:not([hidden]), #dock, #ridebtn, #tall:not([hidden]), #sunbtn:not([hidden]), #convert, #zoomto:not([hidden]), #legend:not([hidden]), #near:not([hidden]), #here, .leaflet-control-zoom, #step, #card, #info";
  const rects = (what) => [...document.querySelectorAll(what)].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  // ---------- hotels ----------
  // Every map shows where we sleep: a day the hotels it starts from or comes back to, a list those of its city. A hotel outside the view waits at the edge, on its side, with the distance.
  const innPins = L.layerGroup().addTo(map), innEdge = $("map").parentElement.appendChild(Object.assign(document.createElement("div"), { id: "innedge" }));
  let inns = [];
  const innOf = (id) => window.TRIP_HOTELS.find((h) => h.home === id);
  const innsHere = (v) => (v ? [...new Set([...hotels(v), ...v.stops.map((s) => s.place)].map(innOf).filter(Boolean))] : !view ? [] : window.TRIP_HOTELS.filter((h) => page === EVERY || (h.home === "namba") === !/^tokyo/.test(city.id)));
  function drawInns(v = isDay() ? view : null) { // v: the day that a wide home page shows
    innPins.clearLayers(); innEdge.replaceChildren(); if (noMap) { inns = []; return; }
    inns = innsHere(v).map((h) => {
      if (v) [["#fff", 7, .85], [h.color, 4, 1]].forEach(([color, weight, opacity], k) => L.polyline(h.walk, { color, weight, opacity, interactive: false, lineCap: "round", dashArray: k ? "1 8" : null }).addTo(innPins));
      const m = pin(h.at, `${HOUSE}<span>${esc(h.name)}</span>`, "inn", h.full, 900).addTo(innPins), el = m.getElement();
      el.style.setProperty("--accent", h.color); el.firstChild.style.setProperty("--accent", h.color);
      m.on("click", () => L.popup({ offset: [0, -10], minWidth: 236 }).setLatLng(h.at).setContent(`<b>${esc(h.full)}</b><br>${esc(h.dates)}<br><a href="${esc(mapsLink("search", { query: h.full }))}" target="_blank" rel="noopener">Open in Google Maps</a>`).openOn(map));
      const chip = innEdge.appendChild(document.createElement("button")); chip.type = "button"; chip.hidden = true; chip.style.setProperty("--accent", h.color); chip.innerHTML = `<i></i>${HOUSE}<b>${esc(h.name)}</b><em></em>`;
      chip.addEventListener("click", () => { const c = map.getCenter(), v = fit([innFrom() || [c.lat, c.lng], h.at], 16); lookAt(v); });
      return { h, pin: el.firstChild, chip };
    });
  }
  // The distance counts from the chosen place, else from the middle of the map.
  const innFrom = () => { const s = view && selected !== null && items()[selected]; return s && !(isDay() && at !== "part") ? isDay() ? homeOf(s) : spotAt(s.place) : null; };
  const milesTo = (h) => { const mi = map.distance(innFrom() || map.getCenter(), h.at) / 1609.34; return `${mi < 10 ? mi.toFixed(1) : Math.round(mi)} mi`; };
  let buttons = [], buttonsAt = -1e9; // Read a few times a second at most: the map moves in every frame.
  const FAR = 100000; // Meters: from the next city a hotel says nothing.
  function edgeInns() {
    if (!inns.length) return; const size = map.getSize(), small = phone.matches, low = small ? covered() : 0, mid = L.point(size.x / 2, (size.y - low) / 2), box = $("map").getBoundingClientRect(), now = performance.now(); if (now - buttonsAt > 250) { buttons = rects(CONTROLS); buttonsAt = now; } const taken = [...buttons];
    inns.forEach(({ h, chip }) => {
      const q = map.latLngToContainerPoint(h.at), out = q.x < 6 || q.y < 6 || q.x > size.x - 6 || q.y > size.y - low - 6;
      chip.hidden = !out || map.distance(map.getCenter(), h.at) > FAR; if (chip.hidden) return;
      chip.lastChild.textContent = milesTo(h); const w = chip.offsetWidth / 2 + 10, t = chip.offsetHeight / 2 + 10, d = q.subtract(mid), k = Math.min((mid.x - w) / Math.max(1, Math.abs(d.x)), (mid.y - t) / Math.max(1, Math.abs(d.y))), p = mid.add(d.multiplyBy(k));
      const side = (mid.x - w) / Math.max(1, Math.abs(d.x)) <= (mid.y - t) / Math.max(1, Math.abs(d.y)), at = (o, n) => (side ? L.point(p.x - Math.sign(d.x) * n, p.y + o) : L.point(p.x + o, p.y - Math.sign(d.y) * n)), rect = (c) => ({ left: box.left + c.x - w + 8, right: box.left + c.x + w - 8, top: box.top + c.y - t + 8, bottom: box.top + c.y + t - 8 });
      const fits = (c) => c.x >= w - 1 && c.x <= size.x - w + 1 && c.y >= t - 1 && c.y <= size.y - low - t + 1 && !taken.some((b) => over(rect(c), b)); // Along the edge, or in from it, to the nearest free spot.
      let spot = p; for (let o = 0; o < 600; o += 12) { const c = [at(o, 0), at(-o, 0), at(0, o)].find(fits); if (c) { spot = c; break; } }
      taken.push(rect(spot)); chip.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -50%)`; chip.firstChild.style.rotate = `${Math.atan2(q.y - spot.y, q.x - spot.x)}rad`;
      chip.setAttribute("aria-label", `${h.full}, ${chip.lastChild.textContent} away. Show it on the map`);
    });
  }
  // The house steps aside for a pin on the same spot, and its name takes a side that covers nothing.
  function placeInns() {
    const box = $("map").getBoundingClientRect(), sel = innFrom(), blocks = rects(`#map .pin:not(.gone):not(.inn):not(.todo), #map .pin.kindpin:not(.gone):not(.mute), ${CONTROLS}`);
    inns.forEach(({ h, pin: el }) => {
      const name = el.querySelector("span"), was = el.style.transition; el.style.transition = "none"; name.innerHTML = `${esc(h.name)}${sel ? `<em>${milesTo(h)}</em>` : ""}`;
      const free = (r) => !blocks.some((b) => over(r, b, 1)), put = ([x, y]) => { el.style.setProperty("--x", `${x}px`); el.style.setProperty("--y", `${y}px`); return el.getBoundingClientRect(); };
      const steps = [[0, 0], ...[26, 40].flatMap((n) => [[0, -n], [n, 0], [-n, 0], [0, n], [n * .75, -n * .75], [-n * .75, -n * .75]])]; if (!steps.some((s) => free(put(s)))) put([0, 0]);
      blocks.push(el.getBoundingClientRect());
      const side = ["east", "west", "north", "south"].find((s) => { el.dataset.side = s; const r = name.getBoundingClientRect(); return r.left > box.left + 4 && r.right < box.right - 4 && r.top > box.top + 4 && r.bottom < box.bottom - 4 && free(r); });
      if (side) blocks.push(name.getBoundingClientRect()); else el.dataset.side = "none"; el.style.transition = was;
    });
    edgeInns();
  }
  map.on("move", edgeInns);
  // Does the line from a to b touch the box? Liang-Barsky clipping.
  const cuts = (a, b, r) => { let lo = 0, hi = 1; const dx = b.x - a.x, dy = b.y - a.y; for (const [p, q] of [[-dx, a.x - r.left], [dx, r.right - a.x], [-dy, a.y - r.top], [dy, r.bottom - a.y]]) { if (!p) { if (q < 0) return false; } else { const t = q / p; if (p < 0) lo = Math.max(lo, t); else hi = Math.min(hi, t); if (lo > hi) return false; } } return true; };
  const drawn = () => traced.filter((t) => map.hasLayer(t.layer) && shownWay(t.way)).map((t) => t.pts.map((p) => map.latLngToContainerPoint(p)));
  // Every name may sit above, below, right or left of its dot. Take the sides with the least overlap; a name that still covers something is hidden.
  function spread() {
    nearPins.clearLayers(); tidy();
    const box = $("map").getBoundingClientRect(), fixed = rects(`#map .pin.spot:not(.gone), #map .ends span, ${CONTROLS}`), blocks = [...fixed];
    if ($("map").classList.contains("opts")) {
      const SIDES = ["", "low", "east", "west"], dotsOf = [...document.querySelectorAll("#map .pin.todo:not(.gone):not(.alt):not(.kindpin)")], paths = drawn();
      const onLine = (r) => { const q = { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top }; return paths.some((path) => path.some((b, i) => i && cuts(path[i - 1], b, q))); };
      const put = (e, c, dx = 0) => { e.classList.remove("low", "east", "west"); if (c) e.classList.add(c); e.style.setProperty("--dx", `${dx}px`); };
      dotsOf.forEach((e) => { e.classList.remove("mute"); put(e, ""); });
      const named = dotsOf, els = named.slice(0, 8); named.slice(8).forEach((e) => e.classList.add("mute"));
      const dots = dotsOf.map((e) => e.querySelector("i").getBoundingClientRect()); blocks.push(...dots);
      const boxes = els.map((e) => SIDES.map((c, k) => {
        put(e, c); const name = e.querySelector("span"); let r = name.getBoundingClientRect(), dx = 0;
        // A name above or below its dot slides sideways at the edge of the map, so it is never cut.
        if (k < 2) { const most = r.width / 2 - 14, want = Math.max(0, box.left + 5 - r.left) - Math.max(0, r.right - box.right + 5); dx = Math.max(-most, Math.min(most, want)); if (dx) { put(e, c, dx); r = name.getBoundingClientRect(); } }
        const out = Math.max(0, box.left - r.left) + Math.max(0, r.right - box.right) + Math.max(0, box.top - r.top) + Math.max(0, r.bottom - box.bottom);
        return { r, dx, cost: k * 30 + out * 40 + (onLine(r) ? 400 : 0) + fixed.concat(dots.filter((_, m) => m !== dotsOf.indexOf(e))).reduce((t, b) => t + over(r, b), 0) };
      }));
      let best = null;
      const walk = (n, sides, cost) => {
        if (best && cost >= best.cost) return;
        if (n === els.length) { best = { sides, cost }; return; }
        SIDES.forEach((_, k) => walk(n + 1, [...sides, k], cost + boxes[n][k].cost + sides.reduce((t, s, m) => t + over(boxes[n][k].r, boxes[m][s].r), 0)));
      };
      walk(0, [], 0);
      els.forEach((e, n) => {
        const r = boxes[n][best.sides[n]].r, hit = blocks.some((b) => b !== dots[dotsOf.indexOf(e)] && over(r, b, 0) > 12) || r.left < box.left + 2 || r.right > box.right - 2 || r.top < box.top + 2 || r.bottom > box.bottom - 2;
        put(e, SIDES[best.sides[n]], boxes[n][best.sides[n]].dx); e.classList.toggle("mute", hit); if (!hit) blocks.push(r);
      });
    }
    if (calm()) placeSigns(box, fixed);
    placeStations(box, blocks); placeTags(box, blocks); drawNear();
  }
  // ---------- places around the stops, by kind ----------
  // Every place of our lists once per location. The stops of the day are left out, and so is what an open stop already shows.
  let spotsNear = null;
  function drawNear() {
    nearPins.clearLayers(); if (!isDay() || !nearOn.size || noMap) return;
    spotsNear ||= listPages.flatMap((p) => rawActs(p)).flatMap((it) => { const shops = shopsOf(it.place); return shops.length ? shops.map((b) => ({ id: it.place, cat: it.cat, at: b.at, b: { ...b, href: branchSpot(it.place, b) } })) : [{ id: it.place, cat: it.cat, at: spotAt(it.place) }]; });
    const z = map.getZoom(), size = map.getSize(), mine = new Set([...items().flatMap((s) => [s.place, ...stepsOf(s).map((x) => x.id)]), ...[...document.querySelectorAll("#map .pin.todo:not(.gone):not(.kindpin):not(.alt), #map .pin.kindpin:not(.gone):not(.mute)")].flatMap((e) => (e.parentElement.dataset.places || "").split(" "))]);
    const groups = [];
    spotsNear.forEach((d) => { if (!nearOn.has(d.cat) || mine.has(d.id)) return; const s = map.latLngToContainerPoint(d.at); if (s.x < -30 || s.y < -30 || s.x > size.x + 30 || s.y > size.y + 30) return; const q = map.project(d.at, z), g = groups.find((x) => x.q.distanceTo(q) < (z >= 18 ? 30 : 40)); if (g) g.all.push(d); else groups.push({ q, all: [d] }); });
    // A pin that would lie under a stop moves to its side.
    const area = $("map").getBoundingClientRect(), stopsAt = rects("#map .pin.spot:not(.gone)").map((r) => L.point((r.left + r.right) / 2 - area.left, (r.top + r.bottom) / 2 - area.top));
    const beside = (at) => { const s = map.latLngToContainerPoint(at), o = stopsAt.find((p) => p.distanceTo(s) < 28); if (!o) return at; const d = s.subtract(o), n = Math.hypot(d.x, d.y); return map.containerPointToLatLng(o.add(n < 3 ? [21, -21] : d.multiplyBy(30 / n))); };
    const names = [];
    groups.forEach(({ all }) => {
      const cats = [...new Set(all.map((d) => d.cat))], color = cats.length > 1 ? "#48484a" : CATS[cats[0]][2], one = all.length === 1 && all[0], b = L.latLngBounds(all.map((d) => d.at)), ids = [...new Set(all.map((d) => d.id))];
      const m = pin(beside(one ? one.at : b.getCenter()), one ? `${KINDS.place(one.id).icon}<span>${esc(label(one.id))}</span>` : String(all.length), `nearby ${one ? "" : "many"}`, one ? `${place(one.id).name}${one.b ? `, ${one.b.name}` : ""}` : `${all.length} places`, -3000).addTo(nearPins);
      m.getElement().style.setProperty("--accent", color);
      if (one) { names.push(m.getElement().querySelector("span")); return m.on("click", () => openPin(one.id, undefined, one.b)); }
      m.on("click", () => { if (map.distance(b.getNorthWest(), b.getSouthEast()) < 3 || z >= CLOSEST) return listPopup(ids, undefined, all[0].at); const v = fit(all.map((d) => d.at), CLOSEST); lookAt({ c: v.c, z: Math.max(v.z, Math.min(CLOSEST, z + 1)) }); });
    });
    // Close in, a name shows where it covers nothing.
    if (z < 15.5) return; const box = $("map").getBoundingClientRect(), blocks = rects(`#map .pin:not(.gone), #map .pin.todo:not(.gone):not(.mute) span, ${CONTROLS}`);
    names.forEach((e) => { e.classList.add("show"); const r = e.getBoundingClientRect(); if (r.left < box.left + 4 || r.right > box.right - 4 || blocks.some((b) => over(r, b, 2))) e.classList.remove("show"); else blocks.push(r); });
  }
  // The map goes somewhere while the chosen stop stays the chosen one.
  function lookAt(v) {
    map.closePopup(); stopCam(); const from = camRaw(); if (at === "whole") at = "here";
    setCam(v); zoomButtons(); if (quiet()) return respread(); const to = camRaw(); setRaw(from); fly(from, to);
  }
  // Where we are now, on this device only. The browser asks for it, and only after a press.
  let sayTimer = 0;
  const say = (text) => { clearTimeout(sayTimer); $("heresay").textContent = text; $("heresay").hidden = !text; if (text) sayTimer = setTimeout(() => say(""), 7000); };
  const NO_PLACE = { 1: "Location is turned off for this page. Allow it in the browser settings, then press the button again.", 2: "Your location could not be found. Try again in the open.", 3: "Finding your location took too long. Press the button to try again." };
  $("here").addEventListener("click", () => {
    if (!navigator.geolocation) return say("This browser cannot share a location."); say("Finding your location");
    navigator.geolocation.getCurrentPosition(({ coords: c }) => {
      const p = [c.latitude, c.longitude < 0 ? c.longitude + 360 : c.longitude]; say(""); herePin.clearLayers();
      L.circle(p, { radius: c.accuracy, interactive: false, stroke: false, fillColor: "#1a73e8", fillOpacity: .14 }).addTo(herePin);
      L.marker(p, { interactive: false, keyboard: false, zIndexOffset: 1500, alt: "You are here", icon: L.divIcon({ className: "", iconSize: [0, 0], html: '<div class="medot" role="img" aria-label="You are here"></div>' }) }).addTo(herePin);
      lookAt({ c: point(p), z: Math.max(15.5, Math.min(18, map.getZoom())) });
    }, (e) => say(NO_PLACE[e.code] || NO_PLACE[2]), { enableHighAccuracy: true, timeout: 15000, maximumAge: 20000 });
  });
  // The icons of an area never touch: each has 44 px to itself, close in 34, so a finger hits the right one. The most important come first, more as the map zooms in.
  // A place next door that has no room counts on the pin of its neighbor, until the map is close enough for both.
  function placeSigns(box, fixed) {
    const taken = [], signs = [...document.querySelectorAll("#map .pin.kindpin:not(.gone)")], near = map.getZoom() >= 18, APART = near ? 34 : 44, most = near ? 99 : Math.round((box.width < 480 ? 9 : 14) * 2 ** Math.max(0, 1.5 * (map.getZoom() - viewAt(selected).z)));
    signs.forEach((e) => { e.parentElement.under = []; });
    signs.forEach((e) => {
      const p = e.parentElement.getBoundingClientRect(), x = p.left, y = p.top, off = x < box.left + 17 || x > box.right - 17 || y < box.top + 17 || y > box.bottom - 17;
      const hit = taken.length >= most || taken.some((q) => Math.abs(q.x - x) < APART && Math.abs(q.y - y) < APART) || fixed.some((r) => x > r.left - 17 && x < r.right + 17 && y > r.top - 17 && y < r.bottom + 17);
      e.classList.toggle("mute", !off && hit); if (off) return; if (!hit) return taken.push({ x, y, el: e.parentElement });
      const own = e.parentElement.group, by = taken.find((q) => Math.abs(q.x - x) < APART && Math.abs(q.y - y) < APART && map.distance(q.el.group[0].at, own[0].at) < 30); if (by) by.el.under.push(...own);
    });
    signs.forEach((e) => { const n = e.parentElement.group.length + e.parentElement.under.length, em = e.querySelector("em"); em.textContent = n; em.hidden = n < 2; });
  }
  // A station name stands on the side with room. Without room only its circle shows, and under a pin nothing.
  function placeStations(box, blocks) {
    const paths = drawn();
    stations.forEach(({ m, ways }) => {
      const el = m.getElement().firstChild; el.className = "stn off"; if (!closeUp() || !ways.some(shownWay)) return;
      el.className = "stn"; const c = el.firstChild.getBoundingClientRect(); if (c.left < box.left || c.right > box.right || c.top < box.top || c.bottom > box.bottom || blocks.some((b) => over(c, b, 0) > 0)) { el.className = "stn off"; return; }
      let best = null;
      ["east", "west", "low", "up"].forEach((side, k) => { el.className = `stn ${side}`; const r = el.lastChild.getBoundingClientRect(), q = { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top }; if (r.left < box.left + 4 || r.right > box.right - 4 || r.top < box.top + 4 || r.bottom > box.bottom - 4 || blocks.some((b) => over(r, b, 2) > 0)) return; const cost = k + (paths.some((path) => path.some((b, i) => i && cuts(path[i - 1], b, q))) ? 10 : 0); if (!best || cost < best.cost) best = { side, cost, r }; });
      el.className = `stn ${best ? best.side : "mute"}`; blocks.push(c); if (best) blocks.push(best.r);
    });
  }
  function placeTags(box, blocks) {
    const paths = drawn(), size = map.getSize();
    const taken = blocks.map((r) => ({ left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top }));
    // Names of stations, streets and places in the map picture itself. The picture is larger than the map box, hence the offset.
    const gl = english?.getMaplibreMap?.(), names = gl?.isStyleLoaded?.() ? gl.getStyle().layers.filter((l) => l.type === "symbol").map((l) => l.id) : [], off = names.length && gl.getContainer().getBoundingClientRect();
    const named = (r) => { if (!names.length) return false; const x = box.left - off.left, y = box.top - off.top; return gl.queryRenderedFeatures([[r.left + x + 2, r.top + y + 2], [r.right + x - 2, r.bottom + y - 2]], { layers: names }).length > 0; };
    tags.forEach(({ m, pts, way }) => {
      const el = m.getElement().firstChild; if (!closeUp() || !shownWay(way)) return el.classList.add("off"); el.classList.remove("off"); const w = el.offsetWidth, h = el.offsetHeight, px = pts.map((p) => map.latLngToContainerPoint(p));
      el.classList.add("off"); if (!w || px.slice(1).reduce((n, p, i) => n + p.distanceTo(px[i]), 0) < 34) return;
      for (const t of [.5, .4, .6, .3, .7, .2, .8]) for (const gap of [9, 16]) for (const side of [1, -1]) {
        const p = map.latLngToContainerPoint(along(pts, t)), q = map.latLngToContainerPoint(along(pts, Math.min(1, t + .04))), o = map.latLngToContainerPoint(along(pts, Math.max(0, t - .04))), len = Math.hypot(q.x - o.x, q.y - o.y) || 1, nx = -(q.y - o.y) / len * side, ny = (q.x - o.x) / len * side;
        const d = gap + Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2, x = p.x + nx * d, y = p.y + ny * d, r = { left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 }, wide = { left: r.left - 7, right: r.right + 7, top: r.top - 7, bottom: r.bottom + 7 };
        if (r.left < 4 || r.top < 4 || r.right > size.x - 4 || r.bottom > size.y - 4 || taken.some((b) => over(r, b, 3)) || paths.some((path) => path.some((b, i) => i && cuts(path[i - 1], b, wide))) || named(r)) continue;
        m.setLatLng(map.containerPointToLatLng([x, y])); el.classList.remove("off"); taken.push(r); return;
      }
    });
  }
  let settle = 0;
  const redraw = () => { if (view) (isDay() ? spread : drawClusters)(); placeInns(); };
  const respread = tidyMap = () => { const run = redraw; run(); clearTimeout(settle); settle = setTimeout(run, 500); }; // Once more when a fold has settled.
  // While the plan scrolls the map moves on every frame, so tidying up waits for a pause.
  // One zoom ends with two events and tidies up once.
  let calmAt = 0;
  map.on("zoomend moveend resize", () => { clearTimeout(calmAt); calmAt = setTimeout(() => { riding = false; redraw(); }, riding ? 140 : 0); });
  // The chosen thing to do is marked on both sides. From the map, the plan moves to it.
  function mark(id, move, at = id && spotAt(id)) {
    if (view && !isDay()) return;
    pickLine.clearLayers(); traced = traced.filter((t) => t.layer !== pickLine);
    if (id) {
      stepAt = null; const s = items()[selected], way = s && !loose(s) && pathTo(s, id); if (way) trace(way, KEY, "walk", pickLine, 6);
      // A place that has no dot, such as an alternative, gets an open ring as long as it is chosen.
      if (![...document.querySelectorAll("#map [data-places]")].some((e) => !e.firstChild.classList.contains("gone") && e.dataset.places.split(" ").includes(id))) L.marker(at, { interactive: false, keyboard: false, zIndexOffset: 900, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin todo alt"><i></i></div>` }) }).addTo(pickLine);
    }
    document.querySelectorAll("#map [data-places]").forEach((e) => { const p = e.querySelector(".pin"); p.classList.remove("here"); p.classList.toggle("pick", !!id && e.dataset.places.split(" ").includes(id)); });
    detail.querySelectorAll("li").forEach((e) => { const on = !!id && e.dataset.tile === id; e.classList.toggle("pick", on); if (on && move && !phone.matches) e.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" }); });
  }
  map.on("popupclose click", () => mark(null));
  // Several places at one spot, such as the stores of one floor: a list to choose from. stop: the stop they belong to on a day page.
  function listPopup(ids, stop, spot = spotAt(ids[0])) {
    const small = phone.matches;
    L.popup({ offset: [0, -8], minWidth: 240, maxWidth: 260, autoPanPaddingTopLeft: [12, 62], autoPanPaddingBottomRight: [12, small ? covered() + 10 : 72] }).setLatLng(spot)
      .setContent(`<b>${ids.length} places here</b><ul class="same">${ids.map((id) => `<li><button type="button" data-same="${id}" ${stop === undefined ? "" : `data-stop="${stop}"`}>${KINDS.place(id).icon}<span>${esc(place(id).name)}</span></button></li>`).join("")}</ul>`).openOn(map);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-same]"); if (!b) return;
    const id = b.dataset.same;
    if (isDay()) openPin(id, b.dataset.stop === undefined ? undefined : +b.dataset.stop);
    else { select(items().findIndex((it) => holds(it, id)), "pin"); openPin(id); }
  });

  // ---------- the map of a list ----------
  // Places close together on the screen become one circle with a plain count. A tap goes in until they come apart.
  let clustered = "";
  // The part of the city with most of the places. Yokohama or Mt Fuji would shrink it to a few pixels.
  function dense(list) {
    if (page === EVERY) return list;
    if (usedFilters() || filter.q) { const close = list.filter((it) => map.distance(spotAt(it.place), city.at) < 11000); return close.length ? close : list; }
    const mid = (k) => list.map((it) => spotAt(it.place)[k]).sort((a, b) => a - b)[list.length >> 1], near = list.filter((it) => map.distance(spotAt(it.place), [mid(0), mid(1)]) < 8000);
    return near.length > list.length / 3 ? near : list;
  }
  // Where an entry is on the map. A chain has a pin for each of its locations in this city, only in the chosen area.
  const pointsOf = (it) => { const all = it.chain && ((page === EVERY ? sitesOf(it.chain).flatMap(([, b]) => b) : sitesOf(it.chain).find(([t]) => t === page.city.name)?.[1]) || []).filter((b) => !filter.area || slug(b.area) === filter.area); return all?.length ? all : [{ id: it.place, at: spotAt(it.place) }]; };
  const near15 = (pts) => { if (page === EVERY) return pts; const close = pts.filter((p) => map.distance(p, city.at) < 15000); return close.length ? close : pts; }; // Yokohama would shrink the city.
  function drawActs(move) {
    const list = items(), sel = list[selected];
    clustered = ""; at = "part";
    if (move) { map.invalidateSize(false); setCam(list.length ? fit(sel ? near15(pointsOf(sel).map((x) => x.at)) : dense(list).map((it) => spotAt(it.place)), 16) : { c: point(city.at), z: 12 }); }
    respread(); zoomButtons();
  }
  function drawClusters() {
    const list = items(), z = map.getZoom(), k = `${page.key}${query()}|${selected}|${z}`; if (k === clustered) return;
    clustered = k; pins.clearLayers(); $("map").classList.remove("opts", "far");
    const groups = [];
    const dots = list.flatMap((it, i) => pointsOf(it).map((b) => ({ ...b, i })));
    dots.forEach((d) => { const q = map.project(d.at, z), g = d.i !== selected && groups.find((x) => !x.all.some((y) => y.i === selected) && x.q.distanceTo(q) < (z >= 18 ? 34 : 44)); if (g) g.all.push(d); else groups.push({ q, all: [d] }); });
    const names = [], open = (d) => { if (d.i !== selected) select(d.i, "pin"); openPin(d.id, undefined, d); };
    groups.forEach(({ all }) => {
      const on = all.some((d) => d.i === selected);
      if (all.length === 1) {
        const [d] = all, it = list[d.i], m = pin(d.at, `${KINDS.place(d.id).icon}<span>${esc(it.chain && (on || place(d.id).branches) ? d.name : label(d.id))}</span>`, `act ${on ? "on" : ""}`, "", on ? 1000 : 100).addTo(pins);
        m.on("click", () => open(d)); names.push([on, m.getElement().querySelector("span")]); return;
      }
      const spots = all.map((d) => d.at), b = L.latLngBounds(spots), ids = [...new Set(all.map((d) => d.id))];
      pin(b.getCenter(), String(all.length), `clus ${all.length > 9 ? "big" : ""}`, `${all.length} places`, 200).addTo(pins).on("click", () => {
        if (map.distance(b.getNorthWest(), b.getSouthEast()) < 3 || z >= CLOSEST) return listPopup(ids);
        const v = fit(spots, CLOSEST); see({ c: v.c, z: Math.max(v.z, Math.min(CLOSEST, z + 1)) }, "part");
      });
    });
    // Names of single places show close in, as long as they cover nothing.
    const box = $("map").getBoundingClientRect(), blocks = rects(`#map .pin, ${CONTROLS}`);
    names.sort((a, b) => b[0] - a[0]).forEach(([on, e]) => { e.classList.add("show"); const r = e.getBoundingClientRect(), hit = !on && ((z < 14.5 && list.length > 12) || r.left < box.left + 4 || r.right > box.right - 4 || blocks.some((b) => over(r, b, 2))); if (hit) e.classList.remove("show"); else blocks.push(r); });
  }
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
  // What the second button says: one stop, or the area or city of several.
  function partName(part) {
    const areas = Array.isArray(part) ? [...new Set(part.map((s) => place(s.place).area))] : [];
    return areas.length === 1 ? (new Set(part.map((s) => s.place)).size > 1 && areas[0]) || shortName(part[0]) : areas.length ? view.trip || owner[view.hero].name : part ? shortName(part) : "";
  }
  // The row over the map: with too little room the kinds of places show only their icon. The longest name of the day decides, so the row does not change from stop to stop.
  function fitTools() {
    const row = $("tools"), part = $("part"), now = part.textContent, gone = part.hidden; if (!isDay() || !row.clientWidth) return;
    row.classList.remove("icons"); let need = $("near").scrollWidth;
    part.hidden = false; if (!$("zoomto").hidden) need += 14 + Math.max(...[focusOf(view), ...items()].map(partName).map((t) => { part.textContent = t; return $("zoomto").scrollWidth; }));
    part.textContent = now; part.hidden = gone; const small = need > row.clientWidth; row.classList.toggle("icons", small);
    $("near").querySelectorAll("button").forEach((b) => { b.title = small ? b.textContent : ""; });
    $("zoomto").scrollLeft = at === "part" ? 999 : 0;
  }
  new ResizeObserver(fitTools).observe($("tools"));
  function zoomButtons() {
    $("zoomto").hidden = !isDay() || view.focus === false; $("near").hidden = !isDay();
    if ($("zoomto").hidden) return fitTools();
    const part = items()[selected] || focusOf(view);
    $("part").hidden = !part; $("part").textContent = partName(part);
    $("whole").setAttribute("aria-pressed", at === "whole"); $("part").setAttribute("aria-pressed", at === "part"); fitTools();
  }
  // The camera is one path through the day: position 0 is the first stop, 1 the second, and between them it rides along.
  const soft = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
  const pads = () => { const y = map.getSize().y, small = phone.matches; return { side: small ? 48 : 70, top: y < 400 ? 60 : 96, low: small ? covered() + 46 : y < 400 ? 100 : 118 }; };
  function fit(pts, most = 16) {
    const p = pads(), b = L.latLngBounds(pts);
    const zoom = Math.min(most, map.getBoundsZoom(b, false, L.point(p.side * 2, p.top + p.low)));
    return { c: map.project(b.getCenter(), 0), z: Math.max(map.getMinZoom(), zoom) };
  }
  const point = (p) => map.project(L.latLng(p), 0);
  // One spot in the middle of the free part of the map, as close in as the other points allow.
  function centered(spot, pts, most = 17) {
    const p = pads(), size = map.getSize(), c = point(spot), off = pts.map((q) => point(q).subtract(c)), wide = Math.max(1e-9, ...off.map((q) => Math.abs(q.x))), high = Math.max(1e-9, ...off.map((q) => Math.abs(q.y)));
    return { c, z: Math.max(map.getMinZoom(), Math.min(most, Math.log2(Math.max(40, size.x / 2 - p.side) / wide), Math.log2(Math.max(40, (size.y - p.top - p.low) / 2) / high))) };
  }
  // From one view to another so that the target stays put on screen while zooming.
  function blend(a, b, t) {
    const z = a.z + (b.z - a.z) * t, k = Math.abs(a.z - b.z) < .05 ? 1 - t : (2 ** -z - 2 ** -b.z) / (2 ** -a.z - 2 ** -b.z);
    return { z, c: b.c.add(a.c.subtract(b.c).multiplyBy(k)) };
  }
  const wide = () => { const l = [startLeg, ...legs].filter(Boolean); return fit([...hotels(view).map(spotAt), ...items().map((s) => spotAt(s.place)), ...(items()[freeAt()] ? parts(items()[freeAt()]).map((x) => spotAt(x.id)) : []), ...l.flatMap((x) => x.segs.flatMap((s) => s.pts))]); };
  // A day with a long ride opens on the part that matters. "All stops" still shows everything.
  const opening = () => { const f = focusOf(view); return f ? fit(around(f)) : wide(); };
  function viewAt(i) {
    const s = items()[i];
    // The number of the stop is in the middle. Its places set how close; one that is only an option never pushes the map far out.
    if (loose(s)) { const v = fit([homeOf(s), ...core(s).map((t) => spotAt(t.id))], 18.5); return { ...v, z: v.z - .25 }; } // All of the area, clear of the buttons at the edges.
    if (areaStop(s)) return centered(homeOf(s), six(s).map((t) => spotAt(t.id)), 16.5);
    if (core(s).length) { const all = centered(spotAt(s.place), core(s).map((t) => spotAt(t.id))), must = core(s).filter((t) => !t.more), z = must.length ? centered(spotAt(s.place), must.map((t) => spotAt(t.id))).z : 17; return { c: all.c, z: Math.max(all.z, Math.min(z, 15.4)) }; }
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
    map.setView(c, zoom, { animate: false }); drawNow();
    if (!v.here) { rider?.remove(); rider = null; return; }
    const kind = v.seg.kind in ICONS ? v.seg.kind : "walk";
    if (!rider) rider = L.marker(v.here, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: '<div class="rider"></div>' }), interactive: false, keyboard: false, zIndexOffset: 2000 }).addTo(map);
    rider.setLatLng(v.here); const el = rider.getElement().firstChild;
    if (el.dataset.kind !== kind + v.seg.color) { el.dataset.kind = kind + v.seg.color; el.style.background = v.seg.color; el.innerHTML = icon(kind); }
  }
  const stopCam = () => { cancelAnimationFrame(ride); ride = 0; $("map").classList.remove("moving"); rider?.remove(); rider = null; };
  const mapSeen = () => !noMap && (!phone.matches || app.dataset.show === "map");
  // Where the map belongs right now: the whole day at the top of the plan, else the stop being read.
  function camNow() {
    if (!isDay() || !legs.length) return;
    map.invalidateSize(false); stopCam();
    at = selected === null && !focusOf(view) ? "whole" : "part"; setCam(selected === null ? opening() : viewAt(selected)); respread(); zoomButtons();
  }
  function glide(to, ms, path) {
    if (quiet() || noMap) return;
    const t0 = performance.now(); $("map").classList.add("moving");
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); riding = true; setCam(t < 1 ? path(soft(t)) : to); if (t < 1) ride = requestAnimationFrame(step); else { ride = 0; riding = false; $("map").classList.remove("moving"); respread(); } };
    ride = requestAnimationFrame(step);
  }
  // An arrow moves the map to its new place in one short flight. Everything is set at its end first, so the last press always wins and nothing waits in a line.
  // Taps on a pin, a stop or a search result do not come through here: they stay instant.
  let flown = 0;
  function byArrow(run) { // At the first or the last stop the arrow can leave the day.
    if (isDay() && (selected === 0 || selected === items().length - 1)) return turn(() => arrowed(run)); arrowed(run);
  }
  function arrowed(run) {
    markWay(null);
    const seen = mapSeen() && !quiet(), from = seen && camRaw(), midway = ride > 0, day = page, was = selected ?? -1, stepWas = stepAt;
    rail.classList.toggle("hop", !still.matches); clearTimeout(flown); flown = setTimeout(() => rail.classList.remove("hop"), 500);
    run();
    if (!seen || !mapSeen()) return;
    const to = camRaw(), now = selected ?? -1, fresh = page !== day && now === 0 && pages.indexOf(page) > pages.indexOf(day), i = fresh ? -1 : Math.min(now, was); // fresh: into the next day, which starts at its hotel.
    const leg = isDay() && (fresh || (page === day && Math.abs(now - was) === 1)) && legAt(i);
    if (!leg) return fly(from, to, midway);
    // The last step of a stop can be a short walk from where the way starts.
    const s = stopAt(i), end = !fresh && (now < was ? stepAt : stepWas) !== null ? trailOf(s).at(-1).id : outOf(s), lead = end !== outOf(s) && (pathOf(end, outOf(s)) || [spotAt(end), spotAt(outOf(s))]);
    setRaw(from); rideTo(to, lead ? { ...leg, segs: [{ kind: "walk", color: tone(end), pts: lead }, ...leg.segs] } : leg, !fresh && now < was, fresh);
  }
  // An arrow to the next or the previous stop takes the traveler along the way between them, and the camera goes with it: out until the way fits, along, and in again.
  function rideTo(b, leg, back, fresh) {
    const a = camRaw(), pts = leg.segs.flatMap((s) => s.pts), all = fit(pts, 17), z = Math.min(a.z, b.z, all.z), p = pads(), shift = (v) => ({ z: v.z, c: v.c.subtract([0, (p.low - p.top) / 2 / 2 ** v.z]) }), from = shift(a), to = shift(b);
    const far = pts.slice(1).reduce((n, q, k) => n + map.distance(q, pts[k]), 0), ms = fresh ? 800 : far > 40000 ? 1500 : leg.mode === "walk" ? 1150 : 1350, t0 = performance.now();
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - t0) / ms)); riding = true;
      if (t >= 1) { setRaw(b); rider?.remove(); rider = null; ride = 0; riding = false; $("map").classList.remove("moving"); return respread(); }
      const go = soft((t - .1) / .8), k = back ? 1 - go : go, here = along(pts, k), mid = { z, c: all.c.add(point(here)).divideBy(2) };
      setCam({ ...(t < .34 ? blend(from, mid, soft(t / .34)) : t < .66 ? mid : blend(mid, to, soft((t - .66) / .34))), here, seg: segAt(leg, k) });
      ride = requestAnimationFrame(step);
    };
    cancelAnimationFrame(ride); $("map").classList.add("moving"); if (stepAt === null) aimWays(); step(t0);
  }
  const camRaw = () => ({ c: map.project(map.getCenter(), 0), z: map.getZoom() });
  const setRaw = (v) => { map.setView(map.unproject(v.c.multiplyBy(2 ** v.z), v.z), v.z, { animate: false }); drawNow(); };
  const drawNow = () => { if (ride) english?.getMaplibreMap()?.redraw(); }; // In a flight the background is drawn in the same frame as the pins.
  // Out, across and in again, on the smoothest path between two views (van Wijk and Nuij, the one Leaflet uses too).
  function fly(a, b, midway) {
    const size = map.getSize(), full = Math.max(size.x, size.y), za = Math.max(map.getMinZoom(), a.z), far = b.c.distanceTo(a.c), w0 = full / 2 ** za, w1 = full / 2 ** b.z;
    if (far * 2 ** b.z < 2 && Math.abs(za - b.z) < .02) return;
    const R = 1.42, d = Math.max(far, 1e-9), bend = (end) => { const t = (w1 * w1 - w0 * w0 + (end ? -1 : 1) * R ** 4 * d * d) / (2 * (end ? w1 : w0) * R * R * d), q = Math.sqrt(t * t + 1) - t; return q < 1e-9 ? -18 : Math.log(q); };
    const r0 = bend(false), way = (bend(true) - r0) / R, ms = Math.min(L.CRS.EPSG3857.distance(map.unproject(a.c, 0), map.unproject(b.c, 0)) > 40000 ? 700 : 520, 260 + Math.abs(way) * 55), t0 = performance.now();
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - t0) / ms)), s = (midway ? 1 - (1 - t) ** 3 : soft(t)) * way;
      riding = true;
      if (t >= 1) { setRaw(b); ride = 0; riding = false; $("map").classList.remove("moving"); return respread(); }
      const w = w0 * Math.cosh(r0) / Math.cosh(r0 + R * s), u = w0 * (Math.cosh(r0) * Math.tanh(r0 + R * s) - Math.sinh(r0)) / (R * R);
      setRaw({ z: Math.max(map.getMinZoom(), Math.log2(full / w)), c: a.c.add(b.c.subtract(a.c).multiplyBy(u / d)) });
      ride = requestAnimationFrame(step);
    };
    cancelAnimationFrame(ride); $("map").classList.add("moving"); step(t0);
  }
  // Every other jump on the map is instant: numbered pins and the plan.
  function see(view, name) { map.closePopup(); onWay = null; if (stepAt !== null) leaveStep(); stopCam(); map.invalidateSize(false); at = name; setCam(view); respread(); zoomButtons(); }
  const travel = (i) => { if (mapSeen()) see(viewAt(i), "part"); };
  // A click on a way between two stops shows all of it. The traveler goes along it once; that is the only animation of the map.
  function playLeg(i) {
    const leg = legAt(i), pts = leg ? leg.segs.flatMap((s) => s.pts) : [spotAt(outOf(stopAt(i))), spotAt(inOf(nextOf(i)))], all = fit(pts, 17);
    see(all, "way"); onWay = i; respread();
    if (leg) glide(all, leg.mode === "walk" ? 1300 : 1700, (t) => ({ ...all, here: along(pts, t), seg: segAt(leg, t) }));
  }
  const zoomTo = (which) => see(which === "whole" ? wide() : items()[selected] ? viewAt(selected) : fit(around(focusOf(view))), which);
  // The two zoom buttons glide.
  function glideTo(which) { const seen = mapSeen() && !quiet(), from = seen && camRaw(), midway = ride > 0; zoomTo(which); if (seen) { const to = camRaw(); setRaw(from); fly(from, to, midway); } }
  // A hand on the map takes over until the plan moves again.
  ["pointerdown", "wheel"].forEach((k) => $("map").addEventListener(k, () => { if (ride) stopCam(); riding = false; }, { passive: true }));
  $("whole").addEventListener("click", () => glideTo("whole")); $("part").addEventListener("click", () => glideTo("part"));
  // The overview map, on a narrow screen: one pin per city we sleep in. fitTrip also frames the day on the wide home page.
  const fitTrip = (pts, low) => { map.invalidateSize(false); map.fitBounds(L.latLngBounds(pts), { paddingTopLeft: [64, 70], paddingBottomRight: [64, low], maxZoom: 15, animate: false }); };
  function drawTripMap(move) {
    // Two cities close together: the northern label moves up on phones, so neither is covered.
    const towns = stays.filter((c) => stays.find((o) => o.name === c.name) === c), pinOf = (c) => towns.find((o) => o.name === c.name);
    const lift = (c) => towns.some((o) => o !== c && o.at[0] < c.at[0] && Math.hypot(o.at[0] - c.at[0], o.at[1] - c.at[1]) < 1);
    towns.forEach((c) => { const m = pin(c.at, esc(c.name), lift(c) ? "up" : "", c.name, 0).on("click", () => smooth(dayPages.find((p) => p.city === c).key)).addTo(pins); m.getElement()?.style.setProperty("--accent", c.color); });
    stays.slice(1).map((c, i) => [stays[i], c]).map((two) => two.map(pinOf)).filter(([x, y]) => x !== y).forEach(([x, y]) => L.polyline([x.at, y.at], { className: "cityline", weight: 4, opacity: .55, interactive: false }).addTo(lines));
    if (move) frame(towns.map((c) => c.at));
  }
  // With "calm" on, the map stays still if everything is already in view at a useful zoom. slow: seconds to glide there.
  function frame(pts, calm, slow) {
    map.invalidateSize(false);
    const size = map.getSize(), b = L.latLngBounds(pts), small = phone.matches;
    // On a phone, keep clear of the buttons at the top and the stop card at the bottom.
    const side = !view && small ? 66 : small || size.y < 400 ? (view?.hub && at === "part" ? 58 : 34) : view?.hub && at === "part" ? 76 : 60, top = small ? 100 : size.y < 400 ? 60 : 104, low = small ? covered() + 26 : side + 40;
    if (calm) {
      const seen = pts.every((p) => { const q = map.latLngToContainerPoint(p); return q.x > 30 && q.y > (small ? 54 : 30) && q.x < size.x - 30 && q.y < size.y - (small ? covered() + 16 : 70); });
      const want = Math.min(16, map.getBoundsZoom(b, false, L.point(side * 2, top + low)));
      if (seen && Math.abs(want - map.getZoom()) <= 1) return;
    }
    map[slow && !still.matches ? "flyToBounds" : "fitBounds"](b, { paddingTopLeft: [side, top], paddingBottomRight: [side, low], maxZoom: 16, ...(slow && !still.matches ? { animate: true, duration: slow } : { animate: false }) });
  }

  // ---------- the plan of a day ----------
  const img = (id) => face(id);
  const badge = (i) => `<span class="num">${i + 1}</span>`;
  const link = (href, text, cls = "") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const GLOBE = window.TRIP_ICONS.language;
  const site = (href, name) => (href ? `<a class="site" href="${esc(href)}" target="_blank" rel="noopener" aria-label="Website of ${esc(name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GLOBE}"/></svg>Website</a>` : "");
  const web = (href, name) => (href ? `<a class="gm web" href="${esc(href)}" target="_blank" rel="noopener" title="Website" aria-label="Website of ${esc(name)}"><svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${GLOBE}"/></svg></a>` : "");
  // The same links with words, for the opened part of a narrow row.
  const pill = (href, text, glyph) => `<a class="site" href="${esc(href)}" target="_blank" rel="noopener">${KINDS.svg(glyph)}${text}</a>`;
  const mapPill = (attr) => `<button type="button" class="site" ${attr}>${KINDS.svg("map")}Show on map</button>`;
  // What a row leaves out: the times, how long and where on a narrow plan, only the area on a wide one.
  const facts = (list, buttons = "") => { const f = list.filter(Boolean); return `${f.length ? `<p class="facts">${f.map((x) => `<span>${x}</span>`).join("")}</p>` : ""}${buttons ? `<div class="acts">${buttons}</div>` : ""}`; };
  // The few days that start before breakfast places open: when to eat first.
  const eatHtml = (s) => (s.eat ? `<p class="eat"><span class="time">${esc(s.eat[0]).replace(/(\d) (AM|PM)/, "$1&nbsp;$2")}</span>${KINDS.svg("ramen_dining")}<b>${esc(s.eat[1])}</b></p>` : "");
  // Stops that are only about getting around need no story of their place.
  const CHORE = /^(arrive|back|bullet|check|drop|fuji bus|leave|pack|pick|rest|slow)/i;
  // Arrivals, stations and trains: no photo and no text about the place.
  const moves = (s) => ["train", "bus", "flight"].includes(s.kind || KINDS.place(s.place).key) || /^(arrive|back|bullet) /i.test(s.title);
  // When a trip starts: its set "leave", else when the stop before it ends.
  const goAt = (s, next) => (s.departs ? tools.minutes(s.time) : tools.minutes(s.next?.leave) ?? tools.end(s, next));
  // The stop before a timed ticket, a train or a flight says when to go.
  function leaveBy(s, next) {
    if (!next?.fixed) return "";
    const n = goAt(s, next);
    return n === null ? "" : `<span class="by">Leave by ${tools.clock(n)}</span>`;
  }
  // Which line, where to get on, where to change. The sixth part of a ride says when it leaves and what it costs.
  // The main way, then a wavy line and the other way, each with its own directions. "of" in n.alt: only the start, the end or the first ride of a trip has two ways.
  const twoWays = (n, main, a, b) => { const x = n.alt, from = x.from || a, to = x.to || b, row = (w) => `<div class="wayto">${KINDS.svg(TRAVEL[w.mode])}<div><b>${esc(w.line)} <em>${esc(w.min)}</em></b>${[w.how, w.cost].filter(Boolean).map((t) => `<small>${nbsp(t)}</small>`).join("")}</div>${dirs(route(from, { mode: w.mode, via: w.via }, to), `${onGoogle(to)[0].split(",")[0]}${w.mode === "walk" ? ", on foot" : `, by ${w.line}`}`)}</div>`;
    return `<div class="ways">${row(main)}<div class="orway"><span>or</span></div>${row(x)}</div>`; };
  const onFoot = (n, line, min) => ({ mode: "walk", line, min, how: n.alt.why, via: n.via });
  // The arrival is always worked out from the leaving time, so it can never differ from the row.
  const arrival = (s, next) => { const a = goAt(s, next), d = tools.travel(s.next.min), to = tools.minutes(next?.time); if (a === null || d === null) return ""; return `${tools.clock(a + d)}${to - a - d >= 10 ? `, ${tools.span(to - a - d)} early` : ""}`; };
  const rideHtml = (n, calm, arrive) => { const min = (t) => (t ? `<em>${esc(t)}</em>` : ""), swap = (k) => (Array.isArray(n.change) ? n.change[k - 1] : n.change); const first = n.alt?.of === "first"; return `<ol class="ride">${first ? `<li style="--line:${n.ride[0][1]}"><b>Leave ${esc(n.leaves)}</b>${twoWays(n, { mode: n.mode, line: n.ride[0][0], ...n.alt.main })}</li>` : n.start ? `<li class="foot"><b>Leave ${esc(n.leaves || "hotel")}</b>${n.alt?.of === "start" ? twoWays(n, onFoot(n, `Walk to ${n.ride[0][2]} Station`, n.start)) : `<span>Walk to ${esc(n.ride[0][2])} Station${min(n.start)}</span>`}</li>` : ""}${n.ride.map(([line, color, from, to, long, more], k) => first && !k ? "" : `<li style="--line:${color}"><b>${k ? "Transfer" : "Get on"} at ${esc(from)}</b>${k && swap(k) ? `<span>${esc(swap(k))} ${calm ? "between rides" : "to transfer"}</span>` : ""}<span><i>${esc(line)}</i>toward ${esc(to)}${min(long)}${Array.isArray(n.fun) && n.fun.includes(k) ? FUN : ""}</span>${more ? `<span>${nbsp(more)}</span>` : ""}</li>`).join("")}${n.foot ? `<li class="foot"><b>Get off at ${esc(n.off)}</b>${n.alt?.of === "foot" ? twoWays(n, onFoot(n, `Walk to ${n.goal}`, n.foot)) : `<span>Walk to ${esc(n.goal || "the hotel")}${min(n.foot)}${typeof n.fun === "string" ? FUN : ""}</span>`}</li><li class="off"><b>${esc((n.goal || "Hotel").replace(/^the /, "The "))}</b><span>${esc(arrive)}</span></li>` : `<li class="off"><b>Get off at ${esc(n.off)}</b>${arrive ? `<span>${esc(arrive)}</span>` : ""}</li>`}</ol>`; };
  // Where a stop is. Left out when the title already names it.
  const whereOf = (s) => { const a = s.where ?? place(s.place).area ?? ""; return s.title.includes(a) || / and /.test(a) ? "" : a; };
  const TRAVEL = { walk: "directions_walk", train: "train", bus: "bus_side", taxi: "taxi_side", boat: "sail_boat", lift: "gondola_lift", plane: "plane_side" };
  // Every line shows when and for how long, events and travel alike. The last stop of a day has no end, so it shows only its start.
  const whenOf = (s, next) => tools.range(s, next);
  const lasts = (s, next) => { const a = tools.minutes(s.time), b = tools.end(s, next); return a === null || b === null ? "" : tools.span(b - a); };
  // A trip starts when the stop before it ends. A flight crosses time zones, so its landing is written out as "land".
  const goes = (s, next) => { const n = s.next, a = goAt(s, next), d = tools.travel(n.min); return a === null || d === null ? "" : n.mode === "plane" ? [tools.clock(a), n.land].filter(Boolean).join(" - ") : tools.range({ time: tools.clock(a), end: tools.clock(a + d) }); };
  // On a day with "moving", a trip shows its rides and walks first, then the whole time where that is longer. The clock always uses "min".
  const moved = (n) => (n.ride ? [n.start, ...n.ride.map((x) => x[4]), n.foot].reduce((sum, t) => sum + (tools.travel(t) || 0), 0) : tools.travel(n.min)), idle = (n) => tools.travel(n.min) - moved(n);
  // What is left of a trip after its rides, walks and changes is waiting. The opened trip names it, so the parts add up to the whole.
  const waits = (n) => { const all = n.ride ? idle(n) - n.ride.slice(1).reduce((sum, _, k) => sum + (tools.travel(Array.isArray(n.change) ? n.change[k] : n.change) || 0), 0) : 0; return all > 0 ? `${tools.span(all)} of waiting` : ""; };
  const lengths = (n, on) => (on && idle(n) > 0 ? [tools.span(moved(n)), `${n.min} with ${n.ride.length > 1 ? "transfers" : "the wait"}`] : [n.min, ""]);
  // The rides and walks of a trip: [minutes, name, part of the fun]. "fun" in the data is a list of rides, or the name of the walk.
  const piecesOf = (n) => { const min = (t) => tools.travel(t) || 0, walk = typeof n.fun === "string" && n.fun; return n.ride ? [[min(n.start), "Short walks"], ...n.ride.map((x, k) => [min(x[4]), x[0].split(",")[0].replace(/ \d+$/, ""), !!n.fun?.includes?.(k) && !walk]), [min(n.foot), walk || "Short walks", !!walk]].filter(([t]) => t) : [[min(n.min), walk || "Short walks", !!walk]]; };
  const funMark = (text = "Part of the fun") => `<span class="funmark" title="${esc(text)}">${KINDS.svg("landscape")}<span class="sr">${esc(text)}</span></span>`, FUN = funMark();
  // The closed row of a trip that is only partly fun says which part.
  const funOf = (n) => { const all = piecesOf(n), good = all.filter((x) => x[2]); return !good.length ? "" : good.length === all.length ? FUN : funMark(`Part of the fun: ${good.map((x) => x[1]).join(", ")}`); };
  // Hotel to hotel: a day that ends at its first station also has the walk back.
  function dayMoves() {
    const { start, stops } = view, all = [...stops].filter((s) => s.next).map((s) => s.next), out = start?.next ? moved(start.next) * (stops.at(-1).place === start.place ? 2 : 1) : 0, sum = (list) => list.reduce((n, [t]) => n + t, 0);
    const pieces = [...(out ? [[out, "Hotel walks"]] : []), ...all.flatMap(piecesOf)], group = (fun) => [...pieces.filter((x) => !!x[2] === fun).reduce((m, [t, name]) => m.set(name, (m.get(name) || 0) + t), new Map())].map(([name, t]) => [t, name]).sort((a, b) => b[0] - a[0]);
    return { go: sum(pieces), wait: [start, ...stops].filter((s) => s?.next).reduce((n, s) => n + idle(s.next), 0), fun: group(true), plain: group(false), sum };
  }
  // The total, a bar of its three parts, and behind a press what each part is made of.
  function splitHtml() {
    const { go, wait, fun, plain, sum } = dayMoves(), list = (rows) => `<ul>${rows.map(([t, name]) => `<li><span>${esc(name)}</span><b>${glue(tools.span(t))}</b></li>`).join("")}</ul>`;
    const all = [["fun", "Part of the fun", sum(fun), list(fun)], ["just", "Just getting there", sum(plain), list(plain)], ["wait", "Transfers and waits", wait, ""]];
    return `<details class="moves msplit" ${opened.has("moves") ? "open" : ""}><summary><span class="mtotal">${KINDS.svg(TRAVEL.train)}<span><b>${tools.span(go)} moving</b> ${tools.span(wait)} transfers and waits</span>${chevron}</span><span class="mbar" aria-hidden="true">${all.map(([k, , t]) => `<i class="${k}" style="flex-grow:${t}"></i>`).join("")}</span><span class="mkey">${all.slice(0, 2).map(([k, name, t]) => `<span class="${k}"><b>${glue(tools.span(t))}</b> ${name}</span>`).join("")}</span></summary><div class="mparts">${all.slice(0, 2).map(([k, name, , html]) => `<section class="${k}"><h4>${name}${k === "fun" ? `<span class="funmark">${KINDS.svg("landscape")}</span>` : ""}</h4>${html}</section>`).join("")}</div></details>`;
  }
  document.addEventListener("toggle", (e) => { if (e.target.matches?.(".msplit")) opened[e.target.open ? "add" : "delete"]("moves"); }, true);
  const movesHtml = () => (view.moving ? splitHtml() : "");
  const starts = (s, next) => { const n = goAt(s, next); return n === null ? "" : tools.clock(n); };
  const glue = (t) => esc(t).replace(/ /g, "&nbsp;");
  // The time is one column with the length behind it: "3:55 - 5:50 PM (1h 55m)". A narrow plan shows the start with the length below it; the rest is inside the row. Set from the width of the list, see the observer below.
  let slim = false;
  const rowHtml = (when, long, sign, name, all = "") => `<span class="time">${glue(when)}${long ? `<i>${slim ? glue(long) : `(${glue(long)})`}</i>` : ""}${all ? `<small>${glue(all)}</small>` : ""}</span>${sign}${name}`;
  // Every ride starts closed. A click on its line opens it. opened: the ones open now, such as "h0".
  const opened = new Set(), arrow = (name) => `<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="${window.TRIP_ICONS[name] || CHEVRON}"/></svg>`, CHEVRON = "M9.290 6.710a.996.996 0 0 0 0 1.410L13.170 12l-3.880 3.880a.996.996 0 1 0 1.410 1.410l4.590-4.590a.996.996 0 0 0 0-1.410L10.700 6.700c-.38-.38-1.020-.38-1.410.01z", chevron = arrow("expand_more");
  const expands = (id, has) => (has ? `aria-expanded="${opened.has(id)}" aria-controls="${id}"` : "");
  function setOpen(id, on) {
    const box = $(id); if (!box || box.hidden !== on) return;
    box.hidden = !on; $("content").querySelector(`[aria-controls="${id}"]`).setAttribute("aria-expanded", on); if (on) opened.add(id); else opened.delete(id);
    if (on && !still.matches) box.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
  }
  const theadHtml = () => '<div class="thead"><span>Time (Length)</span><span>Event</span></div>';
  // The day a place is planned for: a calendar with a check mark. The star stays for must do.
  const dayMark = (days) => (!days?.length ? "" : `<span class="sched" title="In the schedule">${KINDS.svg("event_available")}<span class="sr">In the schedule, </span>${days.slice(0, 2).map((d) => esc(d.p.view.tab)).join(", ")}${days.length > 2 ? ` +${days.length - 2}` : ""}</span>`);
  const fitting = (text) => coded(text.replace(/-/g, "\u2011"));
  // What to book for a stop, from the list in data-trip.js. The first stop at that place has the mark.
  const visit = (list, id, n = 1) => { const at = list.flatMap((s, i) => (s.place === id || (s.out && stepsOf(s).some((x) => x.id === id)) ? [i] : [])); return at[n - 1] ?? -1; }; // Where the day is at this place for the nth time.
  const bookFor = (s, i) => trip.book.filter((b) => b.at?.some((x) => { const [key, id, n] = x.split("/"); return key === page.key && visit(items(), id, n) === i; }));
  // An optional booking never keeps the mark open.
  const bookMark = (all, set) => { const list = all.filter((b) => !b.optional); if (!list.length) return ""; const done = list.every((b) => ticks.all()[b.id]); return `<span class="ticket ${done ? "done" : ""}" data-of="${list.map((b) => b.id).join(" ")}" title="${done ? "Booked" : "Needs a booking"}">${KINDS.svg("confirmation_number")}<span class="sr">${done ? "Booked" : "Needs a booking"}</span>${set ? (/:/.test(set) ? `<b>${esc(set.split(" ")[0])}<i>&nbsp;${esc(set.split(" ")[1])}</i></b>` : `<b>${glue(set)}</b>`) : ""}</span>`; };
  const optional = (b) => (b.optional ? '<em class="optional">Optional</em>' : "");
  // The way from stop i to the next one: how long, by what, from where to where. -1 is the way out of the hotel, marked "Leave".
  function legHtml(s, i, next) {
    const n = s.next; if (!n) return "";
    const swaps = n.ride ? n.ride.length - 1 : 0, from = shortName(s), to = next && shortName(next), way = n.way || (from === to ? to : `${from} \u2192 ${to}`), change = swaps ? `${swaps} transfer${swaps > 1 ? "s" : ""}` : "", out = i < 0;
    const how = n.mode === "walk" ? (n.alt ? twoWays(n, onFoot(n, "Walk", n.min), outOf(s), inOf(next)) : "") : n.ride ? rideHtml(n, view.moving, arrival(s, next)) : n.how ? `<p>${n.to ? `To ${esc(n.to.name)}. ` : ""}${esc(n.how)}.${n.walk ? ` ${esc(n.walk)}.` : ""}</p>` : "";
    const go = n.mode !== "plane" ? route(outOf(s), n, next && inOf(next)) : "", mode = n.name || MODES[n.mode], key = out && s.detail ? `<p class="key">${coded(s.detail)}</p>` : "";
    const inner = (how || key) && key + facts([change, waits(n)]) + how, extra = slim && inner ? key + facts([change, waits(n)], (go && !(n.alt && n.mode === "walk") ? pill(go, "Directions", "route") : "") + mapPill(`data-way="${i}"`)) + how : inner;
    const [long, more] = lengths(n, view.moving), all = slim && n.land ? `Lands ${n.land}` : more;
    return `<div class="leg ${n.mode}"><div class="row way" role="button" tabindex="0" ${extra ? expands(`h${i}`, true) : ""}>${rowHtml(slim ? starts(s, next) : goes(s, next), long, `<span class="by-what" title="${esc(mode)}">${KINDS.svg(TRAVEL[n.mode])}<span class="sr">${esc(mode)}</span></span>`, `<span class="name">${out ? '<em class="go">Leave</em>' : ""}<span>${fitting(way)}${funOf(n)}${slim && all ? `<small>${nbsp(all)}</small>` : ""}</span></span>`, slim ? "" : all)}</div>${go && !(slim && extra) ? dirs(go, next ? place(next.place).name : "") : ""}${extra ? chevron : ""}
      ${extra ? `<div id="h${i}" class="how" ${opened.has(`h${i}`) ? "" : "hidden"}>${extra}</div>` : ""}</div>`;
  }
  // "quiet": the day starts at the hotel on the map only, without a row.
  const startHtml = (s) => (s && !s.quiet ? `<section class="start" data-i="-1" style="--accent:${tone(s.place)}">${eatHtml(s)}${legHtml(s, -1, view.stops[0])}</section>` : "");
  // One row of the day. Its details open in the panel. Bookings are listed on the trip page only; here a ticket marks the row.
  const homeSite = (s) => (CHORE.test(s.title) || s.out ? "" : place(s.place).site);
  function stopHtml(s, i) {
    const n = s.next, next = nextOf(i), has = opens(i) ? "data-opens" : hasCard(i) ? "data-info" : "";
    return `<section class="stop ${i === selected ? "on" : ""} ${n ? n.mode : "last"}" data-i="${i}" style="--accent:${tone(s.place)}">${eatHtml(s)}<div class="box2">
      <div class="head">${badge(i)}<div class="row" role="button" tabindex="0" ${has ? `${has} aria-haspopup="dialog"` : ""}>${rowHtml(slim ? s.time : whenOf(s, next), lasts(s, next), KINDS.stop(s), `<span class="name"><span>${fitting(s.title)}${s.tip ? `<small>${nbsp(s.tip)}</small>` : ""}</span>${bookMark(bookFor(s, i), s.set)}</span>`)}</div>${slim ? "" : `<span class="links">${web(homeSite(s), place(s.place).name)}${maps(s.place)}</span>`}${has ? arrow("") : slim ? `<button type="button" class="gm" data-onmap="${i}" title="Show on map" aria-label="Show ${esc(s.title)} on the map">${KINDS.svg("map")}</button>` : ""}</div></div>${legHtml(s, i, next)}</section>`;
  }

  // ---------- the card of a place, an appointment or a stop, in the middle of the screen ----------
  const spotcard = $("spotcard"), cardBody = spotcard.querySelector(".spotbody");
  let cardDays = [], cardSee = null, cardBack = null;
  const rawOf = (id) => listPages.flatMap((p) => rawActs(p)).find((it) => it.place === id);
  // A place in the list of a stop, or one of its appointments when it has one there.
  const ofStop = (id, i, b) => { const s = items()[i], x = stepsOf(s).find((y) => y.own && y.id === id); return x ? { id, i, k: x.k } : { id, i, text: textOf(s, id), b: b || shopNear(id, s) }; };
  const uniq = (list) => list.filter((x, k) => x && !list.some((y, j) => y && (j < k ? y.includes(x) : j > k && y !== x && y.includes(x))));
  // o: { stop } for a whole stop, { id, i, k } for a step or an appointment, { id, i, text, b } for a place of a stop, { id, b, list } in Activities and Food. b: one location of a place with several.
  function cardHtml(o) {
    const whole = o.stop !== undefined, i = whole ? o.stop : o.i, s = isDay() && i !== undefined ? items()[i] : null, x = !whole && o.k !== undefined ? stepsOf(s)[o.k] : null, id = whole ? s.place : o.id, p = place(id);
    const quiet = whole && (CHORE.test(s.title) || moves(s)), near = !!x && !isAt(x), bare = quiet || near, raw = !whole && !near && rawOf(id), c = !whole && !near && chainOf[id], all = !!c && o.list && !o.b, entry = c && o.list ? acts(page).find((it) => holds(it, id)) : raw;
    const kind = whole ? KINDS.stop(s) : KINDS.place(id).icon, title = whole ? s.title : x ? x.what : all ? CHAINS[c].name : p.name, top = !all && raw?.top;
    const long = whole ? lasts(s, nextOf(i)) : x?.to ? tools.span(tools.minutes(x.to) - tools.minutes(x.from)) : "", when = whole ? whenOf(s, nextOf(i)) : x ? x.to ? tools.range({ time: x.from, end: x.to }) : x.from : "";
    const text = all ? [CHAINS[c].about] : near ? [] : whole ? [s.detail, ...(s.story === "" || quiet ? [] : [s.story ?? p.about, s.story ? "" : p.story]), s.more] : [o.text, p.about, p.story, raw?.text];
    const photos = bare ? [] : whole && s.photos ? pick(s.photos) : shots(id), sign = !photos.length && !bare && !(whole && s.photos) ? signLink(id) : "";
    const [price, extra] = near ? [] : costOf(id), cost = whole ? (quiet && s.cost === undefined ? "" : costLine(s)) : all ? "" : [price, extra].filter(Boolean).join(", ");
    const open = whole ? (quiet ? [] : openLines(s)) : near || all ? "" : o.b?.hours || p.hours, tips = whole ? warnings(s) : x ? x.note : p.book && !p.trip ? p.book : "";
    const where = bare || all || (whole && (s.steps || areaStop(s))) || (o.b && p.branches && o.b.name !== p.name && !(o.b.area === p.area)) ? "" : window.TRIP_ADDRESS?.[id];
    cardDays = near || whole ? [] : (entry?.days || []).map((d) => ({ ...d, id: d.id || id }));
    const days = cardDays.map((d, k) => (d.p === page ? `<span class="aday">${esc(d.p.view.tab)}</span>` : `<button type="button" class="aday" data-open-day="${k}">${esc(d.p.view.tab)}</button>`));
    cardSee = phone.matches && !(isDay() && i === undefined) ? { id, i, k: o.k, whole } : null;
    const place2 = o.b && p.branches ? o.b.name : "", area = whole ? whereOf(s) : near || all ? "" : o.b?.area || p.area || "", sub = [when && `<b>${glue(when)}</b>${long ? ` <i>(${glue(long)})</i>` : ""}`, place2 && esc(place2), area && area !== place2 && area !== title && esc(area)].filter(Boolean);
    const head = `<div class="spothead">${kind}<div><h2 id="spottitle">${starred(title, top)}</h2>${sub.length ? `<p>${sub.map((y) => `<span>${y}</span>`).join("")}</p>` : ""}</div></div>`;
    const inner = `${!whole && !bare ? flagOf(id) : ""}${whole ? leaveBy(s, nextOf(i)) : ""}${uniq(text).map((y) => `<p>${coded(y)}</p>`).join("")}${factRows([["Tip", "info", tips], ["Cost", "currency_yen", cost], ["Open", "schedule", open], ["Booking", "confirmation_number", whole || near || !p.reserve ? "" : bookLine(p.reserve), true], ["Seats", "group", whole || near ? "" : p.seats], ["Address", "place", where], ["Days", "event_available", days.length ? [`<div class="adays">${days.join("")}</div>`] : "", true]])}${whole ? flightOf(i) + guideOf(s) : ""}${!whole && !near ? (o.list && raw?.near || []).map((y) => `<span class="fit">${esc(y)}</span>`).join("") + tripHtml(p) : ""}`, chain = c ? `<h3>${all ? "Locations" : `All ${countOf(c)} locations`}</h3>${chainHtml(c, owner[id].name, all ? null : id)}` : "";
    const href = near || !o.b?.href ? spot(id) : o.b.href, buttons = `${near || (whole && !homeSite(s)) ? "" : site(all ? "" : p.site, p.name)}${all ? "" : pill(href, "Google Maps", "place")}${cardSee ? mapPill("data-see") : ""}`;
    return { full: !!(photos.length || sign || inner || chain), html: `${photos.length ? reel(photos, title, !!p.reserve) : sign}${head}<div class="spottext">${inner}</div>${buttons ? `<div class="acts">${buttons}</div>` : ""}${chain ? `<div class="spottext">${chain}</div>` : ""}` };
  }
  const hasCard = (i) => cardHtml({ stop: i }).full;
  function openCard(o) {
    const id = o.stop !== undefined ? items()[o.stop].place : o.id, first = !spotcard.open; if (first) cardBack = document.activeElement;
    spotcard.style.setProperty("--accent", tone(id)); cardBody.innerHTML = cardHtml(o).html;
    if (first) spotcard.showModal();
    cardBody.scrollTop = 0; cardBody.focus({ preventScroll: true });
    // The location in question, in a long list of a chain.
    if (o.list && chainOf[o.id] && !place(o.id).branches && o.id !== items()[selected]?.place) { const row = cardBody.querySelector(`[data-branch="${o.id}"]`); row?.classList.add("now"); row?.scrollIntoView({ block: "center" }); }
  }
  function closeCard() {
    if (!spotcard.open) return; spotcard.close(); cardBody.innerHTML = "";
    if (cardBack?.isConnected) cardBack.focus({ preventScroll: true }); cardBack = null;
  }
  const dropCard = () => { cardBack = null; if (spotcard.open) { spotcard.close(); cardBody.innerHTML = ""; } };
  spotcard.addEventListener("cancel", (e) => { e.preventDefault(); closeCard(); });
  spotcard.addEventListener("click", (e) => {
    if (e.target === spotcard || e.target.closest("#spotclose")) return closeCard(); // The dialog itself is hit only outside the card.
    const d = e.target.closest("[data-open-day]");
    if (d) { const day = cardDays[+d.dataset.openDay]; return openFind({ ...day, rank: 1 }); }
    if (e.target.closest("[data-see]")) {
      const { id, i, k, whole } = cardSee; closeCard(); show("map");
      if (!isDay()) return drawMap(); if (whole) { reading(i); pinned = i; moveRail(i); return travel(i); }
      seeOnMap(id, i, k);
    }
  });

  // ---------- the panel of a stop, over the table of the day ----------
  const detail = $("detail"), veil = $("veil"); // veil: the part of the table beside the panel. A click on it closes the panel.
  veil.addEventListener("click", () => closeDetail());
  let inside = null, kindOn = ""; // inside: the stop whose panel is open. kindOn: the filter of its places.
  // The panel holds what a stop has inside: steps, appointments, places. A stop without any has only its card.
  const flightOf = (i) => (view.flight !== undefined && view.stops.findIndex((x) => ["haneda", "dulles", "kix"].includes(x.place)) === i ? `<div class="flight">${flight(trip.flights[view.flight])}</div>` : "");
  const guideOf = (s) => (s.guide ? `<p>${link(s.guide[1], s.guide[0], "out")}</p>` : "");
  const warnings = (s) => [s.vital, s.today, s.note].flat().filter(Boolean);
  const warnHtml = (list) => (list.length ? `<div class="warn">${KINDS.svg("info")}<div>${list.map((x) => `<p>${nbsp(x)}</p>`).join("")}</div></div>` : "");
  function bodyHtml(s, i) {
    const steps = s.steps || s.appts ? `${s.appts ? `<h3>${s.appts.length > 1 ? "Appointments" : "Appointment"}</h3>` : ""}${stepsHtml(s, i)}` : "", key = s.detail ? `<p class="key">${coded(s.detail)}</p>` : "";
    return `${leaveBy(s, nextOf(i))}${warnHtml(warnings(s))}${s.appts ? steps + key : key + steps}${s.extra ? extraHtml(s.extra, i, s.pick) : ""}${flightOf(i)}${guideOf(s)}${s.todo?.length ? `<div class="dplaces">${placesHtml(s, i)}</div>` : ""}`;
  }
  const opens = (i) => { const s = items()[i]; return !!(s?.steps || s?.appts || s?.extra || s?.todo?.length); };
  // Steps in the look of the day table: time, icon, event, buttons. A click opens the card.
  const stepTime = (x) => { const s = { time: x.from, end: x.to }, long = x.to && tools.span(tools.minutes(x.to) - tools.minutes(x.from)); return `${glue(lean ? x.from : tools.range(s))}${long ? `<i>${glue(lean ? long : `(${long})`)}</i>` : ""}`; };
  const stepRow = (time, what, note, x, i, must) => { const own = x.own && !x.back; return `<li class="dstep" ${x.own ? `data-tile="${x.id}"` : ""} ${x.k === undefined ? "" : `data-k="${x.k}"`}><span class="time">${time}</span>${own ? KINDS.place(x.id).icon : "<span></span>"}${x.own ? `<button type="button" aria-haspopup="dialog" data-todo="${x.id}" data-stop="${i}" ${x.k === undefined ? "" : `data-step="${x.k}"`}>` : '<div class="fixed">'}<b>${starred(what, must)}</b>${note ? `<small>${nbsp(note)}</small>` : ""}${x.own ? "</button>" : "</div>"}<span class="links">${own ? web(place(x.id).site, place(x.id).name) + maps(x.id) : ""}</span></li>`; };
  // An appointment is one line: when and how long, icon, name, buttons. The rest is in its card.
  const apptRow = (x, i) => `<li class="dstep" data-tile="${x.id}" data-k="${x.k}"><span class="time">${stepTime(x)}</span>${KINDS.place(x.id).icon}<button type="button" aria-haspopup="dialog" data-todo="${x.id}" data-stop="${i}" data-step="${x.k}"><b>${starred(x.what, starStep(x))}</b></button><span class="links">${isAt(x) ? web(place(x.id).site, place(x.id).name) : ""}${maps(x.id)}</span></li>`;
  // False for something that is only near the place of its pin, such as the massage near Dotonbori.
  const isAt = (x) => !/ near /i.test(x.what);
  // Between two places of one stop: how long on foot, with directions.
  const stepWalk = (x, to) => (x.walk?.min && to ? `<li class="dway"><span class="time">${glue(x.walk.min)}</span>${KINDS.svg(TRAVEL.walk)}<span>${esc(x.walk.how || "On foot")}</span><span class="links">${dirs(route(x.id, { mode: "walk" }, to.id), place(to.id).name)}</span></li>` : "");
  const stepsHtml = (s, i) => (s.appts ? `<ol class="dtable appts">${stepsOf(s).map((x) => apptRow(x, i)).join("")}</ol>` : `<ol class="dtable">${stepsOf(s).map((x, k, all) => stepRow(stepTime(x), x.what, x.note, x, i, starStep(x)) + stepWalk(x, all[k + 1])).join("")}</ol>`);
  const extraHtml = (list, i, pick) => `<h3>${pick ? "Pick one" : "If there is time"}</h3><ol class="dtable">${list.map(([id, min, note]) => stepRow(min || pick ? `${pick ? "Takes" : "Adds"}<i>${glue(min)}</i>` : "", place(id).name, note, { id, own: true }, i)).join("")}</ol>`;
  // A place with several shops: the one in the area of the stop.
  const shopNear = (id, s) => { const area = s && place(s.place).area, b = area && shopsOf(id).find((x) => x.area === area); return b ? { ...b, href: branchSpot(id, b) } : undefined; };
  // One list: the places of a stop and those around it, must do first. The filters use the real type of what you do there.
  const firstLine = (t) => String(t || "").split(/(?<=(?<!\b(?:Mt|St))[.!?]) (?=[A-Z])/)[0]; // The rest of the text is in the card.
  const placeRow = (t, s, i, text = place(t.id).line || firstLine(t.text)) => { const b = shopNear(t.id, s), k = KINDS.place(t.id); return `<li class="dplace" data-tile="${t.id}">${k.icon}<button type="button" aria-haspopup="dialog" data-todo="${t.id}" data-stop="${i}"><span class="sr">${k.what}: </span><b>${starred(t.name, t.top)}</b><small>${esc(text)}</small>${dayMark(t.days)}</button><span class="links">${web(place(t.id).site, t.name)}${b ? `<a class="gm" href="${esc(b.href)}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(t.name)} in Google Maps">${KINDS.svg("place")}</a>` : maps(t.id)}</span></li>`; };
  // The ideas of a free day, on the page itself: what to pick from with how long it takes, then the places of the stop.
  function ideasHtml() {
    const i = freeAt(), s = view.stops[i]; if (!s) return "";
    const all = [...(s.pick ? s.extra.map(([id, min, text]) => ({ id, text: `${tools.span(tools.travel(min))} | ${text}` })) : []), ...lettered(s)];
    return `<section class="ideas" style="--accent:${tone(s.place)}"><h2>Ideas<small>All optional, in any order</small></h2><ul class="dlist">${all.map((t) => placeRow({ name: place(t.id).name, ...t, top: t.more === false }, s, i, t.text)).join("")}</ul></section>`;
  }
  function placesHtml(s, i) {
    const steps = new Set([s.place, ...stepsOf(s).filter((x) => x.own).map((x) => x.id)]), own = [...new Map(lettered(s).map((t) => [t.id, t])).values()].filter((t) => !stepsOf(s).some((x) => x.id === t.id)).map((t) => ({ ...t, top: !t.more })), seen = new Set([...steps, ...own.map((t) => t.id)]);
    const area = place(s.place).area, rest = area ? inArea(owner[s.place].name, area).filter((it) => !seenIn(seen, it) && close(s, it.place) && !it.days.some((d) => d.p === page)).sort((x, y) => !!y.days.length - !!x.days.length || byName(x, y)).map((it) => ({ id: it.place, name: nameOf(it), text: it.text || place(it.place).about, top: it.top, days: it.days })) : [];
    const word = (t) => wordOf(t.id), all = [...own, ...rest].sort((x, y) => !!y.top - !!x.top), fits = (t) => !kindOn || (kindOn === "must" ? t.top : word(t) === kindOn);
    const kinds = [["", "All", all.length], ["must", `${STAR}<span class="sr">Must do</span>`, all.filter((t) => t.top).length], ...[...new Set(all.map(word))].map((w) => [w, esc(w), all.filter((t) => word(t) === w).length])].filter(([, , n]) => n);
    return `<h3>Places<small>All optional, in any order</small></h3>${kinds.length > 2 ? `<div class="dkinds" role="group" aria-label="Filters">${kinds.map(([k, name, n]) => `<button type="button" data-kind="${esc(k)}" aria-pressed="${k === kindOn}">${name} <i>${n}</i></button>`).join("")}</div>` : ""}<ul class="dlist">${all.filter(fits).map((t) => placeRow(t, s, i)).join("")}</ul>`;
  }
  // The same three looks as the day: all in one line, the length below, or the start with the length below. The column is as wide as its longest time.
  let lean = false;
  const isLean = () => { const w = detail.clientWidth; return w ? w < 420 : lean; };
  function fitSteps() {
    const times = [...detail.querySelectorAll(".dtable .time")], w = detail.clientWidth; if (!times.length || !w) return;
    const wide = () => Math.max(...times.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.ceil(r.getBoundingClientRect().width); }));
    detail.classList.remove("dstack"); let when = wide();
    if (lean || w - when < 300) { detail.classList.add("dstack"); when = wide(); }
    detail.style.setProperty("--dwhen", `${when}px`);
  }
  function drawDetail() {
    lean = isLean();
    const s = items()[inside], next = nextOf(inside), long = lasts(s, next), where = whereOf(s);
    detail.style.setProperty("--accent", tone(s.place)); detail.setAttribute("aria-label", s.title);
    detail.innerHTML = `<div class="dhead"><button type="button" class="dback">${KINDS.svg("arrow_back")}${esc(dayName(view))}</button><span class="links">${hasCard(inside) ? `<button type="button" class="gm" data-info="${inside}" aria-haspopup="dialog" title="Details" aria-label="Details of ${esc(s.title)}">${KINDS.svg("info")}</button>` : ""}${phone.matches ? `<button type="button" class="gm" data-onmap="${inside}" title="Show on map" aria-label="Show on map">${KINDS.svg("map")}</button>` : maps(s.place)}</span><div class="dtop">${badge(inside)}<div><h2>${fitting(s.title)}</h2><p>${glue(whenOf(s, next))}${long ? ` <i>(${glue(long)})</i>` : ""}${where ? ` <i class="dwhere">${esc(where)}</i>` : ""}</p></div></div></div><div class="dbody">${bodyHtml(s, inside)}</div>`;
    fitSteps(); markStep();
  }
  // The chosen step stands out in the panel and stays in sight.
  function markStep(move) {
    detail.querySelectorAll(".dstep").forEach((e) => { const on = stepAt !== null && e.dataset.k === String(stepAt); e.classList.toggle("pick", on); if (on && move) e.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" }); });
  }
  const SLIDE = { duration: 320, easing: "cubic-bezier(.32, .72, 0, 1)" };
  function openDetail(i, focus) {
    const first = inside === null; inside = i; kindOn = "";
    detail.getAnimations().forEach((a) => a.cancel()); detail.hidden = false; drawDetail(); veil.hidden = false; detail.scrollTop = 0; $("content").inert = true; drawRail(); drawState();
    // The back gesture of the browser closes the panel, not the day.
    if (first) history.pushState({ inside: true }, "", location.href);
    if (!still.matches) { if (first) { detail.animate([{ transform: "translateX(-100%)" }, { transform: "none" }], SLIDE); veil.animate([{ opacity: 0 }, { opacity: 1 }], SLIDE); } else detail.querySelector(".dbody").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); }
    if (focus) detail.querySelector(".dback").focus({ preventScroll: true });
    if (stepAt !== null) markStep(true);
  }
  let skipPop = false;
  // side: where it goes, 1 is to the right after a swipe that way.
  function closeDetail({ popped, side = -1, focus } = {}) {
    if (inside === null) return;
    const from = detail.style.transform || "none"; inside = null; veil.hidden = true; $("content").inert = false; detail.style.transform = "";
    const gone = () => { if (inside === null) { detail.hidden = true; detail.innerHTML = ""; } };
    if (still.matches || detail.hidden) gone(); else { const a = detail.animate([{ transform: from }, { transform: `translateX(${side * 100}%)` }], { ...SLIDE, fill: "forwards" }); a.onfinish = () => { gone(); a.cancel(); }; }
    if (stepAt !== null) { leaveStep(); travel(selected); }
    drawRail(); drawState();
    const row = selected !== null && stopEls()[selected]?.querySelector(".head"); if (row) { pinned = selected; seeRow(row); if (focus) row.querySelector(".row").focus({ preventScroll: true }); }
    if (!popped && history.state?.inside) { skipPop = true; history.back(); }
  }
  // The table scrolls only as far as it must: the row in sight, with one row before it.
  function seeRow(row, now) {
    const el = row.closest(".stop"), r = row.getBoundingClientRect(), p = panel.getBoundingClientRect(), top = p.top + (stacked.matches ? 0 : $("bar").offsetHeight) + headHigh() + 6, low = p.bottom - 10, before = el.previousElementSibling?.querySelector(".leg")?.offsetHeight || el.querySelector(".start")?.offsetHeight || 0;
    const by = r.top - before < top ? r.top - before - top : r.bottom > low ? Math.min(r.bottom - low, r.top - before - top) : 0;
    if (by) panel.scrollBy({ top: by, behavior: now || still.matches ? "auto" : "smooth" });
  }
  const dropDetail = () => { inside = null; veil.hidden = true; detail.getAnimations().forEach((a) => a.cancel()); detail.hidden = true; detail.innerHTML = ""; $("content").inert = false; };
  detail.addEventListener("click", (e) => {
    if (e.target.closest(".dback")) return closeDetail({ focus: !e.detail });
    const k = e.target.closest("[data-kind]");
    if (k) { kindOn = k.dataset.kind; const x = detail.querySelector(".dkinds").scrollLeft; detail.querySelector(".dplaces").innerHTML = placesHtml(items()[inside], inside); detail.querySelector(".dkinds").scrollLeft = x; return detail.querySelector('.dkinds [aria-pressed="true"]').focus({ preventScroll: true }); }
  });
  // Before the other boxes see the key, so that one press closes only what lies on top.
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && inside !== null && ["finder", "picker", "convertbox"].every((id) => $(id).hidden) && !document.querySelector("dialog[open]")) closeDetail({ focus: true }); }, true);
  // A swipe to either side closes the panel. It follows the finger.
  let pull = null;
  detail.addEventListener("touchstart", (e) => { pull = e.touches.length === 1 && !e.target.closest(".dkinds") ? { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false } : null; }, { passive: true });
  detail.addEventListener("touchmove", (e) => {
    if (!pull) return; const dx = e.touches[0].clientX - pull.x, dy = e.touches[0].clientY - pull.y;
    if (!pull.on && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { pull = null; return; }
    if (Math.abs(dx) > 12 && Math.abs(dx) > 1.5 * Math.abs(dy)) pull.on = true;
    if (pull.on) detail.style.transform = `translateX(${dx}px)`;
  }, { passive: true });
  const endPull = (e) => {
    if (!pull?.on) { pull = null; return; }
    const dx = e.changedTouches[0].clientX - pull.x; pull = null;
    if (e.type === "touchend" && Math.abs(dx) > 70) return closeDetail({ side: Math.sign(dx) });
    const from = detail.style.transform; detail.style.transform = ""; detail.animate([{ transform: from }, { transform: "none" }], { duration: 200, easing: "ease-out" });
  };
  detail.addEventListener("touchend", endPull); detail.addEventListener("touchcancel", endPull);
  // The time column is as wide as its longest time. Names take the room that is left before the buttons at the right.
  const headHigh = () => $("content").querySelector(".thead")?.offsetHeight || 0;
  function fitRows() {
    const box = $("content").querySelector(".plan"); if (!box || !box.clientWidth) return;
    const wide = (e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.ceil(r.getBoundingClientRect().width); }, css = getComputedStyle(box), px = (...k) => k.reduce((t, x) => t + (parseFloat(css.getPropertyValue(x)) || 0), 0);
    const names = [...box.querySelectorAll(".row .name")], put = (k, v) => box.style.setProperty(k, `${v}px`);
    box.classList.remove("tight"); box.classList.toggle("stack", !slim && box.clientWidth < 640); box.classList.add("sizing"); put("--when", 0);
    const when = Math.max(...[...box.querySelectorAll(".row .time")].map(wide)), room = box.clientWidth - when - 2 * px("--edge") - px("--num", "--icon", "--links", "--arrow") - 5 * px("--space");
    const fit = (to) => { put("--name", to); return Math.max(...names.map((e) => Math.ceil(e.getBoundingClientRect().width))) <= room; };
    // Too long: a time beside a ticket gives up its "PM", then the names get smaller, then the long ones take two lines.
    const base = slim ? 15.5 : 16; let to = base;
    if (!fit(base)) { box.classList.add("tight"); while (to >= 14.5 && !fit(to)) to -= .5; if (to < 14.5) put("--name", 15); }
    put("--when", when); box.classList.remove("sizing");
  }
  const measure = () => { const w = $("content").clientWidth; if (w) slim = w < 460; $("content").classList.toggle("slim", slim); return w; };
  measure();
  new ResizeObserver(() => { detail.classList.toggle("slim", detail.clientWidth < 420); detail.classList.toggle("thin", detail.clientWidth < 380); if (inside !== null && isLean() !== lean) { const y = detail.scrollTop; drawDetail(); detail.scrollTop = y; } else fitSteps(); }).observe(detail);
  // One frame later, so that new sizes set here do not set off the observer again in the same frame.
  new ResizeObserver(() => requestAnimationFrame(() => {
    const was = slim; if (!measure()) return;
    if (was !== slim && isDay()) { const y = panel.scrollTop; drawPanel(); panel.scrollTop = y; } else fitRows();
  })).observe($("content"));
  // The stops of a day. With the sun switched on, sunrise and sunset sit between them at their own time.
  function planHtml() {
    const out = view.stops.map(stopHtml); if (view.start) out[0] = startHtml(view.start) + out[0];
    if (!sunOn || view.sun) return out.join("");
    const { rise, set } = sunOf(view), when = view.stops.map((s) => tools.minutes(s.time));
    const put = (time, name) => { const m = tools.minutes(time), k = when.findIndex((x) => x !== null && x >= m), at = k < 0 ? out.length - 1 : k, line = `<p class="sunline">${KINDS.svg("wb_twilight")}${name} <b>${time}</b></p>`; out[at] = k < 0 ? out[at] + line : line + out[at]; };
    if (view.flight !== 1) put(set, "Sunset"); // Not while flying in or out.
    if (view.flight !== 0) put(rise, "Sunrise");
    return out.join("");
  }

  const photo = (id) => shots(id)[0];
  const hero = (id) => { if (!photo(id)) return ""; return `<button type="button" class="hero" data-set="${keep(shots(id), place(id).name)}" data-n="0" aria-label="Enlarge photo of ${esc(place(id).name)}">${pic(photo(id), 960)}</button>`; };

  // ---------- cities and the calendar ----------
  const cityOf = (id) => cities.find((c) => c.id === id);
  const stays = cities.filter((c) => c.days.length); // The cities with a hotel. A city without days is seen on day trips, see "town" in data-kyoto.js.
  // Where the day is spent: its city, or the place of a day trip out of the three cities. All those trips share one color.
  const AWAY = { name: "Other day trips", color: "#c9245f" }, trips = new Map();
  const home = (p) => { if (!p.view?.trip) return cityOf(p.view?.town) || p.city; if (!trips.has(p)) trips.set(p, { ...p.city, name: p.view.trip, color: AWAY.color }); return trips.get(p); };
  const sleeps = (p) => (p.view?.trip || p.view?.town ? `, we sleep in ${esc(p.city.name)}` : ""), heard = (p) => (sleeps(p) ? `<span class="sr">${sleeps(p)}</span>` : ""); // Only for screen readers: the days already stand under the city of the hotel.
  const ends = (p) => (p.view?.travel ? p.view.travel.map(cityOf) : [home(p), home(p)]);
  const stayOf = (c) => (!c || c.days.length ? c : stays.find((x) => x.days.some((v) => v.town === c.id)));
  const stayName = (c) => [c.name, c.part].filter(Boolean).join(", "); // "Tokyo, Shinjuku": part tells two stays in one city apart.
  const said = (x) => esc(x).replaceAll(" | ", ", "); // A bar is read out as a comma.
  const named = (p) => !!p.view.route || !!p.view.trip?.split(" | ").every((x) => p.view.theme.includes(x)); // The title already says where.
  const cityText = (p) => { if (p.view?.route) return p.view.route; const [a, b] = ends(p); return a === b ? a.name : `${a.name} \u2192 ${b.name}`; };
  // The two colors of a day in the timeline, the calendar and the trip list. A travel day is half and half, a day trip a third hotel city and two thirds trip. A flight day can have DC.
  const DC = { name: "DC", color: "#96590a" }, halves = (p) => (p.view?.cal ? p.view.cal.map((x) => (x === "DC" ? DC : cityOf(x))) : p.view?.town || p.view?.trip ? [p.city, home(p)] : ends(p));
  // --cut is where the slanted split sits: 39% gives the first color a third of the box.
  const colors = (p) => { const [a, b] = halves(p); return `--from:${a.color};--to:${b.color}${p.view?.town || p.view?.trip ? ";--cut:39%;--tint:30%" : ""}`; };
  const flies = (p) => halves(p).every((x) => x === DC), dayColor = (p) => (flies(p) ? DC : p.city).color;
  // The number of a day. The first one is set by "firstDay" in data-trip.js.
  const dayNo = (p) => `Day ${trip.firstDay + dayPages.indexOf(p) - 1}`;
  // A calendar in a wide box. In a narrow one the same days are two columns under the name of each city, see .grid in day.css.
  function calendar() {
    const cells = []; let town = null;
    for (let d = new Date(2027, 3, 11); d <= new Date(2027, 4, 8); d.setDate(d.getDate() + 1)) {
      const label = d.toLocaleDateString("en-US", { month: "long", day: "numeric" }), n = d.getDate();
      const p = dayPages.find((q) => q.view?.title.endsWith(label));
      if (!p) cells.push(`<span class="off">${n}</span>`);
      else {
        const [a, b] = halves(p);
        if (town !== p.city) { town = p.city; cells.push(`<h3 class="town" style="--from:${town.color}">${esc(stayName(town))}</h3>`); }
        cells.push(`<button type="button" class="${a === b ? "" : "split"}" style="${colors(p)}" data-go-page="${p.key}" aria-pressed="${p === page}" aria-label="${dayNo(p)}, ${esc(p.view.title)}, ${p.view.theme === cityText(p) ? "" : `${said(cityText(p))}, `}${said(p.view.theme)}${sleeps(p)}"><span class="when"><em>${esc(p.view.tab.split(" ")[0])}</em><b>${n}</b><i>${dayNo(p)}${p.view.town ? `<u>, ${esc(cityOf(p.view.town).name)}</u>` : ""}</i></span><span class="plan2">${esc(p.view.brief).replace(" |", "&nbsp;|")}</span></button>`);
      }
    }
    const lists = [EVERY];
    return `<div class="cal"><div class="week">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<span>${x}</span>`).join("")}</div><div class="grid">${cells.join("")}</div><p class="ckey">${[...new Map([DC, ...cities, ...(dayPages.some((p) => p.view?.trip) ? [AWAY] : [])].map((c) => [c.name, c])).values()].map((c) => `<span style="--from:${c.color}">${esc(c.name)}</span>`).join("")}</p><p class="ckey two">Two colors: where the day starts, then where we go</p></div>
      <div class="chips">${lists.map((p) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}" aria-pressed="${p === page}">${esc(p.city.name)} ${esc(p.view.tab)}</button>`).join("")}</div>`;
  }
  const choice = (name, key, now, list) => `<div class="plans" role="group" aria-label="${name}">${list.map(([id, text]) => `<button type="button" data-${key}="${id}" aria-pressed="${id === now}">${text}</button>`).join("")}</div>`;
  const planSwitch = () => (window.TRIP_PLAN_SWITCH ? choice("Trip plan", "plan", plan, [["osaka-first", "Osaka first"], ["tokyo-first", "Tokyo first"]]) : ""); // Hidden while index.html has only one plan.
  // One day has two versions, see fuji-day.js.
  const daySwitch = () => (view.swap ? choice("Day trip", "day", window.TRIP_DAY, [["hakone", "Hakone"], ["fuji", "Mt. Fuji"]]) : "");
  // The whole trip in one row. The city of the page is open and shows its days, each in the color of where it is spent. A line below marks the days before the open one, a ring the open one.
  function drawTrip() {
    const now = dayPages.indexOf(page), open = stayOf(city) || null, of = (c) => dayPages.filter((p) => p.city === c);
    // A day that changes cities is one chip between the two, never a number in both.
    const chip = (p) => { const [a, b] = halves(p), split = a !== b, what = `${esc(p.view.theme)}${split && !named(p) ? `, ${esc(cityText(p))}` : ""}`; return `<button type="button" class="d ${split ? "split" : ""} ${now >= 0 && dayPages.indexOf(p) < now ? "past" : ""}" style="${split ? colors(p) : `--c:${a.color}`}" data-go-page="${p.key}" aria-pressed="${p === page}" aria-label="${esc(dayName(p.view))}, ${what.replaceAll(" | ", ", ")}" title="${esc(p.view.tab)}: ${what}">${p.view.tab.split(" ")[1]}</button>`; };
    $("trip").innerHTML = stays.map((c) => { const [first, ...rest] = of(c), split = first.view.travel; return `${split ? chip(first) : ""}<span class="town ${c === open ? "open" : ""}" style="--c:${c.color};--n:${c.nights}"><button type="button" data-go-page="${first.key}" ${c === open ? 'aria-current="true"' : ""} title="${esc(stayName(c))}, ${esc(c.dates)}">${esc(c.part || c.name)}<i class="nights">${c.nights} nights</i></button>${c === open ? (split ? rest : [first, ...rest]).map(chip).join("") : ""}</span>`; }).join("");
  }
  // "Thu Apr 15, 12:30 PM" becomes the time with its day below.
  const flight = (f) => { const end = (word, at) => { const [day, time] = at.split(", "); return `<span class="fl"><small>${word}</small><b>${esc(time)}</b><small>${esc(day)}</small></span>`; };
    return `<span class="time">${coded(`${f.from} \u2192 ${f.to}`)} | ${esc(f.code)}</span><span class="legs">${end("Depart", f.leave)}<span class="path"></span>${end("Arrive", f.land)}</span>${f.change ? `<span class="time">${esc(f.change)}</span>` : ""}`; };

  // ---------- pages ----------
  // Each plan keeps its own ticks. The older key belongs to Tokyo first.
  const TICKS = plan === "tokyo-first" ? "trip-booked" : `trip-booked-${plan}`;
  const ticks = { all: () => JSON.parse(store.get(TICKS) || "{}"), set: (id, on) => store.set(TICKS, JSON.stringify({ ...ticks.all(), [id]: on })) };
  // The colors of the stays, each as wide as its nights.
  const band = () => { const all = stays.reduce((n, c) => n + c.nights, 0); let n = 0; return `linear-gradient(90deg, ${stays.map((c) => { const from = n; n += c.nights; return `${c.color} ${Math.round((from / all) * 100) + (from ? 1 : 0)}% ${Math.round((n / all) * 100) - (n < all ? 1 : 0)}%`; }).join(", ")})`; };
  // ---------- the home page ----------
  // The calendar on the left, the map on the right, as on every day. The empty days before the trip hold the title and the menu.
  const roomy = matchMedia("(min-width: 1100px) and (min-height: 600px)");
  function seatMap() { app.classList.toggle("wide", !view && roomy.matches); app.classList.toggle("athome", !view); seatFind(); $("dayside").hidden = true; peeked = ""; clearTimeout(peekSoon); if (isDay()) lastDay = page; }
  // The photos of each day on the home page, the main one first. Each is [place, number of its photo].
  const COLLAGE = {
    "tokyo-thu15": [["dulles"], ["haneda", 2]], "tokyo-fri16": [["shinjuku"], ["kabukicho"], ["omoide", 1]], "tokyo-sat17": [["sensoji"], ["skytree"], ["shibuya-sky"]],
    "tokyo-sun18": window.TRIP_DAY === "fuji" ? [["chureito"], ["kawaguchiko"], ["lawson-fuji"]] : [["red-gate"], ["ashi-cruise", 1], ["hakone-ropeway"]],
    "tokyo-mon19": [["tokyo-tower"], ["teamlab-planets"], ["tsukiji", 2]], "tokyo-tue20": [["journey"], ["disneysea"], ["fantasy-springs"]],
    "osaka-wed21": [["dotonbori", 1], ["dotonbori"], ["shop-signs"]], "osaka-thu22": [["hozenji"], ["namba-yasaka"], ["doguyasuji", 1]], "osaka-fri23": [["inari"], ["kimono"], ["hanamikoji", 1]],
    "osaka-sat24": [["kuromon"], ["kuromon", 1], ["umeda-sky", 2]], "osaka-sun25": [["nara-park"], ["todaiji"], ["flying-tower"]], "osaka-mon26": [["shinsekai"], ["shinsaibashi"], ["tsutenkaku", 1]],
    "osaka-tue27": [["bamboo"], ["monkey-park"], ["nishiki"]], "osaka-wed28": [["katsuoji"], ["minoh-falls"], ["katsuoji", 1]], "osaka-thu29": [["glico"], ["round1", 1], ["yokocho", 1]],
    "tokyo2-fri30": [["shibuya-crossing"], ["pokemon-shibuya"], ["nonbei"]], "tokyo2-sat1": [["takeshita"], ["meiji-gate"], ["akihabara"]], "tokyo2-sun2": [["shibuya-crossing", 1], ["center-gai"], ["takeshita", 1]], "tokyo2-mon3": [["haneda"], ["haneda", 2]]
  };
  const shotsAt = (list) => list.map(([id, n = 0]) => shots(id)[n] || photos[id]?.[n]).filter(Boolean), dayShots = (p) => shotsAt(COLLAGE[p.key] || [[p.view.hero]]), dayPhoto = (p) => dayShots(p)[0] || shots(p.view.hero)[0];
  function tile(p) {
    const v = p.view, [wd, n] = v.tab.split(" "), fly = flies(p) || v.flight === 1;
    return `<button type="button" class="tile" style="--c:${(fly ? DC : p.city).color}" data-go-page="${p.key}" data-tile="${p.key}" aria-label="${esc(v.title)}, ${said(v.theme)}${sleeps(p)}"><span class="on"><em>${esc(wd)}</em><b>${n === "1" ? "May 1" : esc(n)}</b></span><span class="shot">${pic(dayPhoto(p), 500)}</span><span class="what">${v.brief.split(" | ").map((x) => `<span>${esc(x)}</span>`).join("")}</span></button>`;
  }
  function homeHtml() {
    const item = (attr, icon, text) => `<button type="button" ${attr}><i>${KINDS.svg(icon)}</i>${text}</button>`;
    return `<div class="month"><nav class="menu" aria-label="Menu">${item('data-go-page="places"', "place", "Places")}${item("data-stays", "hotel", "Stays")}${item("data-budget", "wallet", "Budget")}${item('data-book=""', "confirmation_number", "To Book")}${item("data-know", "info", "Tips")}${item("data-convert", "currency_exchange", "Yen / Time")}</nav>${dayPages.filter((p) => p.view).map(tile).join("")}</div>
      <dialog class="knowbox" aria-label="Tips"><div class="sheet"><header><h2>Tips</h2><button type="button" data-know-close aria-label="Close">&times;</button></header><div class="knowlist">${trip.know.map(([t, x]) => `<p><b>${esc(t)}</b>${esc(x)}</p>`).join("")}</div></div></dialog>`;
  }
  document.addEventListener("click", (e) => { if (view) return; if (e.target.closest("[data-stays]")) location.href = "stays.html"; else if (e.target.closest("[data-budget]")) location.href = "budget.html"; else if (e.target.closest("[data-convert]")) $("convert").click(); });
  document.addEventListener("click", (e) => { const d = document.querySelector(".knowbox"); if (!d) return; if (e.target.closest("[data-know]")) d.showModal(); else if (e.target.closest("[data-know-close]") || e.target === d) d.close(); });
  roomy.addEventListener("change", () => { if (!view) { drawPanel(); drawMap(); } });
  // Home on a wide screen: the map always shows one day, its stops in order, with the day at a glance below. Pointing at another day shows that one.
  // It starts with today during the trip, else the last day opened, else the first day in Japan.
  let peeked = "", peekSoon = 0, lastDay = null;
  const homeDay = () => { const n = new Date(), date = [n.getFullYear(), n.getMonth() + 1, n.getDate()].join(), today = dayPages.find((p) => p.view && dateOf(p.view).join() === date); return lastDay || today || dayPages[2]; }; // [0] is home, [1] the flight.
  function showDay(p) {
    peeked = p.key; const side = $("dayside"), v = p.view, c = dayColor(p);
    stopCam(); [pins, lines].forEach((l) => l.clearLayers()); drawInns(v);
    document.querySelectorAll(".tile").forEach((t) => t.classList.toggle("now", t.dataset.tile === p.key));
    const all = [...(v.travel && v.start ? [v.start] : []), ...v.stops].filter((s) => s.place), stops = all.filter((s) => spotAt(s.place)[1] < 150), spots = new Map(); // The flight itself is left out.
    stops.forEach((s) => { if (!spots.has(s.place)) spots.set(s.place, s); }); if (!spots.size) spots.set("haneda", { place: "haneda" });
    const ids = [...spots.keys()];
    stops.slice(1).forEach((s, i) => { const a = stops[i], pts = routes[wayKey(a, s)]?.flatMap((x) => x.pts) || pathOf(a.place, s.place) || []; if (a.place !== s.place) L.polyline([spotAt(a.place), ...pts, spotAt(s.place)], { className: "", weight: 5, opacity: .75, color: c, interactive: false }).addTo(lines); });
    ids.forEach((id, i) => { const m = pin(spotAt(id), `${i + 1}`, "spot", place(id).name, 0).addTo(pins); m.getElement().style.setProperty("--accent", c); });
    side.style.setProperty("--c", c);
    side.innerHTML = `<h2><small>${esc(dayName(v))}</small>${bits(v.theme)}</h2><div>${dayShots(p).map((f) => pic(f, 500)).join("")}</div><ol>${all.map((s) => `<li>${spots.has(s.place) ? `<i>${ids.indexOf(s.place) + 1}</i>` : ""}<span>${esc(s.time || "")}</span><b>${esc(shortName(s))}</b></li>`).join("")}</ol>`; side.hidden = false;
    fitTrip(ids.map(spotAt), side.offsetHeight + 60); placeInns();
  }
  // The map waits until the pointer rests on a day, then fades from one day to the other.
  function peek(p) {
    if (view || noMap || p.key === peeked) return; if (still.matches) return showDay(p);
    const both = [$("map"), $("dayside")], fade = (from, to, ms) => both.map((el) => el.animate({ opacity: [from, to] }, { duration: ms, easing: "ease-in-out", fill: "forwards" })), out = fade(1, 0, 160);
    out[0].finished.then(() => { if (!view && !crossing) showDay(p); const back = fade(0, 1, 300); return back[0].finished.then(() => [...out, ...back].forEach((a) => a.cancel())); }).catch(() => {});
  }
  const peekAt = (e) => { const t = e.target.closest?.(".tile"); clearTimeout(peekSoon); if (!view && roomy.matches && t) peekSoon = setTimeout(() => peek(dayPages.find((p) => p.key === t.dataset.tile)), 320); };
  $("mapwrap").addEventListener("pointerenter", () => clearTimeout(peekSoon)); // The day stays while the pointer is on the map.
  $("panel").addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") peekAt(e); }); $("panel").addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) peekAt(e); });
  // From page to page: the plan slides like a sheet of paper while the map flies on its own below it.
  let sliding = false, turns = 0;
  function turn(run) {
    const was = page, root = document.documentElement, mine = ++turns; if (still.matches || !was.view || !document.startViewTransition) return run();
    root.classList.add("turning");
    const t = document.startViewTransition(() => { sliding = true; try { run(); } finally { sliding = false; } const way = pages.indexOf(page) - pages.indexOf(was); if (way) root.dataset.pageway = way > 0 ? "on" : "back"; else t.skipTransition(); });
    t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (mine === turns) root.classList.remove("turning"); });
  }
  // From home to a day: the day flies up into the title while the map flies to its stops. Back home it is the other way.
  let crossing = false;
  function smooth(key, push = true) {
    const to = pages.find((p) => p.key === key.split("?")[0]) || (key === "trip" ? HOME : null), from = page;
    if (to?.view && from.view && to !== from) return turn(() => { const seen = mapSeen() && !quiet(), was = seen && camRaw(); go(key, push); if (seen) fly(was, camRaw()); });
    if (!to || to === from || !!to.view === !!from.view || still.matches || phone.matches || !document.startViewTransition || crossing) return go(key, push);
    const day = to.view ? to : from, root = document.documentElement;
    const name = () => { const t = document.querySelector(`[data-tile="${day.key}"]`), at = page.view ? { box: $("pick"), img: $("daythumb") } : { box: t, img: t?.querySelector(".shot") }; return [[at.box, "dayname"], [at.img, "dayphoto"]].filter(([e]) => e?.offsetWidth); };
    const put = (list) => list.forEach(([e, n]) => { e.style.viewTransitionName = n; }), drop = (list) => list.forEach(([e]) => { e.style.viewTransitionName = ""; });
    crossing = true; root.classList.add("crossing"); const old = name(); put(old); let fresh = [];
    const t = document.startViewTransition(() => { drop(old); const seen = mapSeen() && !quiet(), was = seen && camRaw(); go(key, push); if (seen) fly(was, camRaw()); fresh = name(); put(fresh); });
    t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { drop(fresh); crossing = false; root.classList.remove("crossing"); });
  }
  // Under every day: the activities, food and shops of each city we spend time in. A travel day skips its first stop, which is the place it leaves.
  function nearbyHtml() {
    const stops = view.travel ? view.stops.slice(1) : view.stops, towns = [...new Set(stops.map((s) => owner[s.place].name))].map((town) => listOf(town)).filter(Boolean);
    return !towns.length ? "" : `<div class="chips nearby">${towns.map((p) => Object.keys(CATS).map((kind) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}?kind=${kind}">${esc(listName(p, kind))}</button>`).join("")).join("")}</div>`;
  }
  const starred = (name, on) => (on ? esc(name).replace(/\S+$/, (w) => `<span class="keep">${w}${STAR}</span>`) : esc(name)); // The star never starts a line of its own.
  // The icon says what a place is. Its name is there for screen readers.
  const typeLine = (it) => { const k = KINDS.place(it.place); return `<small class="type">${k.icon}<span class="sr">${esc(k.what)}, </span><span>${it.chain ? `${countOf(it.chain)} locations` : it.areas.length > 1 ? `${it.areas.length} areas` : esc(it.area)}</span></small>`; };
  const countOf = (c) => sitesOf(c).reduce((n, [, list]) => n + list.length, 0);
  // All locations of a chain. The city being viewed comes first and is open. here: the location of the day.
  const chainHtml = (c, town, here) => `<div class="chain">${sitesOf(c).sort(([a], [b]) => (b === town) - (a === town)).map(([name, list]) => `<details class="town" ${name === town ? "open" : ""}><summary><b>${esc(name)}</b><span>${list.length} ${list.length > 1 ? "locations" : "location"}</span>${chevron}</summary><ul class="branches">${list.map((b) => `<li data-branch="${b.id}" ${here === b.id ? 'class="now"' : ""}><span><b>${starred(b.name, b.top)}</b>${b.area && b.area !== b.name ? `<span class="where">${esc(b.area)}</span>` : ""}${dayMark(b.days)}${b.hours ? `<span class="time">${/^\d/.test(b.hours) ? "Open " : ""}${esc(b.hours)}</span>` : ""}${b.note ? `<span>${esc(b.note)}</span>` : ""}${b.near.map((x) => `<span>${esc(x)}</span>`).join("")}</span><span class="links">${web(b.site, `${CHAINS[c].name} ${b.name}`)}<a class="gm" href="${esc(b.href)}" target="_blank" rel="noopener" title="Open in Google Maps" aria-label="Open ${esc(CHAINS[c].name)} ${esc(b.name)} in Google Maps">${KINDS.svg("place")}</a></span></li>`).join("")}</ul></details>`).join("")}</div>`;
  ["filters", "book"].forEach((id) => $(id).addEventListener("click", (e) => { if (e.target === $(id)) $(id).close(); })); // The dialog itself is hit only outside its sheet.

  // ---------- the list of places ----------
  // One select per filter. Each choice shows how many places it leaves with the other filters as they are.
  function filterHtml() {
    const all = acts(page), count = (k, v) => all.filter((it) => passes(it, { ...filter, [k]: v, ...(k === "type" ? { series: "" } : {}) })).length;
    const box = (k, name, none, options) => `<label><span>${name}</span><select data-f="${k}" class="${filter[k] ? "set" : ""}"><option value="">${none}</option>${options.map(([v, text]) => { const n = count(k, v); return `<option value="${v}" ${filter[k] === v ? "selected" : ""} ${n || filter[k] === v ? "" : "disabled"}>${esc(text)}${filter[k] === v ? "" : ` (${n})`}</option>`; }).join("")}</select></label>`;
    return box("area", "Area", "All areas", view.areas.filter((a) => all.some((it) => it.areas.includes(a))).map((a) => [slug(a), a])) + (filter.kind ? box("type", "Type", "All types", typeList(filter.kind).filter((t) => all.some((it) => it.cat === filter.kind && it.types.includes(t))).map((t) => [slug(t), t])) : "")
      + (filter.type === "anime-characters" ? box("series", "Series", "All series", SERIES.map(([v, text]) => [v, text])) : "") + box("status", "Status", "Any status", STATUS)
      + `<label><span>Sort by</span><select data-f="sort">${SORTS.map(([v, text]) => `<option value="${v}" ${(filter.sort || "") === v ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
  }
  const usedFilters = () => ["area", "type", "series", "status"].filter((k) => filter[k]).length;
  const countHtml = () => { const n = items().length, all = acts(page).filter((it) => passes(it, { kind: filter.kind })).length; return `<b>${n === all ? n : `${n} of ${all}`}</b> places`; };
  const filterButton = (text = "Filter and Sort") => `<button type="button" class="openfilters" aria-haspopup="dialog" aria-label="Filter and Sort">${KINDS.svg("filter_list")}${text}${usedFilters() ? `<i>${usedFilters()}</i>` : ""}</button>`;
  // Everything or one of the three groups, each with how many places the word and the other filters leave.
  const catsHtml = () => ["", ...Object.keys(CATS)].map((k) => `<button type="button" data-cat="${k}" aria-pressed="${filter.kind === k}">${k ? CATS[k][0] : "Everything"}<i>${acts(page).filter((it) => passes(it, { ...filter, kind: k, type: "", series: "" })).length}</i></button>`).join("");
  const countRow = () => `<span>${countHtml()}</span>${usedFilters() ? '<button type="button" data-clear>Clear filters</button>' : ""}`, fieldsHtml = () => (phone.matches ? filterButton("Filter") : `<div class="fields">${filterHtml()}</div>`);
  const townsHtml = () => `<div class="ltowns" role="group" aria-label="City">${[EVERY, ...listPages].map((p) => `<button type="button" style="--accent:${p.city.color}" data-go-page="${p.key}${filter.kind ? `?kind=${filter.kind}` : ""}" aria-pressed="${p === page}">${esc(p.city.name)}</button>`).join("")}</div>`;
  const barHtml = () => `<div class="fbar">${townsHtml()}<div class="lcats" role="group" aria-label="Kind of place">${catsHtml()}</div><div class="lfind"><input id="listfind" type="search" value="${esc(filter.q)}" placeholder="Search this list" aria-label="Search this list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><div class="lfields">${fieldsHtml()}</div></div><p class="count" role="status">${countRow()}</p></div>`;
  // While a word is typed, only what is around its box is drawn again, so the box keeps the cursor.
  let typing = 0;
  document.addEventListener("input", (e) => {
    if (e.target.id !== "listfind") return; filter = readFilter(new URLSearchParams({ ...filter, q: e.target.value }).toString()); selected = null; sets.length = 0;
    history.replaceState(null, "", `#${page.key}${query()}`); const box = $("content"), put = (q, html) => { box.querySelector(q).innerHTML = html; };
    put(".lcats", catsHtml()); put(".lfields", fieldsHtml()); put(".count", countRow()); put(".results", resultsHtml()); drawState();
    clearTimeout(typing); typing = setTimeout(() => { if (view && !isDay()) drawMap(); }, 300);
  });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; setFilter({ ...filter, kind: b.dataset.cat, type: "", series: "" }); $("content").querySelector(`.lcats [data-cat="${b.dataset.cat}"]`)?.focus({ preventScroll: true }); });
  function setFilter(next, focus) {
    filter = readFilter(new URLSearchParams(next).toString()); selected = null;
    history.replaceState(null, "", `#${page.key}${query()}`);
    drawPanel(); drawMap(); if ($("filters").open) drawSheet();
    // On a touch screen, focus on a new select would open its menu again.
    if (focus && matchMedia("(hover: hover)").matches) ($("filters").open ? $("filterform") : $("content")).querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
  }
  function drawSheet() { $("filterform").innerHTML = filterHtml() + (usedFilters() ? '<button type="button" data-clear>Clear filters</button>' : ""); $("filtersdone").textContent = `Show ${items().length} places`; }
  document.addEventListener("change", (e) => { const k = e.target.dataset?.f; if (k) setFilter({ ...filter, [k]: e.target.value }, k); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-clear]")) setFilter({ sort: filter.sort || "", kind: filter.kind, q: filter.q }, "area"); else if (e.target.closest(".openfilters")) { drawSheet(); $("filters").showModal(); } });
  $("filtersclose").addEventListener("click", () => $("filters").close()); $("filtersdone").addEventListener("click", () => $("filters").close());
  // A day trip kept whole: its stops and the ways between them, as on a day page. "trip" of a place has the same form as "stops" of a day.
  function tripHtml(p) {
    if (!p.trip) return "";
    const eat = p.trip[0].eat;
    return `<div class="trip"><ol class="steps">${eat ? `<li class="between">${KINDS.svg("ramen_dining")}<span>${esc(eat[0])}<small>${esc(eat[1])}</small></span></li>` : ""}${p.trip.map((s, k) => {
      const next = p.trip[k + 1], n = s.next, [long, all] = n ? lengths(n, p.moving) : [], f = !s.photos && next && shots(s.place)[0], q = place(s.place), text = [lasts(s, next), s.detail || (!s.photos && next && q.story) || ""].filter(Boolean).join(" | ");
      return `<li><span>${glue(next ? whenOf(s, next) : s.time)}</span><div>${f ? pic(f) : ""}<b>${esc(s.title)}<small>${esc(text)}</small></b></div><span class="links">${maps(s.place)}</span></li>${n && next ? `<li class="between">${KINDS.svg(TRAVEL[n.mode])}<span>${esc(`${long}, ${goes(s, next)}`)}<small>${esc([all, n.how].filter(Boolean).join(" | "))}</small></span>${dirs(route(s.place, n, next.place), place(next.place).name)}</li>` : ""}`;
    }).join("")}</ol>${p.book ? `<p>${esc(p.book)}</p>` : ""}</div>`;
  }
  function actHtml(it, i) {
    const on = i === selected; return `<section class="act ${on ? "on" : ""}" data-i="${i}" style="--accent:${tone(it.place)}"><div class="row" role="button" tabindex="0" aria-haspopup="dialog"><span class="pict">${thumb(it.place)}</span><span class="what"><b>${it.chain ? esc(nameOf(it)) : starred(place(it.place).name, it.top)}</b>${typeLine(it)}</span>${dayMark(it.days)}${arrow("")}</div></section>`;
  }
  // Sorted by area or by day, the list gets a heading for each.
  const headOf = (it) => (filter.sort === "area" ? it.area : filter.sort === "day" ? (it.days[0] ? dayName(it.days[0].p.view) : "Not planned") : "");
  const actsHtml = () => `${barHtml()}<div class="results">${resultsHtml()}</div>`;
  // Nothing in this group, but something in the others: one press shows it.
  const elsewhere = () => { const n = filter.kind ? acts(page).filter((it) => passes(it, { ...filter, kind: "", type: "", series: "" })).length : 0; return `<p class="note">No place matches${usedFilters() ? " all of these filters" : ""}.</p>${n ? `<div class="chips"><button type="button" style="--accent:${city.color}" data-cat="">Show ${n} in Everything</button></div>` : ""}`; };
  function resultsHtml() {
    const list = items(), groups = []; list.forEach((it, i) => { const h = headOf(it); if (!groups.length || groups.at(-1).h !== h) groups.push({ h, html: "" }); groups.at(-1).html += actHtml(it, i); });
    return `${groups.map((g) => `${g.h ? `<h3>${esc(g.h)}</h3>` : ""}<div class="list actlist">${g.html}</div>`).join("") || elsewhere()}<p class="starkey">${list.some((x) => x.top) ? `${STAR}Must do ` : ""}<span class="sched">${KINDS.svg("event_available")}</span>In the schedule</p>${view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""}`;
  }

  // Sunrise and sunset where the day is. A travel day has the sunrise of the first city and the sunset of the second.
  const dayName = (v) => `${v.tab.slice(0, 3)}, ${v.title.split(", ")[1]}`; // "Fri, April 16"
  // The box has one size on every day. A title too long for its line takes two smaller ones, split only at a bar.
  const bits = (x) => x.split(" | ").map((w, i, all) => `<span class="bit">${coded(w)}${all[i + 1] ? " |" : ""}</span>`).join(" ");
  // Every day has the same size: the largest at which the longest title of the trip fits on two lines.
  let sized = "";
  function fitTitle() {
    const words = $("daytitle").querySelector(".theme"); if (!words || !isDay()) return;
    const key = `${words.clientWidth}`; words.classList.add("two");
    if (sized.split(":")[0] !== key) {
      words.style.fontSize = ""; let px = parseFloat(getComputedStyle(words).fontSize); const line = parseFloat(getComputedStyle(words).lineHeight);
      const long = dayPages.filter((p) => p.view).map((p) => p.view.theme).sort((x, y) => y.length - x.length).slice(0, 8);
      const cut = () => long.some((t) => { words.innerHTML = bits(t); return words.scrollWidth > words.clientWidth || words.scrollHeight > line * 2 + 2; });
      while (px > 12.5 && cut()) words.style.fontSize = `${px -= .5}px`;
      sized = `${key}:${px}`;
    }
    words.style.fontSize = `${sized.split(":")[1]}px`; words.innerHTML = bits(view.theme);
  }
  const dateOf = (v) => { const d = new Date(`${v.title.split(", ")[1]}, 2027`); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
  // The sun of a day trip is the sun of the place in "dusk", not of the city.
  const sunOf = (v) => tools.sun(dateOf(v), v.dusk ? spotAt(v.dusk) : ends(page)[1].at, "Asia/Tokyo");
  function drawSun() {
    $("sunbtn").hidden = !isDay() || !!view.sun; if ($("sunbtn").hidden) return;
    const t = sunOf(view);
    $("sunnow").innerHTML = `${glue(t.rise)} | ${glue(t.set)}`; $("sunbtn").title = `Sunrise ${t.rise}, sunset ${t.set}`;
  }
  function viewHtml() {
    if (!isDay()) return actsHtml();
    const list = `<div class="list plan">${theadHtml()}${planHtml()}</div>${ideasHtml()}`;
    return `${daySwitch()}${view.alert ? `<p class="today">${KINDS.svg("info")}<span>${esc(view.alert)}</span></p>` : ""}${movesHtml()}${list}${list.includes(STAR) ? `<p class="starkey">${STAR}Must do</p>` : ""}${nearbyHtml()}`;
  }

  // ---------- the stop slider ----------
  // A line with one dot per stop. The marker follows the reading position; tap, drag or use the arrow keys to move.
  const rail = $("jump"), panel = $("panel");
  let held = false, pinned = null; // held: a finger is on it. pinned: the stop just jumped to, until the next scroll by hand.
  let dots = [{ x: 0, r: 0 }], bands = []; // dots: where each dot stands, x in pixels and its row. bands: the rows of the line, one or more, each with its first dot, its ends and its top.
  // Between two rows the marker runs out at the end of one and comes in at the start of the next.
  const spotOf = (v) => { const i = Math.max(0, Math.min(dots.length - 1, Math.floor(v))), a = dots[i], b = dots[i + 1], t = v - i; if (!b || !t) return a; if (a.r === b.r) return { x: a.x + (b.x - a.x) * t, r: a.r }; return t <= .5 ? { x: a.x + (bands[a.r].b - a.x) * t * 2, r: a.r } : { x: b.x - (b.x - bands[b.r].a) * (1 - t) * 2, r: b.r }; };
  // The marker, and how far each row is filled.
  function setMark(v) {
    const p = spotOf(v), grip = rail.querySelector(".grip"); if (!grip || !bands[p.r]) return;
    grip.style.left = `${p.x}px`; grip.style.setProperty("--top", `${bands[p.r].top}px`);
    rail.querySelectorAll(".line i").forEach((e, r) => { const b = bands[r]; if (b) e.style.width = `${r < p.r ? b.b - b.a : r > p.r ? 0 : p.x - b.a}px`; });
  }
  // With the panel of a stop open, the line shows that stop first and then its steps.
  const inner = () => inside !== null && inside === selected && trailOf(items()[inside]).length > 0;
  const railList = () => (inner() ? [items()[inside], ...trailOf(items()[inside])].map((x, k) => ({ name: k ? x.what : shortName(x), title: k ? x.what : x.title, time: k ? x.from : x.time, color: tone(items()[inside].place) })) : items().map((s) => ({ name: shortName(s), title: s.title, time: s.time, color: tone(s.place) })));
  const railNow = () => (inner() ? trailOf(items()[inside]).findIndex((x) => x.k === stepAt) + 1 : selected ?? 0);
  function drawRail() {
    const list = isDay() ? railList() : [], land = isDay() && !inner() && view.finish?.air; // Where a flight lands is a quiet end of the line, not a stop.
    rail.hidden = $("stops").hidden = !isDay(); rail.classList.toggle("one", list.length === 1 && !land);
    rail.innerHTML = rail.hidden ? "" : `<div class="track"><div class="line"><i></i>${list.map((s) => `<span class="dot" style="--accent:${s.color}"><b data-name="${esc(s.name)}"></b></span>`).join("")}${land ? `<span class="dot end"><b data-name="${esc(view.finish.short)}"></b></span>` : ""}</div><span class="grip"></span></div>`;
    rail.setAttribute("aria-valuemax", list.length); rail.setAttribute("aria-label", inner() ? "Step" : "Stop");
    pinned = lastRead = null; moveRail(railNow()); fitRail();
  }
  const pen = document.createElement("canvas").getContext("2d"), nb = (t) => t.replace(/-/g, "\u2011"), textWide = (t) => Math.ceil(pen.measureText(nb(t)).width) + 1;
  // A name in two lines of about the same width, or in one when it has no space or hyphen.
  const twoLines = (t, at) => { const cuts = [...t.matchAll(at)].map((m) => m.index + 1); return cuts.map((k) => [t.slice(0, k).trim(), t.slice(k)]).map((l) => ({ l, w: Math.max(...l.map(textWide)) })).sort((a, b) => a.w - b.w)[0] || { l: [t], w: textWide(t) }; };
  // Every dot stands over the middle of its name, and every name is whole. Names wrap to two lines when one is too long; if that is not enough, the dots take two rows, or three on a very small screen.
  const GAP = 10;
  function rowOf(names, room) {
    const all = names.map((t) => ({ t, l: [t], w: textWide(t) })), need = () => all.reduce((s, x) => s + x.w, 0) + GAP * (all.length - 1);
    // The longest names wrap first, at a space. At a hyphen only if that is still too wide.
    const wrap = (at) => { const more = all.map((x) => ({ x, two: twoLines(x.t, at) })).filter(({ x, two }) => two.w < x.w).sort((p, q) => (q.x.w - q.two.w) - (p.x.w - p.two.w)); while (need() > room && more.length) { const b = more.shift(); Object.assign(b.x, b.two); } };
    wrap(/ /g); wrap(/[ -]/g); return { all, fits: need() <= room };
  }
  // Every way to cut the dots into rows, the most even first.
  const cutsOf = (n, rows) => { const out = rows === 1 ? [[n]] : rows === 2 ? Array.from({ length: n - 1 }, (_, k) => [k + 1, n - k - 1]) : Array.from({ length: n - 2 }, (_, a) => Array.from({ length: n - a - 2 }, (_, b) => [a + 1, b + 1, n - a - b - 2])).flat(); return out.sort((a, b) => (Math.max(...a) - Math.min(...a)) - (Math.max(...b) - Math.min(...b)) || b[0] - a[0]); };
  function fitRail() {
    const names = [...rail.querySelectorAll(".dot b")], room = rail.clientWidth, n = names.length;
    if (rail.hidden || !room || !n) return;
    const face = getComputedStyle(names[0]).fontFamily, words = names.map((e) => e.dataset.name); let size = 13, rows;
    const tryAll = (count, sizes) => { for (size of sizes) { pen.font = `700 ${size}px ${face}`; for (const cut of cutsOf(n, count)) { let k = 0; rows = cut.map((c) => rowOf(words.slice(k, k += c), room)); if (rows.every((r) => r.fits)) return true; } } return false; }; // The current name is bold, so all are measured in bold.
    tryAll(1, [13]) || (n > 1 && tryAll(2, [13, 12.5, 12, 11.5])) || (n > 2 && tryAll(3, [13, 12.5, 12, 11.5, 11]));
    const track = rail.firstElementChild, lines = [...track.querySelectorAll(".line")];
    while (lines.length < rows.length) { const e = document.createElement("div"); e.className = "line"; e.innerHTML = "<i></i>"; lines.at(-1).after(e); lines.push(e); }
    lines.splice(rows.length).forEach((e) => { lines[0].append(...e.querySelectorAll(".dot")); e.remove(); });
    let at = 0, top = 0; dots = []; bands = [];
    rows.forEach(({ all }, r) => {
      const m = all.length, least = all.slice(1).map((x, i) => (x.w + all[i].w) / 2 + GAP), span = room - (all[0].w + all[m - 1].w) / 2;
      // Dots as evenly apart as the names allow: the short gaps grow first.
      let lo = 0, hi = span; for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (least.reduce((s, g) => s + Math.max(g, mid), 0) > span) hi = mid; else lo = mid; }
      let x = m > 1 ? all[0].w / 2 : room / 2; const a = r ? 0 : x, high = 43 + (Math.max(...all.map((y) => y.l.length)) - 1) * 16;
      all.forEach((y, i) => { if (i) x += Math.max(least[i - 1], lo); const b = names[at++], dot = b.parentElement; b.innerHTML = y.l.map((t) => esc(nb(t))).join("<br>"); lines[r].append(dot); dot.style.left = `${x}px`; dots.push({ x, r }); });
      const b = r < rows.length - 1 ? room : x; bands.push({ a, b, top, first: at - m });
      lines[r].style.cssText = `--a:${a}px;--b:${b}px;height:${high}px`; top += high;
    });
    rail.style.setProperty("--name", `${size}px`); rail.style.setProperty("--tall", `${top}px`);
    moveRail(rail.getAttribute("aria-valuenow") - 1);
  }
  function moveRail(to) {
    if (rail.hidden) return; if (inner()) to = railNow();
    const list = railList(), n = list.length - 1, at = Math.max(0, Math.min(n, to)), near = Math.round(at);
    setMark(at);
    [...rail.querySelectorAll(".dot")].forEach((d, i) => { d.classList.toggle("now", i === near && (wayOn === null || inner())); });
    rail.setAttribute("aria-valuenow", near + 1);
    rail.setAttribute("aria-valuetext", `${near + 1} of ${n + 1}, ${list[near].title}, ${list[near].time}`);
  }
  const stopEls = () => [...$("content").querySelectorAll(".plan > .stop")];
  // Scroll position at which each stop is reached. The last ones share what is left, since the page ends before they reach the top.
  function marks() {
    const max = Math.max(1, panel.scrollHeight - panel.clientHeight), base = panel.getBoundingClientRect().top + (stacked.matches ? 0 : $("bar").offsetHeight) + headHigh() - panel.scrollTop + 10;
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
    if (rail.hidden || held || inside !== null) return;
    if (pinned !== null) return moveRail(pinned);
    if (panel.scrollHeight <= panel.clientHeight) return; // Nothing to scroll: the chosen stop stays.
    moveRail(scrolled());
    const i = readAt(), was = selected; if (i === lastRead) return;
    lastRead = i; if (i === was) return;
    reading(i);
    if (i !== null) travel(i); else if (mapSeen() && legs.length) zoomTo(focusOf(view) ? "part" : "whole");
  }
  const release = () => { if (pinned !== null) { pinned = null; lastRead = readAt(); } };
  // The stop being read is the chosen one. Only marks change, so photos and the map stay as they are.
  function reading(i) {
    markWay(null);
    if (i === selected) return;
    if (stepAt !== null) leaveStep(); else mark(null); selected = i; map.closePopup(); ownPins(i);
    stopEls().forEach((el, k) => { el.classList.toggle("on", k === i); });
    drawState(); paintPins(); zoomButtons();
  }
  panel.addEventListener("scroll", followScroll, { passive: true });
  ["wheel", "touchmove", "pointerdown", "keydown"].forEach((k) => $("content").addEventListener(k, release, { passive: true }));
  // A new width moves the rows, but it must not choose another stop.
  new ResizeObserver(() => requestAnimationFrame(() => { if (selected !== null && isDay()) pinned ??= selected; fitRail(); fitTitle(); followScroll(); })).observe(rail);
  new ResizeObserver(() => requestAnimationFrame(() => app.style.setProperty("--barh", `${$("bar").offsetHeight}px`))).observe($("bar"));
  // Dragging scrolls the plan along, between stops too.
  let pulled = null;
  function scrollPlan(to) {
    const t = marks(), at = Math.max(0, Math.min(t.length - 1, to)), i = Math.floor(at), from = i ? t[i] : 0;
    panel.scrollTop = from + ((t[i + 1] ?? from) - from) * (at - i);
  }
  const railAt = (e) => {
    const box = rail.getBoundingClientRect(), x = e.clientX - box.left, r = Math.max(0, bands.findLastIndex((b) => b.top <= e.clientY - box.top)), row = bands[r], end = (bands[r + 1]?.first ?? dots.length) - 1;
    let i = row.first; if (x < dots[i].x) return r ? i - Math.min(1, (dots[i].x - x) / (dots[i].x - row.a || 1)) * .49 : 0;
    while (i < end && dots[i + 1].x <= x) i++;
    return i < end ? i + (x - dots[i].x) / (dots[i + 1].x - dots[i].x) : i + (bands[r + 1] ? Math.min(1, (x - dots[i].x) / (row.b - dots[i].x || 1)) * .49 : 0);
  };
  rail.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; pulled = e.clientX; rail.setPointerCapture(e.pointerId); rail.classList.add("held"); });
  rail.addEventListener("pointermove", (e) => { if (!held || (pulled !== null && Math.abs(e.clientX - pulled) < 4)) return; pulled = null; pinned = null; if (inner()) return setMark(railAt(e)); scrub(railAt(e)); });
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
    // A tap goes to the nearest stop, at once. After a drag the map glides to it.
    if (e.type === "pointercancel") return;
    const i = Math.max(0, Math.min(railList().length - 1, Math.round(railAt(e))));
    if (inner()) { if (i === railNow()) return moveRail(); return i ? pickStep(selected, trailOf(items()[selected])[i - 1].k, false, true) : byArrow(() => jump(selected)); }
    if (pulled !== null) return jump(i);
    const seen = mapSeen() && !quiet(), from = seen && camRaw(); jump(i); if (seen) fly(from, camRaw());
  };
  rail.addEventListener("pointerup", letGo); rail.addEventListener("pointercancel", letGo);
  rail.addEventListener("keydown", (e) => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key], to = { Home: 0, End: items().length - 1 }[e.key];
    if (!by && to === undefined) return;
    e.preventDefault(); e.stopPropagation(); if (tooSoon(e)) return;
    if (by) advance(by); else byArrow(() => jump(to));
  });

  // A key held down steps about seven times a second, however fast the keyboard repeats.
  let stepped = 0;
  const tooSoon = (e) => { if (e.repeat && e.timeStamp - stepped < 140) return true; stepped = e.timeStamp; return false; };

  function drawPanel() {
    sets.length = 0;
    $("content").innerHTML = view ? viewHtml() : homeHtml();
    seatMap();
    countLeft();
    if (inside !== null) drawDetail();
    drawTrip(); drawRail(); drawState(); drawSun(); fitRows();
  }
  // Everything that changes with the chosen stop. The plan itself stays as it is, so photos do not reload.
  function drawState() {
    const list = items(), now = list[selected], at = dayPages.indexOf(page); markRow();
    // Two lines on every day: what we do, then the date and the number of the day. The city is only for screen readers.
    $("daythumb").innerHTML = isDay() && dayPhoto(page) ? pic(dayPhoto(page)) : "";
    const parts = !view ? ["April 15 - May 3"] : isDay() ? [esc(dayName(view).replace(/(, \w{3})\w*/, "$1")), `${dayNo(page)}<span class="sr">, ${esc(cityText(page))}${sleeps(page)}</span>`] : [];
    $("daytitle").innerHTML = `<span class="theme">${!view ? esc(trip.title) : isDay() ? bits(view.theme) : esc(listName(page, filter.kind))}</span>${parts.length ? `<span class="dated">${parts.map((x) => `<span>${x}</span>`).join("")}</span>` : ""}`; fitTitle();
    const DASHED = ["bus", "taxi", "boat", "lift"], modes = isDay() ? ["plane", "train", "walk", ...DASHED].filter((m) => [view.start, ...view.stops].some((s) => s?.next?.mode === m)) : [], dashed = modes.filter((m) => DASHED.includes(m)), used = modes.filter((m) => !dashed.slice(1).includes(m)); // They all have the same line.
    const either = dashed.map((m, k) => (k ? `${k === dashed.length - 1 ? " or " : ", "}${MODES[m].toLowerCase()}` : MODES[m])).join("");
    $("legend").hidden = !used.length || calm();
    const named = isDay() ? [view.start || {}, ...view.stops].flatMap((s, i) => (((x) => x && routes[wayKey(s, x)])(view.stops[i] || view.finish) || []).filter((k) => k.color)) : [], trains = [...new Map(named.map((k) => [k.line, k.color]))];
    // One "Train" for every line: its mark shows the colors in use today. The line names are in the train's own steps.
    const tones = trains.map(([, c]) => c), mix = tones.length > 1 ? `linear-gradient(90deg, ${tones.map((c, k) => `${c} ${k / tones.length * 100}% ${(k + 1) / tones.length * 100}%`).join(", ")})` : tones[0];
    $("legend").innerHTML = used.map((m) => (m === "train" && mix ? `<span class="rail" style="--c:${mix}">Train</span>` : `<span class="${m}">${m === dashed[0] ? either : MODES[m]}</span>`)).join("");
    $("home").setAttribute("aria-pressed", !view); $("before").disabled = at === 0; $("after").disabled = at === dayPages.length - 1;
    $("dock").firstElementChild.textContent = view && !isDay() ? "List" : "Plan";
    const end = selected === list.length - 1 && isDay(), nextDay = dayPages[at + 1];
    const steps = isDay() && now ? trailOf(now) : [], s = stepAt !== null && now ? steps : null, k = s ? s.findIndex((x) => x.k === stepAt) : -1;
    $("where").textContent = s ? `Step ${k + 1} of ${s.length}: ${s[k].what}` : wayOn !== null && isDay() ? `To ${shortName(nextOf(wayOn))}` : now ? `${selected + 1} of ${list.length}: ${now.title || nameOf(now)}` : !view ? "Start the trip" : isDay() ? "Start the day" : "Go through the list";
    // Every arrow goes through the steps of a stop, then to the next stop, then into the next day. Only the ends of the trip stop them.
    const first = isDay() && !selected && !s && inside === null, shut = isDay() && inside === null && panelOf(selected), last = end && !shut && !steps[k + 1];
    const names = { back: s ? "Previous step" : isDay() && inside !== null ? "Back to the day" : first ? "Previous day" : "Previous stop", on: shut ? "Open this stop" : steps[k + 1] ? "Next step" : last ? "Next day" : "Next stop" }, off = { back: first ? at < 2 : !s && !selected && inside === null, on: view ? (isDay() ? last && !nextDay : selected === list.length - 1) : false };
    [["prev", "back"], ["sprev", "back"], ["next", "on"], ["snext", "on"]].forEach(([id, w]) => { $(id).disabled = off[w]; $(id).title = names[w]; $(id).setAttribute("aria-label", names[w]); });
    [["hprev", at < 2 && !selected, selected ? "Previous stop" : "Previous day"], ["hnext", end && !nextDay, end ? "Next day" : "Next stop"]].forEach(([id, no, name]) => { $(id).disabled = no; $(id).title = `${name}, skip the steps`; $(id).setAttribute("aria-label", `${name}, skip the steps`); });
    if (inside !== null) { markStep(); if (inner()) moveRail(); }
    drawCard(s, k);
  }

  // ---------- phone: the stop card on the map ----------
  // Shows the trip, the day or a stop. New content slides in from the side it lies on.
  let cardAt = null;
  function drawCard(steps, k) {
    const step = steps?.[k], list = items(), now = list[selected], leg = now?.next, after = now && nextOf(selected);
    const face = step ? step.id : now ? now.place : view ? view.hero : "chureito";
    $("card").style.setProperty("--accent", owner[now ? now.place : face] ? tone(now ? now.place : face) : ""); // The travel icon takes the stop's city.
    const text = (time, name) => `<span><span class="time">${esc(time)}</span><span class="name">${esc(name)}</span></span>`;
    $("cmain").innerHTML = img(face) + (step ? text(step.to ? tools.range({ time: step.from, end: step.to }) : step.from, step.what) : now ? text(isDay() ? [whenOf(now, after), lasts(now, after)].filter(Boolean).join(", ") : `${selected + 1} of ${list.length}`, now.title || nameOf(now)) : view ? text(isDay() ? view.title : listName(page, filter.kind), isDay() ? view.brief : view.theme) : text(trip.dates, trip.title));
    $("cleg").innerHTML = step ? `<span>Step ${k + 1} of ${steps.length}, ${esc(shortName(now))}</span>${gmap(step.id)}` : leg ? `${icon(leg.mode)}<b>${[MODES[leg.mode], goes(now, after), lengths(leg, view.moving)[0]].filter(Boolean).map(esc).join(", ")}${lengths(leg, view.moving)[1] ? `<small>${esc(lengths(leg, view.moving)[1])}</small>` : ""}</b>${leg.mode === "plane" ? "" : dirs(route(outOf(now), leg, after && inOf(after)), "")}` : now ? `<span>${esc(place(now.place).name)}</span>${gmap(now.place)}` : view && !isDay() ? filterButton() : `<span>${esc($("where").textContent)} with the right arrow</span>`;
    $("cprev").disabled = $("prev").disabled; $("cnext").disabled = $("next").disabled;
    $("cprev").setAttribute("aria-label", $("prev").getAttribute("aria-label"));
    $("cnext").setAttribute("aria-label", $("next").getAttribute("aria-label"));
    const was = cardAt; cardAt = pages.indexOf(page) * 100 + (selected ?? -1) + (step ? (k + 1) / 100 : 0);
    if (was !== null && was !== cardAt && phone.matches && !still.matches) ["cmain", "cleg"].forEach((id) =>
      $(id).animate([{ opacity: 0, transform: `translateX(${Math.sign(cardAt - was) * 36}px)` }, { opacity: 1, transform: "none" }], { duration: MOVE, easing: SPRING }));
  }

  function select(i, fromMap) {
    if (isDay()) {
      reading(i); pinned = i; moveRail(i); travel(i);
      drawState(); const el = stopEls()[i];
      if (inside !== null) return opens(i) ? openDetail(i) : closeDetail();
      if (!fromMap) el.querySelector(".row").focus({ preventScroll: true });
      return seeRow(el.querySelector(".head"));
    }
    const find = (k) => $("content").querySelector(`[data-i="${k}"]`), was = selected, top = find(i)?.getBoundingClientRect().top;
    selected = i;
    [was, i].forEach((k) => k !== null && find(k)?.classList.toggle("on", k === i));
    drawState(); drawMap(fromMap !== "pin");
    const el = find(i);
    // Closing the item above must not make the list jump, so hold this one in place and then glide.
    if (el && top !== undefined) panel.scrollTop += el.getBoundingClientRect().top - top;
    if (!el) return; if (!fromMap) { el.querySelector(".row").focus({ preventScroll: true }); openCard({ id: items()[i].place, list: true }); }
    el.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
  }
  // To a stop in the table of the day. An open panel of another stop closes on the way.
  function jump(i) {
    if (inside === null || inside === i) return select(i, true);
    reading(i); closeDetail(); pinned = i; moveRail(i); travel(i); drawState();
  }
  // In sight and with something inside: then an arrow opens the panel before it goes on. On the map of a phone there is no panel to see.
  const panelOf = (i) => (!phone.matches || app.dataset.show === "plan") && i !== null && i >= 0 && opens(i);
  // Old links: a day keeps its date when its city changes, and the idea, evening and alternatives lists became one Activities page per city.
  const sameDay = (key) => dayPages.find((p) => p.view && p.view.id === /^[a-z]+\d*-([a-z]{3}\d+)$/.exec(key)?.[1]);
  const MOVED = { ...Object.fromEntries(["tokyo", "kyoto", "osaka"].flatMap((c) => ["alts", "ideas", "evenings", "food"].map((x) => [`${c}-${x}`, `${c}-activities`]))) };
  function go(key, push = true) {
    const was = pages.indexOf(page), [path, text] = key.split("?"), [base, old] = path.split("/");
    page = pages.find((p) => p.key === (MOVED[base] || base)) || sameDay(base) || HOME;
    city = page.city || null; view = page.view || null; filter = view && !isDay() ? readFilter(text, old, /-food$/.test(base) ? "food" : "") : {};
    const way = Math.sign(pages.indexOf(page) - was), hash = page.key + query();
    selected = null; wayOn = null; at = "whole"; dropDetail(); if (way) opened.clear();
    document.documentElement.style.setProperty("--accent", page.view ? dayColor(page) : "#0a62c4");
    document.title = !view ? trip.title : isDay() ? `${view.tab} | ${cityText(page).replaceAll(" | ", " & ")}` : listName(page, filter.kind);
    if (push && location.hash.slice(1) !== hash) history.pushState(null, "", `#${hash}`);
    else if (!push && location.hash && location.hash.slice(1) !== hash) history.replaceState(null, "", `#${hash}`); // An old link shows its new address.
    closePicker(); closeConvert(); dropCard(); if ($("filters").open) $("filters").close(); if ($("book").open) $("book").close();
    if (view?.stops) tools.setDay(dateOf(view));
    if (way) $("panel").scrollTop = 0; // A new filter on the same page keeps its place.
    drawPanel(); drawMap();
    transit?.cities(!view ? [] : isDay() ? [view.start, ...view.stops].filter(Boolean).map((s) => owner[s.place].id) : page === EVERY ? cities.map((c) => c.id) : [city.id]);
    if (way && !still.matches && !crossing && !sliding) $("content").animate([{ opacity: 0, transform: `translateX(${way * 40}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: SPRING });
  }
  addEventListener("popstate", () => { if (skipPop) { skipPop = false; return; }
    // Back closes only the card, so the address behind it is put back.
    if (spotcard.open) { closeCard(); return history.pushState(inside === null ? null : { inside: true }, "", `#${page.key}${query()}`); }
    if (inside !== null && location.hash.slice(1) === page.key) return closeDetail({ popped: true }); smooth(location.hash.slice(1), false); });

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
  // Everything on the page by name: the days, the stops, what is in them, then the lists of places. rank: 0 a day or a stop, 1 inside a stop, 2 in a list.
  // name: what it is called. kind: other words for it, such as "ramen". area: where it is. text: what is written about it.
  function findIndex() {
    const list = [], add = (p, i, id, name, text, time, rank, more = "") => { const q = id && place(id); list.push({ p, i, id, name, time, rank, group: rank < 2 ? "days" : catOf(id), in: { name: plain(`${name} ${q?.name || ""}`), kind: plain(`${q?.find || ""} ${q?.ja || ""} ${(q?.food || []).join(" ")} ${more}`), area: plain(q?.area), text: plain(`${text} ${q?.about || ""}`) } }); };
    dayPages.filter((p) => p.view?.stops).forEach((p) => {
      const v = p.view; list.push({ p, day: true, name: v.theme.replaceAll(" | ", ", "), time: "", rank: 0, group: "days", in: { name: plain(`${v.brief} ${v.theme} ${v.title} ${v.tab}`), kind: "", area: "", text: "" } });
      v.stops.forEach((s, i) => {
        const time = tools.minutes(s.time) === null ? "" : s.time;
        add(p, i, s.place, place(s.place).name && !s.out && !s.departs && !/^(dinner|lunch|coffee|check|back)/i.test(s.title) ? (s.title.includes(place(s.place).name) ? s.title : `${place(s.place).name}`) : s.title, `${s.where || ""} ${s.short || ""} ${s.find || ""} ${s.detail || ""} ${[s.note || ""].flat().join(" ")}`, time, 0, s.title);
        stepsOf(s).filter((x) => x.own).forEach((x) => add(p, i, x.id, place(x.id).name, x.note, x.from, 1));
        (s.extra || []).forEach(([id, , note]) => add(p, i, id, place(id).name, note, time, 1));
        lettered(s).forEach((t) => add(p, i, t.id, t.name, `${t.text} ${s.title}`, time, 1));
      });
    });
    listPages.forEach((p) => rawActs(p).forEach((it) => add(p, 0, it.place, place(it.place).name, `${(it.near || []).join(" ")} ${it.text || ""}`, "", 2, `${wordsOf(it.place)} ${shopsOf(it.place).map((b) => b.name).join(" ")}`)));
    return list;
  }
  const searchWords = (text) => { const words = plain(text).split(" ").filter(Boolean), use = words.filter((w) => !FILLER.has(w)); return use.length ? use : words; };
  // How well a word fits a text: 0 the start of a word, 1 inside one, 2 with a typing error, 9 not at all.
  const score = (hay, w) => {
    if (hay.includes(` ${w}`)) return 0;
    if (w.length > 2 && hay.replace(/ /g, "").includes(w)) return 1;
    const max = w.length > 7 ? 2 : w.length > 4 ? 1 : 0;
    return max && hay.split(" ").some((h) => h[0] === w[0] && typos(w, h, max) <= max) ? 2 : 9;
  };
  // Where a word is found, the best place first: 0 name, 1 kind, 2 area, 3 at the end of a word of the name or with a typing error, 4 only in the text, 9 nowhere. A number must be the whole word.
  const fits = (hay, w) => (/^\d+$/.test(w) ? ` ${hay} `.includes(` ${w} `) : ` ${hay}`.includes(` ${w}`) || (w.length > 3 && hay.split(" ").some((_, k, all) => all.slice(k, k + 3).join("").startsWith(w))));
  const level = (f, w) => {
    const at = ["name", "kind", "area"].findIndex((k) => fits(f.in[k], w)); if (at >= 0) return at;
    const max = w.length > 7 ? 2 : w.length > 4 ? 1 : 0;
    if (w.length > 3 && !/^\d/.test(w) && f.in.name.split(" ").some((h) => h.endsWith(w) || (max && h[0] === w[0] && typos(w, h, max) <= max))) return 3;
    return w.length > 3 && fits(f.in.text, w) ? 4 : 9;
  };
  // Only the best level is shown, so a place that fits the whole search is never lost between places that only mention a word of it. One word may also be a kind: "sushi".
  // Each group has its own best level, but one that has no name or kind to show stays out when another group does better.
  function search(text) {
    finds ||= findIndex();
    const q = searchWords(text), whole = plain(text); if (!q.length) return [];
    const hits = finds.map((f) => ({ f, n: Math.max(...q.map((w) => level(f, w))) })).filter((h) => h.n < 9), top = {}, seen = new Set(); let best = 9;
    hits.forEach(({ f, n }) => { top[f.group] = Math.min(top[f.group] ?? 9, n); best = Math.min(best, n); });
    const shown = ({ f, n }) => { const t = top[f.group]; return t > 1 ? n === best : n === t || (q.length === 1 && n === 1); };
    const order = ({ f, n }) => n * 10 + (f.in.name.startsWith(whole) ? 0 : 3) + (f.day ? 0 : f.rank === 1 ? 2 : 1);
    return hits.filter(shown).sort((a, b) => order(a) - order(b)).map((h) => h.f).filter((f) => { const k = `${f.rank < 2 ? f.p.key : "list"}|${f.id || f.name}`; return !seen.has(k) && seen.add(k); });
  }
  // The results stand under a heading each: the days, then the lists. A long group shows its first five.
  const GROUPS = [["days", "Days"], ...Object.entries(CATS).map(([k, c]) => [k, c[0]])], FEW = 5;
  let found = [], picked = 0, allOf = new Set();
  function drawFinds() {
    const text = $("findtext").value, hits = search(text), was = $("found").offsetHeight; found = []; picked = 0;
    const line = (f) => { const k = found.push(f) - 1; return `<li id="find${k}" role="option" aria-selected="${!k}" data-find="${k}" style="--accent:${f.p.city.color}"><b>${esc(f.name)}</b><span>${f.rank === 2 ? esc(f.p.city.name) : `${esc(dayName(f.p.view))}${f.time ? `<i>${glue(f.time)}</i>` : ""}`}</span></li>`; };
    $("found").innerHTML = GROUPS.map(([key, name]) => {
      const all = hits.filter((f) => f.group === key), some = allOf.has(key) ? all : all.slice(0, FEW), rest = all.length - some.length;
      return all.length ? `<li class="fhead" role="presentation">${name}</li>${some.map(line).join("")}${rest ? `<li class="fmore" role="presentation"><button type="button" data-findall="${key}">Show ${rest} More</button></li>` : ""}` : "";
    }).join("") || (plain(text) ? '<li class="none">No match. Try one word of the name.</li>' : "");
    $("findtext").setAttribute("aria-expanded", !!found.length); aim(0); $("found").scrollTop = 0; if (finding() && !growing.length) unfold(was);
  }
  function aim(k) {
    const was = picked; picked = Math.max(0, Math.min(found.length - 1, k));
    if (was !== picked && !still.matches) $(`find${picked}`)?.animate([{ transform: `translateY(${Math.sign(was - picked) * 12}px)` }, { transform: "none" }], { duration: 180, easing: "ease-out" });
    $("found").querySelectorAll("[data-find]").forEach((e, n) => { e.setAttribute("aria-selected", n === picked); if (n === picked) e.scrollIntoView({ block: "nearest" }); });
    if (found.length) $("findtext").setAttribute("aria-activedescendant", `find${picked}`); else $("findtext").removeAttribute("aria-activedescendant");
  }
  // Go to that day, open the stop and point at the place inside it.
  function openFind(f) {
    closeFind(); show("plan"); go(f.p.key); if (f.day) return; if (f.rank === 2) { select(items().findIndex((it) => holds(it, f.id)), true); return openCard({ id: f.id, list: true }); }
    select(f.i, true); if (opens(f.i)) openDetail(f.i); else if (hasCard(f.i)) openCard({ stop: f.i });
    if (f.rank === 1 && f.id) { mark(f.id); detail.querySelector(`[data-tile="${f.id}"]`)?.scrollIntoView({ block: "center" }); }
  }
  // The search opens inside the title row: the round button widens into the field, the title makes room, and the results unfold out of the bar. On a wide home page the field always stands in the empty corner of the calendar.
  const docked = () => $("finder").parentElement === $("panel");
  function seatFind() { const box = $("finder"), wide = app.classList.contains("wide"); if (wide === docked()) return; growing.forEach((a) => a.cancel()); growing = []; (wide ? $("panel") : $("days")).append(box); $("findtext").placeholder = "Search days, activities, food and shops"; box.hidden = !wide; box.classList.remove("open"); $("bar").classList.remove("finding"); $("findtext").value = ""; $("found").innerHTML = ""; }
  let growing = [], unfolding = null;
  // The field widens only into the open space beside the title. Where that is too narrow to type in, it takes the whole row.
  function seatRoom() {
    const days = $("days").getBoundingClientRect(), used = Math.max($("pick").getBoundingClientRect().right, $("after").getBoundingClientRect().right), room = $("find").getBoundingClientRect().right - used - 10, beside = room >= 240;
    $("bar").classList.toggle("beside", beside); $("finder").style.setProperty("--from", beside ? `${used + 10 - days.left}px` : "0px");
    $("findtext").placeholder = beside && room < 400 ? "Search" : "Search days, activities, food and shops";
  }
  // The results take the full width of the bar and at most the rest of the panel.
  function seatFound() {
    if (docked()) return; const bar = $("bar").getBoundingClientRect(), box = $("finder").getBoundingClientRect(), low = Math.min(innerHeight, $("panel").getBoundingClientRect().bottom);
    Object.entries({ left: bar.left - box.left, right: box.right - bar.right, top: bar.bottom - box.top, most: Math.max(180, low - bar.bottom) }).forEach(([k, v]) => $("finder").style.setProperty(`--found-${k}`, `${v}px`));
  }
  function unfold(from) {
    const list = $("found"), to = list.offsetHeight; unfolding?.cancel(); unfolding = null; if (still.matches || from === to) return;
    unfolding = list.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], { duration: 300, easing: "cubic-bezier(.2, .9, .3, 1)" });
  }
  function grow(open) {
    const box = $("finder"), list = $("found"), high = list.offsetHeight; growing.forEach((a) => a.cancel()); growing = []; unfolding?.cancel(); unfolding = null;
    if (docked()) { $("bar").classList.toggle("finding", open); box.classList.toggle("open", open); if (!open) { $("findtext").value = ""; drawFinds(); } return; }
    if (open) seatRoom(); const b = $("find").getBoundingClientRect(), f = box.getBoundingClientRect(), done = () => { $("bar").classList.toggle("finding", open); box.classList.toggle("open", open); box.hidden = !open; };
    if (still.matches) { done(); seatFound(); return; }
    if (open) done(); else $("bar").classList.remove("finding"); // On the way back the results fold up while the title returns.
    seatFound();
    const small = `inset(${b.top - f.top}px ${f.right - b.right}px ${f.bottom - b.bottom}px ${b.left - f.left}px round ${b.height / 2}px)`, icon = box.querySelector("svg"), i = icon.getBoundingClientRect(), way = { duration: open ? 420 : 300, easing: "cubic-bezier(.3, .9, .25, 1)", direction: open ? "normal" : "reverse", fill: "both" };
    const run = (el, frames, more) => growing.push(el.animate(frames, { ...way, ...more }));
    run(box, [{ clipPath: small }, { clipPath: "inset(0 0 0 0 round 23px)" }], { pseudoElement: "::before" });
    run(icon, [{ transform: `translateX(${b.left + b.width / 2 - i.left - i.width / 2}px)`, fill: "var(--ink)" }, { transform: "none", fill: "var(--soft)" }]);
    [$("findtext"), $("findclose")].forEach((el) => run(el, [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }]));
    if (list.children.length) run(list, [{ height: 0, overflow: "hidden", opacity: 0 }, { height: `${open ? list.offsetHeight : high}px`, overflow: "hidden", opacity: 1 }]);
    const mine = growing; mine[0].onfinish = () => { if (growing !== mine) return; if (!open) done(); mine.forEach((a) => a.cancel()); growing = []; };
  }
  const finding = () => $("bar").classList.contains("finding");
  new ResizeObserver(() => { if (finding() && !docked() && !growing.length) { seatRoom(); seatFound(); } }).observe($("days"));
  function closeFind() { if (!finding()) return; $("find").setAttribute("aria-expanded", false); $("findtext").blur(); grow(false); }
  function openFinder() { closePicker(); closeConvert(); if (!finding()) { $("finder").hidden = false; grow(true); } $("find").setAttribute("aria-expanded", true); $("findtext").focus(); $("findtext").select(); }
  $("findtext").addEventListener("focus", () => { if (docked() && !finding()) openFinder(); });
  $("find").addEventListener("click", () => (finding() ? closeFind() : openFinder()));
  $("findclose").addEventListener("click", () => { closeFind(); $("find").focus({ preventScroll: true }); });
  $("findtext").addEventListener("input", () => { allOf = new Set(); drawFinds(); });
  $("findtext").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); aim(picked + (e.key === "ArrowDown" ? 1 : -1)); }
    if (e.key === "Enter" && !e.isComposing && found[picked]) { e.preventDefault(); openFind(found[picked]); }
  });
  $("found").addEventListener("click", (e) => { const all = e.target.closest("[data-findall]"); if (all) { const top = $("found").scrollTop; e.stopPropagation(); allOf.add(all.dataset.findall); drawFinds(); $("found").scrollTop = top; $("findtext").focus(); return; } const li = e.target.closest("[data-find]"); if (li) openFind(found[+li.dataset.find]); });
  document.addEventListener("click", (e) => { if (!e.target.closest("#finder, #find")) closeFind(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && finding()) { closeFind(); $("find").focus(); }
    else if ((e.key === "/" && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) || (e.key === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openFinder(); }
  });

  // ---------- the day picker ----------
  // It opens right below the button that opens it, over the list and the map.
  const placePicker = () => {
    const r = $("pick").getBoundingClientRect(), box = $("picker"), low = r.bottom + 6; box.style.maxHeight = "none";
    const top = low < innerHeight * .3 ? low : Math.max(12, Math.min(low, innerHeight - 12 - box.offsetHeight)); // With the list below the map it moves up as far as it needs.
    box.style.top = `${Math.round(top)}px`; box.style.maxHeight = `${Math.round(innerHeight - top - 12)}px`;
  };
  addEventListener("resize", () => $("picker").hidden || placePicker());
  function closePicker() { $("picker").hidden = true; $("pick").setAttribute("aria-expanded", false); }
  $("pick").addEventListener("click", () => {
    const open = $("picker").hidden;
    $("picker").innerHTML = planSwitch() + calendar();
    closeFind(); closeConvert(); $("picker").hidden = !open; $("pick").setAttribute("aria-expanded", open); placePicker();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#picker, #pick")) closePicker(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("picker").hidden) { closePicker(); $("pick").focus(); } });
  $("before").addEventListener("click", () => turn(() => arrowed(() => go(nearestDay(-1)))));
  $("after").addEventListener("click", () => (view ? turn(() => arrowed(() => go(nearestDay(1)))) : smooth(nearestDay(1))));
  function nearestDay(step) { // From an idea list, go to the closest day before or after it.
    let i = pages.indexOf(page) + step;
    while (pages[i] && !dayPages.includes(pages[i])) i += step;
    return (pages[i] || page).key;
  }

  // One way through the trip for every arrow: the stop, its steps in order, the next stop, the next day.
  function advance(d) {
    // Focus from the keyboard goes along with the marked row, so its ring never stays behind.
    if (document.activeElement?.matches(".plan .row")) setTimeout(() => $("content").querySelector(".plan .cur .row")?.focus({ preventScroll: true }));
    const way = wayOn; if (d < 0 && way > -1 && way !== null) return byArrow(() => jump(way));
    if (!isDay()) return byArrow(() => { if (d > 0 && (!view || selected === items().length - 1)) go(nearestDay(1)); else jump(selected === null ? 0 : selected + d); });
    const t = selected === null ? [] : trailOf(items()[selected]), n = stepAt === null ? -1 : t.findIndex((x) => x.k === stepAt);
    const shut = panelOf(selected) && inside !== selected; // The row is chosen, its panel is still closed.
    if (d > 0) {
      if (shut) return openDetail(selected);
      if (t[n + 1]) return pickStep(selected, t[n + 1].k, false, true);
      return byArrow(() => { if (selected === null) return jump(0); if (selected < items().length - 1) return jump(selected + 1); go(nearestDay(1)); jump(0); });
    }
    if (n > 0) return pickStep(selected, t[n - 1].k, true, true);
    if (n === 0) return byArrow(() => jump(selected));
    if (panelOf(selected) && !shut) return closeDetail();
    byArrow(() => { if (selected) return jumpEnd(selected - 1); go(nearestDay(-1)); jumpEnd(items().length - 1); });
  }
  // Going back into a stop starts at its last step, so the back arrow always undoes the next one.
  function jumpEnd(i) { jump(i); const last = trailOf(items()[i]).at(-1); if (last) placeStep(i, last.k, true, true); else if (panelOf(i)) openDetail(i); }
  // The double arrows go from stop to stop and stay on the table of the day.
  function hop(d) {
    if (!isDay()) return advance(d);
    byArrow(() => { const to = selected === null ? (d > 0 ? 0 : -1) : wayOn !== null && wayOn >= 0 && d < 0 ? wayOn : selected + d; if (items()[to]) return jump(to); go(nearestDay(d)); jump(d > 0 ? 0 : items().length - 1); });
  }
  $("hprev").addEventListener("click", () => hop(-1)); $("hnext").addEventListener("click", () => hop(1));
  ["sprev", "prev"].forEach((id) => $(id).addEventListener("click", () => advance(-1)));
  ["snext", "next"].forEach((id) => $(id).addEventListener("click", () => advance(1)));
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-go-page]"); if (b) smooth(b.dataset.goPage); });
  // The other plan is another set of data files, and the other day trip changes the data before anything is drawn, so the page loads again. The # keeps the day: a day has the same date in both plans.
  const choose = (key, now) => document.addEventListener("click", (e) => {
    const b = e.target.closest(`button[data-${key}]`), pick = b?.dataset[key]; if (!b || pick === now) return;
    store.set(`trip-${key}`, pick);
    const to = new URL(location.href), kept = store.get(`trip-${key}`) === pick; to.searchParams.delete(key); if (!kept) to.searchParams.set(key, pick);
    history.replaceState(null, "", to); location.reload();
  });
  choose("plan", plan); choose("day", window.TRIP_DAY);
  const clicked = (e) => {
    const m = e.target.closest("[data-onmap]"), w = e.target.closest("[data-way]");
    if (e.target.closest("[data-set]")) return; // A photo only opens large.
        if (w) { if (phone.matches) show("map"); return rideAlong(+w.dataset.way); }
    if (m) { const i = +m.dataset.onmap; show("map"); if (isDay()) { reading(i); pinned = i; moveRail(i); return travel(i); } if (selected !== i) select(i, true); else drawMap(); return; }
    if (e.target.closest("a")) return;
    const line = e.target.closest("button") ? null : e.target.closest(".dstep, .dplace"), t = e.target.closest("[data-todo]") || line?.querySelector("[data-todo]");
    const more = e.target.closest("button[data-info]"); if (more) return openCard({ stop: +more.dataset.info });
    if (t) { const i = +t.dataset.stop, k = t.dataset.step, id = t.dataset.todo; if (!phone.matches) seeOnMap(id, i, k); return openCard(k === undefined ? ofStop(id, i) : { id, i, k: +k }); }
    // Anywhere on a line counts, not only its text. The buttons keep their own action.
    const b = e.target.closest(".row") || (!e.target.closest("button, .how") && e.target.closest(".head, .leg")?.querySelector(".row"));
    // A drag or long press that selects title text must not also open or close the stop.
    if (b && !(getSelection().toString().trim() && b.contains(getSelection().anchorNode))) { press(b); if (e.detail && document.activeElement?.matches(".row")) document.activeElement.blur(); } // A mouse leaves no focus ring.
  };
  $("content").addEventListener("click", clicked); detail.addEventListener("click", clicked);
  // Choose a stop without moving the map, for a place or a step inside it.
  // stay: on a phone, keep the plan in front.
  function hold(i, stay) {
    markWay(null);
    if (i !== undefined && selected !== i) { reading(i); pinned = i; moveRail(i); }
    if (phone.matches && !stay) show("map", true);
    map.closePopup(); mark(null); map.invalidateSize(false); stopCam(); onWay = null; at = "part"; return camRaw();
  }
  // A step of a set path is walked to on the map, any other place is shown at once.
  function seeOnMap(id, i, k) { if (k !== undefined && trailOf(items()[i]).some((x) => x.k === +k)) pickStep(i, +k, false, !phone.matches); else showPlace(id, i); }
  // Show a place on the map: straight there from where the map is now, with the way to it. i: its stop.
  function showPlace(id, i) {
    const from = hold(i), s = items()[selected], b = shopNear(id, s), spot = b?.at || spotAt(id), way = s && !b && pathTo(s, id);
    setCam(way ? fit(way, 17) : { c: point(spot), z: 16.5 }); respread();
    mark(id, false, spot); zoomButtons(); drawState();
    if (quiet()) return respread();
    const to = camRaw(); setRaw(from); fly(from, to);
  }
  function leaveStep() { stepAt = null; mark(null); }
  // Where the traveler comes from on the way to step n: the step before, or the start of the stop. drawn: a path inside the stop that the map shows.
  function wayToStep(s, n) {
    const t = trailOf(s), drawn = !loose(s) && stepWay(s, n), from = n ? t[n - 1].id : inOf(s); if (drawn) return { pts: drawn, drawn: true };
    return from === t[n].id || meters(from, t[n].id) < 15 ? null : { pts: pathOf(from, t[n].id) || [spotAt(from), spotAt(t[n].id)] };
  }
  // Everything of a step at its end: marks, panel and map. back: from the step after it.
  function placeStep(i, k, back, stay) {
    const from = hold(i, stay), s = items()[i], t = trailOf(s), n = t.findIndex((x) => x.k === k), way = back && !t[n + 1] ? null : wayToStep(s, back ? n + 1 : n);
    stepAt = k; setCam(way?.drawn ? fit(way.pts, 17) : { c: point(spotAt(t[n].id)), z: 16.5 });
    if (way?.drawn) trace(way.pts, KEY, "walk", pickLine, 7);
    document.querySelectorAll("#map [data-places]").forEach((e) => e.firstChild.classList.toggle("here", e.firstChild.dataset.of === String(i) && e.dataset.places.split(" ").includes(t[n].id)));
    if (inside !== i) openDetail(i); else markStep(true);
    drawState(); zoomButtons(); respread(); return { from, to: camRaw(), way };
  }
  // A step chosen by hand or with an arrow: the traveler walks to it and the map goes along.
  function pickStep(i, k, back, stay) {
    const { from, to, way } = placeStep(i, k, back, stay); if (quiet() || !mapSeen()) return;
    setRaw(from); if (way) rideTo(to, { mode: "walk", segs: [{ kind: "walk", color: KEY, pts: way.pts }] }, back); else fly(from, to);
  }
  // The one marked row of the day: the direction, else the stop, else the first stop, as on the timeline.
  function markRow() {
    if (!isDay()) return; const row = $("content").querySelector(`.plan > [data-i="${wayOn ?? selected ?? 0}"] > ${wayOn === null ? ".box2" : ".leg"}`);
    $("content").querySelectorAll(".plan .cur").forEach((e) => { if (e !== row) { e.classList.remove("cur"); e.removeAttribute("aria-current"); } });
    if (row) { row.classList.add("cur"); row.setAttribute("aria-current", "true"); }
  }
  // A way is between two stops. The one from the hotel comes before the first.
  function markWay(i) { if (wayOn === i) return; wayOn = i; drawState(); paintPins(); }
  function rideAlong(i) { reading(i < 0 ? null : i); markWay(i); pinned = Math.max(0, i + .5) * (i >= 0); moveRail(pinned); playLeg(i); }
  // A click on a line opens or closes it. Opening a stop also takes the map there.
  function press(b) {
    const id = b.getAttribute("aria-controls"), on = b.getAttribute("aria-expanded") !== "true", i = +b.closest("[data-i]").dataset.i;
    if (!isDay()) return select(i);
    if (b.classList.contains("way")) { // A way with details opens them. Every way plays on the map; on a phone only one without details goes there.
      if (id) setOpen(id, on);
      if (phone.matches) { if (id) { reading(i < 0 ? null : i); pinned = Math.max(0, i); moveRail(pinned); return markWay(i); } show("map"); }
      return rideAlong(i);
    }
    if (b.dataset.info !== undefined) { if (i !== selected) select(i, true); return openCard({ stop: i }); }
    if (b.dataset.opens === undefined) return select(i);
    reading(i); pinned = i; moveRail(i); travel(i); drawState(); openDetail(i, true);
  }
  // The row is a div so its text can be selected; Enter and Space still work like a button.
  $("content").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("row")) { e.preventDefault(); press(e.target); }
  });

  // ---------- to book ----------
  // One list for the whole trip, reached from the trip page: what can be booked now, then month by month, then what is done.
  let booker = null;
  const eastern = (t) => tools.instant(t.includes("T") ? t : `${t}T00:00`, "America/New_York");
  // "now" once booking has opened, "shut" after the last day of a lottery.
  const bookState = (b, done) => (done[b.id] ? "done" : b.closes && Date.now() > eastern(`${b.closes}T23:59`) ? "shut" : b.opens && Date.now() < eastern(b.opens) ? "wait" : "now");
  function bookDate(b, state) {
    if (state === "now") return `<b class="open">Now</b>${b.closes ? `<small>until ${esc(shortDay(b.closes))}</small>` : ""}`;
    if (!b.opens) return "";
    if (b.about) return `<b class="open">${esc(b.about)}</b><small>${esc(shortDay(b.opens).split(" ")[0])}</small>`;
    const [d, t] = b.opens.split("T"), day = new Date(`${d}T12:00Z`), part = (o) => day.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });
    return `<small>${part({ weekday: "short" })}</small><b>${day.getUTCDate()}</b><small>${t ? nbsp(tools.clock(+t.slice(0, 2) * 60 + +t.slice(3))) : part({ month: "short" })}</small>`;
  }
  const shortDay = (d) => new Date(`${d.slice(0, 10)}T12:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  function bookRow(b, state) {
    const f = (window.BUDGET_PHOTOS?.[b.photo] || photos[b.photo])?.[0], p = pages.find((q) => q.key === b.at?.[0].split("/")[0]), name = b.name || b.what, on = b.on || b.when;
    const picture = f ? pic(f) : b.photo ? face(b.photo) : KINDS.svg(b.icon || "confirmation_number"), until = state === "wait" && b.closes ? `Open until ${shortDay(b.closes)}. ` : "";
    return `<div class="bookrow ${state}" data-row="${b.id}"><div class="opens">${bookDate(b, state)}</div><div class="shot">${picture}</div>
      <div class="what"><b>${esc(name)}${optional(b)}</b>${on ? (p ? `<button type="button" class="on" data-book-day="${b.at[0]}" title="Show the day">${KINDS.svg("event_available")}${nbsp(on)}</button>` : `<span class="on">${nbsp(on)}</span>`) : ""}${b.cost ? `<span class="cost">${nbsp(b.cost)}</span>` : ""}${b.vital ? `<span class="vital">${KINDS.svg("landscape")}${esc(b.vital)}</span>` : ""}${b.note ? `<span class="hint">${until}${nbsp(b.note)}</span>` : ""}</div>
      <div class="do"><label class="tick"><input type="checkbox" data-tick="${b.id}" aria-label="${esc(name)}, done" ${state === "done" ? "checked" : ""}></label>${b.site && state !== "shut" ? `<a class="get" href="${esc(b.site)}" target="_blank" rel="noopener" aria-label="${state === "now" ? "Book" : "Site of"} ${esc(name)}">${state === "now" ? "Book" : "Site"}</a>` : ""}</div></div>`;
  }
  function drawBook() {
    const done = ticks.all(), groups = new Map([["Book Now", []]]);
    trip.book.forEach((b) => {
      const state = bookState(b, done), title = state === "done" ? "Done" : state === "now" ? "Book Now" : new Date(`${b.opens.slice(0, 10)}T12:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
      groups.set(title, [...(groups.get(title) || []), bookRow(b, state)]);
    });
    const last = groups.get("Done"); groups.delete("Done"); if (last) groups.set("Done", last);
    $("booklist").innerHTML = `${[...groups].filter(([, rows]) => rows.length).map(([title, rows]) => `<section><h3>${title}</h3><div class="group">${rows.join("")}</div></section>`).join("")}<p class="small">Opening times are Eastern. Ticks are saved only in this browser.</p>`;
    bookCount();
  }
  // How far we are, without the optional ones.
  function bookCount() {
    const d = ticks.all(), must = trip.book.filter((b) => !b.optional), n = must.filter((b) => d[b.id]).length;
    $("bookcount").innerHTML = `<span>${n} of ${must.length} done</span><i><i style="width:${(n / must.length) * 100}%"></i></i>`;
  }
  function openBook(b, id) {
    booker = b; closePicker(); closeConvert(); closeFind(); drawBook(); $("book").showModal(); $("booklist").focus({ preventScroll: true }); $("booklist").scrollTop = 0;
    const row = id && $("booklist").querySelector(`[data-row="${id}"]`); if (row) { row.classList.add("pick"); row.scrollIntoView({ block: "center" }); }
  }
  // Every ticket mark follows the ticks, so nothing has to be drawn again.
  function countLeft() {
    const d = ticks.all(), left = trip.book.filter((b) => !b.optional && !d[b.id]).length;
    document.querySelectorAll("[data-left]").forEach((e) => { e.textContent = left; e.hidden = !left; });
    $("content").querySelectorAll(".ticket").forEach((e) => { const ok = e.dataset.of.split(" ").every((id) => d[id]); e.classList.toggle("done", ok); e.title = e.querySelector(".sr").textContent = ok ? "Booked" : "Needs a booking"; });
  }
  $("bookclose").addEventListener("click", () => $("book").close());
  $("book").addEventListener("close", () => { if (booker?.isConnected) booker.focus({ preventScroll: true }); booker = null; });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-book]"), d = e.target.closest("[data-book-day]");
    if (b) openBook(b, b.dataset.book);
    if (d) { const [key, id, n] = d.dataset.bookDay.split("/"), p = pages.find((q) => q.key === key); booker = null; $("book").close(); openFind({ p, i: visit(p.view.stops, id, n), id, rank: 0 }); }
  });
  document.addEventListener("change", (e) => { if (e.target.dataset?.tick) { ticks.set(e.target.dataset.tick, e.target.checked); countLeft(); if ($("book").open) { e.target.closest(".bookrow")?.classList.toggle("done", e.target.checked); bookCount(); } } });

  // ---------- phone: switch between the plan and the map ----------
  // stay: keep the map where it is, for a move that starts from there.
  function show(which, stay) {
    app.dataset.show = which;
    document.querySelectorAll("#dock button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.show === which));
    $("panel").inert = detail.inert = veil.inert = phone.matches && which !== "plan";
    $("mapwrap").inert = phone.matches && which !== "map";
    if (phone.matches && which === "plan" && selected !== null) { const row = $("content").querySelector(`[data-i="${selected}"] .head, .act[data-i="${selected}"]`); if (row) isDay() ? seeRow(row, true) : row.scrollIntoView({ block: "nearest" }); }
    if (which === "map" && phone.matches && legs.length && !stay) camNow();
  }
  // On a phone, and with the map on top, the day bar comes first: the title, then the map and the plan.
  function arrange() {
    (stacked.matches ? app : $("panel")).prepend($("bar"));
    show(app.dataset.show || "plan");
  }
  // Folding, unfolding or turning the phone: lay out first, then place the map once, without an animation.
  const relayout = () => { drawCard(); arrange(); loadShare(); drawMap(); };
  phone.addEventListener("change", () => { relayout(); if (view && !isDay()) drawPanel(); else if (selected !== null) setTimeout(() => { if (inside !== null) drawDetail(); const row = stopEls()[selected]?.querySelector(".head"); if (row) seeRow(row, true); }, 160); });
  document.addEventListener("click", (e) => { const b = e.target.closest("button[data-show]"); if (b) show(b.dataset.show); });
  $("cprev").addEventListener("click", () => $("prev").click());
  $("cnext").addEventListener("click", () => $("next").click());
  // iOS drops the click of a quick second tap, so an arrow acts when the finger lifts.
  ["cprev", "cnext", "prev", "next", "before", "after", "sprev", "snext", "hprev", "hnext"].forEach((id) => {
    let at = null;
    $(id).addEventListener("touchstart", (e) => { const t = e.touches[0]; at = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
    $(id).addEventListener("touchend", (e) => {
      const t = e.changedTouches[0]; if (!at || !e.cancelable || Math.hypot(t.clientX - at[0], t.clientY - at[1]) > 10) return;
      e.preventDefault(); $(id).click();
    });
  });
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

  stacked.addEventListener("change", relayout);
  addEventListener("resize", () => (app.classList.contains("wide") && peeked ? showDay(dayPages.find((p) => p.key === peeked)) : map.invalidateSize(false)));
  // Left and right arrow keys step through the stops.
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest("#split, #jump, #convertbox, input, select, .strip") || $("viewer").open || spotcard.open || $("filters").open || $("book").open) return;
    const b = (e.shiftKey && isDay() ? { ArrowLeft: $("hprev"), ArrowRight: $("hnext") } : { ArrowLeft: $("prev"), ArrowRight: $("next") })[e.key];
    if (b) e.preventDefault();
    if (b && !b.disabled && !tooSoon(e)) b.click();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-set]");
    if (b) openPhotos(sets[b.dataset.set].list, +b.dataset.n, sets[b.dataset.set].name, b);
  });
  arrange();
  // During the trip the page opens on the day itself.
  const today = new Date(), todays = dayPages.find((p) => p.view && dateOf(p.view).join() === [today.getFullYear(), today.getMonth() + 1, today.getDate()].join());
  go(location.hash.slice(1) || todays?.key || "trip", false);
})();
