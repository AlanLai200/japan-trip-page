// The photo viewer: click, scroll or pinch to zoom, drag to move. It also carries the photo credit that the licenses require.
window.openPhotos = (() => {
  const $ = (id) => document.getElementById(id);
  const box = $("viewer"), stage = $("stage"), big = $("big");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  let list = [], at = 0, title = "", s = 1, x = 0, y = 0, moved = 0, start = null;
  const fingers = new Map();
  const phone = matchMedia("(max-width: 559px)"), still = matchMedia("(prefers-reduced-motion: reduce)");
  let turning = false;

  function paint() {
    const r = stage.getBoundingClientRect(), mx = r.width * (s - 1) / 2, my = r.height * (s - 1) / 2;
    x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y));
    big.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    stage.classList.toggle("zoomed", s > 1);
  }
  // Keep the point under the cursor in place while zooming.
  function zoom(to, cx, cy) {
    const r = stage.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2, n = Math.max(1, Math.min(6, to));
    x = px - (px - x) * n / s; y = py - (py - y) * n / s; s = n; paint();
  }
  function show(i) {
    at = (i + list.length) % list.length; s = 1; x = y = 0; paint();
    const f = list[at];
    big.onerror = () => { big.onerror = null; big.src = f.src; }; // Small originals have no large copy.
    big.src = f.src.replace("/500px-", "/1280px-");
    big.alt = title;
    $("caption").innerHTML = `<b>${esc(title)}</b>${list.length > 1 ? ` ${at + 1} of ${list.length}` : ""}${f.note ? `. ${esc(f.note)}` : ""}<small>Photo: <a href="${esc(f.page)}" target="_blank" rel="noopener">${esc(f.by)}</a>, ${f.licenseUrl ? `<a href="${esc(f.licenseUrl)}" target="_blank" rel="noopener">${esc(f.license)}</a>` : esc(f.license)}. Cropped on the page.</small>`;
    $("vprev").hidden = $("vnext").hidden = list.length < 2;
  }
  // Phone: the photo leaves the way the finger went, then the next one comes in once it has loaded.
  async function turn(way, from) {
    const w = stage.clientWidth;
    turning = true;
    await big.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${-way * w}px)` }], { duration: 170, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
    show(at + way);
    await Promise.race([big.decode().catch(() => {}), new Promise((done) => setTimeout(done, 1500))]);
    big.getAnimations().forEach((a) => a.cancel());
    big.animate([{ transform: `translateX(${way * w}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2, .9, .25, 1)" });
    turning = false;
  }
  $("vprev").onclick = () => show(at - 1);
  $("vnext").onclick = () => show(at + 1);
  $("vclose").onclick = () => box.close();
  box.addEventListener("close", () => { fingers.clear(); big.removeAttribute("src"); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  stage.addEventListener("wheel", (e) => { e.preventDefault(); zoom(s * Math.exp(-e.deltaY / 300), e.clientX, e.clientY); }, { passive: false });
  const spread = () => { const [a, b] = [...fingers.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  stage.addEventListener("pointerdown", (e) => {
    if (turning) return;
    stage.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 1) { moved = 0; start = { x: e.clientX, y: e.clientY, many: false }; } else if (start) start.many = true;
    stage.classList.add("live");
  });
  stage.addEventListener("pointermove", (e) => {
    const was = fingers.get(e.pointerId);
    if (!was) return;
    const before = fingers.size === 2 && spread();
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.abs(e.clientX - was.x) + Math.abs(e.clientY - was.y);
    if (before) { const now = spread(); x += now.x - before.x; y += now.y - before.y; zoom(s * now.d / (before.d || 1), now.x, now.y); }
    else if (s > 1) { x += e.clientX - was.x; y += e.clientY - was.y; paint(); }
    else if (phone.matches && !still.matches && list.length > 1 && !start.many) big.style.transform = `translateX(${e.clientX - start.x}px)`;
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    stage.classList.remove("live");
    if (phone.matches && s === 1) paint(); // Back to the middle, unless the photo changes below.
    if (e.type === "pointercancel" || !start || start.many) return;
    const dx = e.clientX - start.x;
    if (moved < 8) zoom(s > 1 ? 1 : 2.5, e.clientX, e.clientY);
    else if (s === 1 && Math.abs(dx) > 50 && list.length > 1) { const way = dx < 0 ? 1 : -1; phone.matches && !still.matches ? turn(way, dx) : show(at + way); }
  };
  stage.addEventListener("pointerup", lift);
  stage.addEventListener("pointercancel", lift);

  // The photo grows out of the one that was tapped.
  return (photos, i, name, from) => {
    list = photos; title = name; box.showModal(); show(i);
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = from.getBoundingClientRect(), b = stage.getBoundingClientRect();
    const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
    stage.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${Math.max(.1, a.width / b.width)})`, opacity: .4 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2, .9, .25, 1)" });
  };
})();
