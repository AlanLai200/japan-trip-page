// The photo viewer: click the photo, scroll or pinch to zoom, drag to move, click around the photo to close. Photo credits are on credits.html; the licenses require that page.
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
    // Credits live on credits.html, linked behind the map's "i" button.
    $("caption").innerHTML = `<b>${esc(title)}</b>${list.length > 1 ? ` ${at + 1} of ${list.length}` : ""}${f.note ? `<small>${esc(f.note)}</small>` : ""}`;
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
    leave = false;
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
    if (moved < 8) { if (onPhoto(e)) zoom(s > 1 ? 1 : 2.5, e.clientX, e.clientY); else leave = true; }
    else if (s === 1 && Math.abs(dx) > 50 && list.length > 1) { const way = dx < 0 ? 1 : -1; phone.matches && !still.matches ? turn(way, dx) : show(at + way); }
  };
  // The photo fills only part of the stage. A click or tap on it zooms; one anywhere around it closes the view.
  let leave = false;
  function onPhoto(e) {
    if (!big.naturalWidth) return false;
    const r = big.getBoundingClientRect(), k = Math.min(r.width / big.naturalWidth, r.height / big.naturalHeight); // r already has the zoom in it.
    return Math.abs(e.clientX - r.left - r.width / 2) <= big.naturalWidth * k / 2 && Math.abs(e.clientY - r.top - r.height / 2) <= big.naturalHeight * k / 2;
  }
  // Closing waits for the click itself, so a tap does not also reach the page underneath.
  box.addEventListener("click", (e) => { if (leave || e.target === box || (e.target.closest("#caption") && getSelection().isCollapsed)) box.close(); leave = false; });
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
