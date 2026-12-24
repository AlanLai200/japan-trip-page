// Train and subway lines on the vector map, one saved file per city in transit/. The shapes come from OpenStreetMap (ODbL), simplified.
// Stations are not drawn here: app.js marks the ones where we get on, change or get off.
// A file holds lines: [name, color, [[lat, lng, step, step, ...], ...]] in 1/100000 degrees, and stations: [lat, lng, name, [line numbers]].
window.TRIP_TRANSIT = (map, gl, version) => {
  const CITY = { tokyo: "tokyo", tokyo2: "tokyo", kyoto: "kyoto", osaka: "osaka" };
  const data = {}; // City to a promise of its file.
  let on = true, ready = false, wanted = [];
  const unpack = (f) => { let a = 0, b = 0; const out = []; for (let i = 0; i < f.length; i += 2) { a += f[i]; b += f[i + 1]; out.push([b / 1e5, a / 1e5]); } return out; };
  const features = (list) => ({ type: "FeatureCollection", features: list });
  const ids = (c) => [`tr-${c}-case`, `tr-${c}-line`];

  async function add(city) {
    const file = await (data[city] ??= fetch(`transit/${city}.json?v=${version}`).then((r) => { if (!r.ok) throw new Error(`transit/${city}.json: ${r.status}`); return r.json(); }));
    if (gl.getSource(`tr-${city}`)) return;
    gl.addSource(`tr-${city}`, { type: "geojson", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', data: features(file.lines.map(([name, color, paths]) => ({ type: "Feature", properties: { name, color }, geometry: { type: "MultiLineString", coordinates: paths.map(unpack) } }))) });
    // Above every road and bridge, below the labels.
    const layers = gl.getStyle().layers.filter((l) => !l.id.startsWith("tr-")), under = layers[layers.findLastIndex((l) => l.type === "line") + 1]?.id, [casing, line] = ids(city), round = { "line-cap": "round", "line-join": "round" };
    const width = (more) => ["interpolate", ["linear"], ["zoom"], 9, 1.2 + more, 12, 2.4 + more, 15, 4.5 + more];
    gl.addLayer({ id: casing, type: "line", source: `tr-${city}`, layout: round, paint: { "line-color": "#fff", "line-width": width(2), "line-opacity": .4 } }, under);
    gl.addLayer({ id: line, type: "line", source: `tr-${city}`, layout: round, paint: { "line-color": ["get", "color"], "line-width": width(0), "line-opacity": .45 } }, under);
  }
  function paint() {
    if (!ready) return;
    Object.values(CITY).forEach((c) => ids(c).forEach((id) => gl.getLayer(id) && gl.setLayoutProperty(id, "visibility", on && wanted.includes(c) ? "visible" : "none")));
  }
  async function load() {
    if (!ready || !on) return paint();
    await Promise.all(wanted.map((c) => add(c).catch((e) => { delete data[c]; console.warn("Train lines unavailable", e); })));
    paint(); window.TRIP_TINT?.();
  }
  return {
    start: () => { ready = true; load(); },
    cities: (list) => { wanted = [...new Set(list.map((c) => CITY[c]).filter(Boolean))]; load(); },
    show: (v) => { on = v; load(); }
  };
};
