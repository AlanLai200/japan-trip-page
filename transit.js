// Train and subway lines on the vector map, one saved file per city in transit/. The shapes come from OpenStreetMap (ODbL), simplified.
// A file holds lines: [name, color, [[lat, lng, step, step, ...], ...]] in 1/100000 degrees, and stations: [lat, lng, name, [line numbers]].
window.TRIP_TRANSIT = (map, gl, version) => {
  const CITY = { tokyo: "tokyo", tokyo2: "tokyo", kyoto: "kyoto", osaka: "osaka" };
  const data = {}; // City to a promise of its file.
  let on = true, ready = false, wanted = [];
  const unpack = (f) => { let a = 0, b = 0; const out = []; for (let i = 0; i < f.length; i += 2) { a += f[i]; b += f[i + 1]; out.push([b / 1e5, a / 1e5]); } return out; };
  const features = (list) => ({ type: "FeatureCollection", features: list });
  const ids = (c) => [`tr-${c}-case`, `tr-${c}-line`, `tr-${c}-dot`, `tr-${c}-name`];

  async function add(city) {
    const file = await (data[city] ??= fetch(`transit/${city}.json?v=${version}`).then((r) => { if (!r.ok) throw new Error(`transit/${city}.json: ${r.status}`); return r.json(); }));
    if (gl.getSource(`tr-${city}`)) return;
    gl.addSource(`tr-${city}`, { type: "geojson", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', data: features(file.lines.map(([name, color, paths]) => ({ type: "Feature", properties: { name, color }, geometry: { type: "MultiLineString", coordinates: paths.map(unpack) } }))) });
    gl.addSource(`tr-${city}-st`, { type: "geojson", data: features(file.stations.map(([lat, lng, name, of]) => ({ type: "Feature", properties: { name, lines: JSON.stringify(of.map((n) => file.lines[n].slice(0, 2))), many: of.length > 1 ? 1 : 0 }, geometry: { type: "Point", coordinates: [lng, lat] } }))) });
    // Above every road and bridge, below the labels.
    const layers = gl.getStyle().layers.filter((l) => !l.id.startsWith("tr-")), under = layers[layers.findLastIndex((l) => l.type === "line") + 1]?.id, [casing, line, dot, name] = ids(city), round = { "line-cap": "round", "line-join": "round" };
    const width = (more) => ["interpolate", ["linear"], ["zoom"], 9, 1.2 + more, 12, 2.4 + more, 15, 4.5 + more];
    gl.addLayer({ id: casing, type: "line", source: `tr-${city}`, layout: round, paint: { "line-color": "#fff", "line-width": width(2), "line-opacity": .8 } }, under);
    gl.addLayer({ id: line, type: "line", source: `tr-${city}`, layout: round, paint: { "line-color": ["get", "color"], "line-width": width(0), "line-opacity": .85 } }, under);
    // Station marks come in when there is room for them, stations with more than one line first.
    gl.addLayer({ id: dot, type: "circle", source: `tr-${city}-st`, minzoom: 10.5, filter: ["any", [">=", ["zoom"], 11.5], ["==", ["get", "many"], 1]], paint: { "circle-color": "#fff", "circle-stroke-color": "#3a3a3c", "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 1.8, 13, 3.4, 16, 6], "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 11, 1, 14, 2] } }, under);
    gl.addLayer({ id: name, type: "symbol", source: `tr-${city}-st`, minzoom: 12.8, layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Regular"], "text-size": 11.5, "text-offset": [0, .75], "text-anchor": "top", "text-optional": true, "symbol-sort-key": ["-", 1, ["get", "many"]] }, paint: { "text-color": "#33333a", "text-halo-color": "#fff", "text-halo-width": 1.6 } });
  }
  function paint() {
    if (!ready) return;
    Object.values(CITY).forEach((c) => ids(c).forEach((id) => gl.getLayer(id) && gl.setLayoutProperty(id, "visibility", on && wanted.includes(c) ? "visible" : "none")));
    // The base map's own station icons would double ours.
    if (gl.getLayer("poi_transit")) gl.setLayoutProperty("poi_transit", "visibility", on && wanted.length ? "none" : "visible");
  }
  async function load() {
    if (!ready || !on) return paint();
    await Promise.all(wanted.map((c) => add(c).catch((e) => { delete data[c]; console.warn("Train lines unavailable", e); })));
    paint(); window.TRIP_TINT?.();
  }
  // A tap on a station names it and its lines.
  map.on("click", (e) => {
    if (!ready || !on) return;
    const layers = wanted.map((c) => `tr-${c}-dot`).filter((id) => gl.getLayer(id)), p = gl.project([e.latlng.lng, e.latlng.lat]);
    const hit = layers.length && gl.queryRenderedFeatures([[p.x - 9, p.y - 9], [p.x + 9, p.y + 9]], { layers })[0];
    if (!hit) return;
    const box = document.createElement("div"), title = document.createElement("b");
    title.textContent = `${hit.properties.name} Station`; box.className = "station"; box.append(title);
    JSON.parse(hit.properties.lines).forEach(([name, color]) => { const row = document.createElement("span"); row.textContent = name; row.style.setProperty("--line", color); box.append(row); });
    L.popup({ offset: [0, -2], minWidth: 120, maxWidth: 220 }).setLatLng([hit.geometry.coordinates[1], hit.geometry.coordinates[0]]).setContent(box).openOn(map);
  });
  return {
    start: () => { ready = true; load(); },
    cities: (list) => { wanted = [...new Set(list.map((c) => CITY[c]).filter(Boolean))]; load(); },
    show: (v) => { on = v; load(); }
  };
};
