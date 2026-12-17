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
  let english = null;
  try {
    english = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty", attribution: `<a href="https://openfreemap.org">OpenFreeMap</a> ${credit}` });
    // The vector map needs a few seconds. Show the plain image map until it is fully drawn;
    // if it never loads, the image map simply stays.
    const starter = L.tileLayer(detailed._url, { maxZoom: 19, attribution: credit }).addTo(map);
    english.addTo(map);
    english.getContainer().style.opacity = 0;
    english.getMaplibreMap().once("idle", () => { english.getContainer().style.opacity = 1; map.removeLayer(starter); });
    map.on("baselayerchange", () => map.removeLayer(starter));
    L.control.layers({ "English labels": english, "Local labels": detailed }, null, { position: "topright" }).addTo(map);
  } catch (e) { // No WebGL: the plain image map still works.
    console.warn("Vector map unavailable", e);
    if (english) map.removeLayer(english);
    detailed.addTo(map);
  }
  const lines = L.layerGroup().addTo(map), nearPins = L.layerGroup().addTo(map), pins = L.layerGroup().addTo(map);

  const place = (id) => city.places[id];
  const photo = (id) => photos[place(id).photo || id];
  const isDay = () => !!view.stops;
  const items = () => (isDay() ? view.stops : view.groups.flatMap((g) => g.items));
  const spot = (id) => `https://www.google.com/maps/search/?api=1&query=${place(id).at.join(",")}`;
  const route = (a, leg, b) => "https://www.google.com/maps/dir/?api=1&" + new URLSearchParams({
    origin: place(a).at.join(","), destination: leg.to ? leg.to.query : place(b).at.join(","),
    travelmode: { walk: "walking", train: "transit", taxi: "driving" }[leg.mode] });

  function popup(id, extra) {
    const p = place(id);
    return `<b>${esc(p.name)}</b><br>${esc(p.about)}${extra ? `<br>${esc(extra)}` : ""}<br><a href="${esc(spot(id))}" target="_blank" rel="noopener">Open in Google Maps</a>`;
  }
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
        .on("click", () => select(idx[(idx.indexOf(selected) + 1) % idx.length], true)).addTo(pins);
    });
    if (isDay()) list.slice(1).forEach((s, i) => {
      const mode = list[i].next?.mode, active = selected === i;
      L.polyline([place(list[i].place).at, place(s.place).at], { color: active ? "#c93d22" : "#1f6b4c", weight: active ? 5 : 3, opacity: active ? 1 : .7, dashArray: { walk: "1 8", taxi: "10 8" }[mode], interactive: false }).addTo(lines);
    });
    const sel = list[selected];
    let pts = [...here.keys()].map((id) => place(id).at);
    if (sel) {
      pts = [place(sel.place).at];
      (sel.nearby || []).forEach(([id, min, note]) => {
        pts.push(place(id).at);
        if (!here.has(id)) nearMarker(id, min, note);
      });
    }
    if (move) {
      map.invalidateSize(false);
      const box = L.latLngBounds(pts), small = map.getSize().y < 400;
      map.fitBounds(box, { padding: small ? [34, 34] : [70, 70], maxZoom: 16, animate: false });
    }
  }
  function nearMarker(id, min, note) {
    return pin(place(id).at, "", "small", place(id).name, 500).bindPopup(popup(id, walkText(min, note))).addTo(nearPins);
  }
  const walkText = (min, note) => note ? `Walk: ${note}` : `About ${min} min walk`;

  // ---------- agenda ----------
  const img = (id, cls) => photo(id) ? `<img src="${esc(photo(id).src)}" alt="" loading="lazy" ${cls || ""}>` : "<span></span>";
  function figure(id) {
    const f = photo(id);
    if (!f) return "";
    const lic = f.licenseUrl ? `<a href="${esc(f.licenseUrl)}" target="_blank" rel="noopener">${esc(f.license)}</a>` : esc(f.license);
    return `<figure><img src="${esc(f.src)}" alt="${esc(place(id).name)}"><figcaption>${f.note ? esc(f.note) + ". " : ""}<a href="${esc(f.page)}" target="_blank" rel="noopener">Photo</a> by ${esc(f.by)}, ${lic}</figcaption></figure>`;
  }
  function stopHtml(s, i, all) {
    const on = i === selected, n = s.next;
    const more = !on ? "" : `<div class="more">${figure(s.place)}
      ${s.undecided ? `<p class="warn">${esc(s.undecided)}</p>` : ""}${s.detail ? `<p>${esc(s.detail)}</p>` : ""}
      <p>${esc(place(s.place).about)} <a href="${esc(spot(s.place))}" target="_blank" rel="noopener">Open in Google Maps</a></p>
      ${s.nearby?.length ? `<h3>Instead, or if you finish early</h3><div class="near">${s.nearby.map(([id, min, note]) =>
        `<button type="button" data-near="${id}" data-min="${min}" data-note="${esc(note)}">${img(id)}<span class="n">${esc(place(id).name)}</span><span>${esc(place(id).about)}</span><span class="m">${esc(walkText(min, note))}</span></button>`).join("")}</div>` : ""}</div>`;
    const leg = !n ? "" : `<div class="leg ${n.mode}"><b>${MODES[n.mode]}, ${esc(n.min)}</b> (estimate)${n.leave ? `. Leave ${esc(n.leave)}` : ""}${n.to ? `. To ${esc(n.to.name)}` : ""}<br>${esc(n.how)}.<br>${esc(n.walk)}.<br>
      <a href="${esc(route(s.place, n, all[i + 1]?.place))}" target="_blank" rel="noopener">Open in Google Maps</a></div>`;
    return `<section class="stop ${on ? "on" : ""}" data-i="${i}"><button class="row" type="button" aria-expanded="${on}">
      <span class="num ${s.undecided ? "open" : ""}">${i + 1}</span><span><span class="time">${esc(s.time)}</span><span class="name">${esc(s.title)}</span>${s.undecided ? '<span class="tag">Undecided</span>' : ""}</span>${img(s.place)}</button>${more}</section>${leg}`;
  }
  const plain = (a) => a ? `<ul class="plain">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";

  function drawPanel() {
    let k = 0;
    $("content").innerHTML = `<div class="head"><h2>${esc(view.title)}</h2><p>${esc(view.theme)}</p></div>` + (isDay()
      ? plain(view.before) + view.stops.map(stopHtml).join("") + plain(view.after)
      : view.groups.map((g) => `<h3>${esc(g.title)}</h3>` + g.items.map((it) => {
          const i = k++, p = place(it.place);
          return `<div class="card ${i === selected ? "on" : ""}" data-i="${i}">${figure(it.place)}<button type="button" class="pick"><span class="name">${i + 1}. ${esc(it.title || p.name)}</span></button>
            <p>${esc(p.about)}${it.text ? " " + esc(it.text) : ""}</p><p>${it.min ? `About ${it.min} min walk from Shijo (estimate). ` : ""}<a href="${esc(spot(it.place))}" target="_blank" rel="noopener">Open in Google Maps</a></p></div>`;
        }).join("")).join("") + (view.foot ? `<p class="plain">${esc(view.foot)}</p>` : ""));
    $("tabs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === view.id));
  }

  function select(i, fromMap) {
    selected = i === selected && !fromMap ? null : i;
    drawPanel(); drawMap();
    const el = $("content").querySelector(`[data-i="${i}"]`);
    if (!fromMap) el?.querySelector("button")?.focus({ preventScroll: true });
    if (selected !== null) el?.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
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
    const used = [...new Set(Object.entries(c.places).map(([id, p]) => p.photo || id))].filter((id) => photos[id]);
    $("foot").innerHTML = `<p>Travel and walking times are estimates. Lines on the map join the stops and are not the real route. Check opening hours before you go.</p>
      <details><summary>Photo credits</summary><ul>${used.map((id) => `<li><a href="${esc(photos[id].page)}" target="_blank" rel="noopener">${esc(c.places[id]?.name || photos[id].note || id)}</a>: ${esc(photos[id].by)}, ${esc(photos[id].license)}</li>`).join("")}</ul></details>`;
    show(c.days[0].id);
  }

  $("cities").addEventListener("click", (e) => { const b = e.target.closest("[data-city]"); if (b) openCity(cities.find((c) => c.id === b.dataset.city)); });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) show(b.dataset.id); });
  $("content").addEventListener("click", (e) => {
    const near = e.target.closest("[data-near]");
    if (near) {
      const { near: id, min, note } = near.dataset;
      L.popup({ offset: [0, -6] }).setLatLng(place(id).at).setContent(popup(id, walkText(min, note))).openOn(map);
      return;
    }
    const b = e.target.closest(".row, .pick");
    if (b) select(+b.closest("[data-i]").dataset.i);
  });
  $("grow").addEventListener("click", () => {
    const big = $("mapwrap").classList.toggle("big");
    $("grow").textContent = big ? "Smaller map" : "Bigger map";
    $("grow").setAttribute("aria-expanded", big);
    drawMap();
  });
  addEventListener("resize", () => map.invalidateSize(false));
  openCity(cities[0]);
})();
