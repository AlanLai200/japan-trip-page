// Smooth zoom: wheel, trackpad, the + and - buttons, double-click and setZoom all run through one motion that moves the map a little on every frame.
// Pins, routes and the background are drawn in the same frame, so nothing is stretched and corrected later. A pinch on a touch screen is Leaflet's own and only gets that drawing.
window.TRIP_ZOOM = (L, map, still, background) => {
  const PIXELS = 200, PINCH = 100 * Math.LN2; // Scrolled pixels for one zoom level. A trackpad pinch reports 100 for every factor e, so it follows the fingers.
  const FINGERS = 60, NOTCH = 18, REST = 160; // How tightly the map follows, and how long in ms without input until the zoom is over.
  const clamp = (z) => Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), z));
  let frame = 0, goal = 0, speed = 0, pull = NOTCH, last = 0, input = 0, spot = null, center = null;

  // "pinch" marks a zoom that is still going on, from here and from Leaflet's touch zoom.
  map.on("zoom", (e) => {
    if (!e.pinch) return;
    [map._renderer, ...Object.values(map._paneRenderers || {})].forEach((r) => r?._reset?.()); // Lines keep their width.
    const layer = background(); if (!layer) return;
    layer._zooming = false; layer._update(); layer.getMaplibreMap().redraw();
  });

  // The place under the pointer stays under the pointer.
  function put(z) {
    const from = map.getZoom(), off = spot.subtract(map.getSize().divideBy(2));
    center = map.unproject(map.project(center, from).add(off).multiplyBy(2 ** (z - from)).subtract(off), z);
    map._move(center, z, { pinch: true });
  }
  function stop() {
    if (!frame) return;
    cancelAnimationFrame(frame); frame = 0; speed = 0; map._moveEnd(true);
  }
  function step(now) {
    const dt = Math.min(.05, Math.max(0, now - last) / 1000), z = map.getZoom(); last = now;
    if (z !== goal) { // A spring that never swings past its goal.
      const d = z - goal, k = (speed + pull * d) * dt, fade = Math.exp(-pull * dt), next = clamp(goal + (d + k) * fade); speed = (speed - pull * k) * fade;
      const there = Math.abs(next - goal) < .001 && Math.abs(speed) < .05; if (there) speed = 0;
      put(there ? goal : next);
    } else if (now - input > REST) return stop();
    if (frame) frame = requestAnimationFrame(step);
  }
  function run(to, at, tight) {
    goal = clamp(to); spot = at; pull = tight; input = performance.now();
    if (frame) return;
    if (goal === map.getZoom()) return;
    map._stop(); center = map.getCenter(); speed = 0; last = input; map._moveStart(true, false); frame = requestAnimationFrame(step);
  }
  const middle = () => map.getSize().divideBy(2), aim = () => (frame ? goal : map.getZoom());

  map.getContainer().addEventListener("wheel", (e) => {
    e.preventDefault(); if (!e.deltaY) return;
    const px = e.deltaY * [1, 33, 400][e.deltaMode], notch = !e.ctrlKey && Math.abs(px) >= 60;
    const by = -Math.max(-300, Math.min(300, px)) / (e.ctrlKey && Math.abs(px) < 60 ? PINCH : PIXELS);
    run(aim() + by, map.mouseEventToContainerPoint(e), notch || still.matches ? NOTCH : FINGERS);
    if (frame && still.matches) { put(goal); speed = 0; }
  }, { passive: false });
  // A hand on the map stops it, except on its own buttons, where quick clicks add up.
  map.getContainer().addEventListener("pointerdown", (e) => { if (!e.target.closest(".leaflet-control")) stop(); });
  map.on("resize", stop);

  const setView = map.setView, jump = (z, at) => { stop(); return setView.call(map, map.unproject(map.project(map.getCenter(), z).add(at.subtract(middle()).multiplyBy(2 ** (z - map.getZoom()) - 1)), z), z, { animate: false }); };
  const glide = (z, at = middle(), o) => { if (still.matches || o?.animate === false) return jump(clamp(z), at); run(z, at, NOTCH); return map; };
  map.setView = (...a) => { stop(); return setView.apply(map, a); };
  map.setZoom = (z, o) => glide(z, undefined, o);
  map.zoomIn = (by = map.options.zoomDelta, o) => glide(aim() + by, undefined, o);
  map.zoomOut = (by = map.options.zoomDelta, o) => glide(aim() - by, undefined, o);
  map.setZoomAround = (at, z, o) => glide(z, at instanceof L.Point ? at : map.latLngToContainerPoint(at), o);
};
