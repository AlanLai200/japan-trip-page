// The bar between the list and the map, for both pages. The width is not remembered: each page opens at its own "first".
// above: the height of what comes before a stacked map, if anything. first: the opening share in percent. moving: on every step, the map takes its new size. moved: once at the end, with the share. Returns the function that goes back to "first".
window.TRIP_SPLIT = ({ app, bar, stacked, still, above = () => 0, first, moving, moved }) => {
  let share, sliding = 0; // Percent of the screen: list width side by side, map height when stacked.
  const set = (v) => {
    share = Math.min(stacked.matches ? 75 - above() / (app.clientHeight || 1) * 100 : 75, Math.max(stacked.matches ? 18 : 25, v));
    app.style.setProperty("--share", share + "%");
    bar.setAttribute("aria-valuenow", Math.round(share));
  };
  const load = () => { bar.setAttribute("aria-orientation", stacked.matches ? "horizontal" : "vertical"); set(first()); };
  bar.addEventListener("pointerdown", (e) => { cancelAnimationFrame(sliding); bar.setPointerCapture(e.pointerId); app.classList.add("dragging"); e.preventDefault(); });
  bar.addEventListener("pointermove", (e) => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    const r = app.getBoundingClientRect();
    set(stacked.matches ? (e.clientY - r.top - above()) / r.height * 100 : (e.clientX - r.left) / r.width * 100);
    moving();
  });
  bar.addEventListener("lostpointercapture", () => { app.classList.remove("dragging"); moved(share); });
  function slide(to) {
    const from = share, t0 = performance.now(), ms = still.matches ? 0 : 160;
    cancelAnimationFrame(sliding);
    const step = (now) => { const t = ms ? Math.min(1, Math.max(0, (now - t0) / ms)) : 1; set(from + (to - from) * t); moving(); if (t < 1) sliding = requestAnimationFrame(step); else moved(share); };
    step(t0);
  }
  bar.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3 }[e.key];
    if (step) { e.preventDefault(); slide(share + step); }
  });
  load();
  return load;
};
