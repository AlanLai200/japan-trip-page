// A stand-in for Leaflet when the map cannot start. It does the same math and draws nothing, so the rest of the page works as usual.
window.TRIP_NOMAP = (box) => {
  const R = 6378137, rad = Math.PI / 180;
  const pt = (x, y) => ({ x, y, add: (p) => { const q = xy(p); return pt(x + q.x, y + q.y); }, subtract: (p) => { const q = xy(p); return pt(x - q.x, y - q.y); }, multiplyBy: (n) => pt(x * n, y * n), divideBy: (n) => pt(x / n, y / n), distanceTo: (p) => Math.hypot(xy(p).x - x, xy(p).y - y) });
  const xy = (p) => (Array.isArray(p) ? pt(p[0], p[1]) : p);
  const ll = (p) => (Array.isArray(p) ? { lat: p[0], lng: p[1] } : p);
  const project = (p, z = 0) => { const { lat, lng } = ll(p), s = 256 * 2 ** z, y = Math.sin(Math.max(-85, Math.min(85, lat)) * rad); return pt(s * (lng / 360 + .5), s * (.5 - Math.log((1 + y) / (1 - y)) / (4 * Math.PI))); };
  const unproject = (p, z = 0) => { const s = 256 * 2 ** z, q = xy(p); return { lat: (2 * Math.atan(Math.exp((.5 - q.y / s) * 2 * Math.PI)) - Math.PI / 2) / rad, lng: (q.x / s - .5) * 360 }; };
  const distance = (a, b) => { const p = ll(a), q = ll(b), h = Math.sin((q.lat - p.lat) * rad / 2) ** 2 + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin((q.lng - p.lng) * rad / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  // Every call that would draw something answers with the thing itself, so calls can follow each other.
  const mute = (own) => { const me = new Proxy(own, { get: (o, k) => (k in o ? o[k] : typeof k === "symbol" || k === "then" ? undefined : () => me) }); return me; };
  const marker = (at, { icon } = {}) => { const el = document.createElement("div"); el.innerHTML = icon?.html || ""; let spot = at; const me = mute({ getElement: () => el, getLatLng: () => ll(spot), setLatLng: (p) => { spot = p; return me; } }); return me; };
  const bounds = (list) => {
    const a = list.map(ll), lat = a.map((p) => p.lat), lng = a.map((p) => p.lng), n = Math.max(...lat), s = Math.min(...lat), e = Math.max(...lng), w = Math.min(...lng);
    return { getCenter: () => ({ lat: (n + s) / 2, lng: (e + w) / 2 }), getNorthWest: () => ({ lat: n, lng: w }), getSouthEast: () => ({ lat: s, lng: e }) };
  };
  const size = () => pt(box.clientWidth, box.clientHeight), credits = document.createElement("div");
  credits.className = "leaflet-control-attribution"; box.append(credits);
  let center = { lat: 0, lng: 0 }, zoom = 7, least = 5;
  const view = (p, z) => { center = ll(p); zoom = z ?? zoom; return map; };
  const inBox = (p) => { const s = size(); return project(p, zoom).subtract(project(center, zoom)).add([s.x / 2, s.y / 2]); };
  const map = mute({
    options: {}, distance, project, unproject, setView: view, getCenter: () => center, getZoom: () => zoom, getMinZoom: () => least, setMinZoom: (z) => { least = z; return map; }, getSize: size, hasLayer: () => false, latLngToContainerPoint: inBox,
    containerPointToLatLng: (p) => { const s = size(); return unproject(xy(p).subtract([s.x / 2, s.y / 2]).add(project(center, zoom)), zoom); },
    getBoundsZoom: (b, _, pad) => { const s = size(), q = project(b.getSouthEast()).subtract(project(b.getNorthWest())); return Math.min(20, Math.log2(Math.min(Math.max(40, s.x - pad.x) / Math.max(1e-9, q.x), Math.max(40, s.y - pad.y) / Math.max(1e-9, q.y)))); },
    attributionControl: { setPrefix: (html) => { credits.innerHTML = html; }, getContainer: () => credits }
  });
  const L = mute({ point: pt, latLng: ll, latLngBounds: bounds, divIcon: (o) => o, marker, polyline: () => mute({ getElement: () => null }), layerGroup: () => mute({}), popup: () => mute({}), tileLayer: () => mute({}), maplibreGL: undefined, control: { zoom: () => mute({}) }, CRS: { EPSG3857: { distance } } });
  return { L, map };
};
