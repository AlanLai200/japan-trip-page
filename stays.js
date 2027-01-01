// The page that compares places to stay. The facts are in one stays-data file for each city. The address picks the city: ?city=shibuya. FIRST is the city without one.
(() => {
  const CITIES = window.STAYS, FIRST = Object.keys(CITIES)[0], asked = new URLSearchParams(location.search).get("city"), here = Object.hasOwn(CITIES, asked) ? asked : FIRST;
  const { city, places, keys, loop: loopKeys, loopName, show: walkRows, cols, sort: walkSorts, onsen } = CITIES[here], $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  onsen.forEach((o) => { o.type = "spa"; });
  const byId = Object.fromEntries([...places, ...onsen].map((p) => [p.id, p])), still = matchMedia("(prefers-reduced-motion: reduce)");
  // The place that every other one is compared with, if the city has one. It is always the first row and the first column.
  const base = byId[city.base] || null;
  const usd = (n) => `$${n.toLocaleString("en-US")}`, sqft = (sqm) => Math.round(sqm * 10.7639), feet = (sqm) => (sqm ? `${sqft(sqm).toLocaleString("en-US")} sq ft` : "");
  const HOUSE = "M12 3 2.500 11.500h2.700V20a1 1 0 0 0 1 1H10v-6h4v6h3.800a1 1 0 0 0 1-1v-8.500h2.700z", BLOCK = "M5 3h14v18h-5.500v-4h-3v4H5zM8 6v2.200h2.200V6zm5.800 0v2.200H16V6zM8 10.500v2.200h2.200v-2.200zm5.800 0v2.200H16v-2.200z", STAR = "m12 2.500 2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.600l-6 3.300 1.300-6.700-5-4.700 6.800-.8z";
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const icon = (type) => svg(type === "home" ? HOUSE : type === "flat" ? BLOCK : window.TRIP_ICONS[type === "spa" ? "hot_tub" : "hotel"]), glyph = (p) => icon(p.type);
  const NO = "Not listed", GAP = city.gap || NO, MOST = 4;
  // How a place is booked. The words, the color and the icon are the same in the filter, the rows and on the map.
  const KINDS = { hotel: ["Hotel room for\u00a02", city.one ? "Book 1 room" : "Book 2 rooms", "room"], flat: ["Whole apartment for\u00a02", "Book 2 apartments", "apartment"], home: ["Whole home for all\u00a04", "Book 1", "home"] };
  // Whether the two couples share the place. Never about strangers: no place here is shared with them.
  const OWN = city.one ? "For one couple" : "Each couple has its own", SHARE = { hotel: OWN, flat: OWN, home: "All 4 share one" };
  const types = Object.keys(KINDS).filter((t) => places.some((p) => p.type === t));
  // Where only one kind has two to book, the filter is one button for each kind, without the "Each couple has its own" box.
  const lone = types.filter((t) => SHARE[t] === OWN).length < 2;
  const kindOf = (p) => (p.type === "home" ? `Whole ${p.kind || "home"} for all\u00a04` : KINDS[p.type][0]);
  const tag = (p) => `<span class="btag ${p.type}"><i>${glyph(p)}</i><span><b>${kindOf(p)}</b><small>${SHARE[p.type]}</small><small>${KINDS[p.type][1]}</small></span></span>`;

  // ---------- what a place says ----------
  const airbnbUrl = (p) => `https://www.airbnb.com/rooms/${p.airbnb}`, googleUrl = (p) => `https://www.google.com/travel/hotels/entity/${p.google}?hl=en&gl=us&curr=USD&ts=${city.google}&ap=ugEGcHJpY2Vz`, urlOf = (p) => (p.google ? googleUrl(p) : p.url || airbnbUrl(p)), siteOf = (p) => p.site || "Booking.com";
  // The first link of a hotel is its page on Google Hotels, with our dates. "url" is then a second link, to a price that Google does not list.
  const sellerOf = (p) => siteOf(p).replace(/^Hotel/, "the hotel");
  const priceLink = (p) => (`${siteOf(p) === "Hotel's own site" ? "Price" : "Price and photos"} on ${sellerOf(p)}`);
  const link = (url, words, more = "") => `<a class="photos${more}" href="${esc(url)}" target="_blank" rel="noopener">${words}</a>`;
  const starRoom = (p) => (typeof p.star === "string" ? p.star : "");
  const star = (p) => (p.star ? `<span class="star1">${svg(STAR)}Recommended${starRoom(p) ? `: ${esc(starRoom(p))}` : ""}</span>` : "");
  const score = ([site, n, of, count]) => `${site === "Airbnb" ? n.toFixed(2).replace(/0$/, "") : n.toFixed(1)} of ${of} on ${site}${count ? ` (${count.toLocaleString("en-US")} reviews)` : ""}`;
  const ratings = (p) => p.rating.map(score), noRating = (p) => (p.type === "home" ? "No reviews" : NO);
  const short = (i) => keys[i][0].replace(/ Station$/, ""), near = (p) => loopKeys.reduce((a, b) => (p.walk[b] < p.walk[a] ? b : a));
  const walks = (p) => walkRows.map((i) => (i === "loop" ? [`Nearest ${loopName}`, p.walk[near(p)], short(near(p))] : [keys[i][0], p.walk[i], ""]));
  const cancelOf = (p) => p.cancel || "Free cancellation not shown. Count on no refund, or only a part.";
  const queen = (p) => (p.queen ? `Room with a queen bed: ${usd(p.queen)} more per person` : "");
  const night = (n) => usd(Math.round(n / city.nights));
  // The price of one night, in the same words on every closed row and in the opened place.
  const nightly = (p) => `${night(p.person)} a night per person, ${night(p.couple)} per couple`;

  // ---------- size ----------
  // One rule for every place: the listed size for each couple, in sq ft.
  const share = (p) => (p.type === "home" ? p.sqm / 2 : p.sqm), word = (p) => (sqft(share(p)) < 150 ? "Tight" : sqft(share(p)) < 250 ? "Normal" : "Roomy");
  const cars = (p) => { const n = Math.round(sqft(p.sqm) / 162 * 10) / 10; return n < 1 ? `${n} of a US parking space` : `${n} US parking space${n === 1 ? "" : "s"}`; };
  const BED = 2, BATH = [1.6, 1.8], ENTRY = 1; // Meters. A bed is 2 m long.
  const block = (p) => BATH[0] * Math.min(Math.sqrt(p.sqm / 1.55), BATH[1] + ENTRY);
  const left = (p) => sqft(p.sqm - block(p) - p.draw.reduce((sum, w) => sum + w / 100 * BED, 0) - (p.extras || []).reduce((sum, x) => sum + x[3] * x[4], 0));
  // The listed area as a rectangle seen from above, "k" pixels for each meter, with things at their real size.
  function plan(p, k) {
    const d = Math.sqrt(p.sqm / 1.55), w = d * 1.55, home = p.type === "home", people = home ? 4 : 2, r = (n) => (n * k).toFixed(1);
    const rect = (c, x, y, a, b, round = 0) => `<rect class="${c}" x="${r(x)}" y="${r(y)}" width="${r(a)}" height="${r(b)}" rx="${round}"/>`;
    const text = (s, x, y) => (k < 21 ? "" : `<text x="${r(x)}" y="${r(y)}">${s}</text>`);
    const bed = (x, y, a) => rect("pbed", x, y, BED, a, 3) + (a > 1.2 ? [0.12, a / 2 + .04].map((o) => rect("ppil", x + BED - .5, y + o, .4, a / 2 - .16, 2)).join("") : rect("ppil", x + BED - .5, y + .14, .4, a - .28, 2)) + text("Bed", x + .75, y + a / 2);
    const bag = (x, y) => rect("pbag", x, y, .98, .72, 2) + `<path class="pbag" d="M${r(x + .49)} ${r(y)}v${r(.72)}"/>`;
    const man = (x, y) => `<ellipse class="pman" cx="${r(x)}" cy="${r(y)}" rx="${r(.14)}" ry="${r(.25)}"/><circle class="phead" cx="${r(x)}" cy="${r(y)}" r="${r(.11)}"/>`;
    let s = rect("proom", 0, 0, w, d, 2), y = 0;
    for (let i = 0; i < (/^2 /.test(p.baths || "") ? 2 : 1); i++) { s += rect("pbath", 0, y, ...BATH) + text("Bath", .8, y + .9); y += BATH[1]; }
    const entry = Math.min(d - y, ENTRY); s += rect("pentry", 0, y, BATH[0], entry) + text("Entry", .8, y + entry / 2);
    if (home) {
      p.draw.forEach((a, i) => { s += bed(w - BED - .05, (i + .5) * d / p.draw.length - a / 200, a / 100); });
      for (let i = 0; i < people; i++) s += bag(BATH[0] + .5 + i % 2 * 1.15, .3 + Math.floor(i / 2) * .9) + man(BATH[0] + .7 + i * .65, d - .8);
    } else {
      let from = d - .05; p.draw.forEach((a) => { from -= a / 100; s += bed(w - BED - .05, from, a / 100); from -= .04; });
      s += bag(w - 2.08, .06) + bag(w - 1.04, .06) + man(BATH[0] + (w - BED - BATH[0]) / 2, d - .75);
    }
    (p.extras || []).forEach(([name, x, y, a, b]) => { s += rect("pextra", x, y, a, b, 2) + text(name, x + a / 2, y + b / 2); });
    const W = Math.ceil(w * k), D = Math.ceil(d * k);
    return `<svg class="plan" viewBox="-1.500 -1.500 ${W + 3} ${D + 3}" width="${W + 3}" height="${D + 3}" role="img" aria-label="Drawing to scale: ${feet(p.sqm)} with ${p.draw.length} bed${p.draw.length > 1 ? "s" : ""}, bathroom, entry, ${(p.extras || []).map((x) => `${x[0].toLowerCase()}, `).join("")}${people} open suitcases and ${home ? "4 people" : "1 person"}">${s}</svg>`;
  }
  const SCALE = 26;
  const sizeWord = (p) => `<i class="word ${word(p).toLowerCase()}">${word(p)}</i>`;
  const sizeText = (p) => [`About ${cars(p)}`, p.type === "home" ? `${feet(share(p))} per couple` : `About ${left(p)} sq ft of floor left`];
  const lot = () => `<svg class="plan" viewBox="-1.500 -1.500 146 75" width="146" height="75" role="img" aria-label="A US parking space at the same scale"><rect class="plot" width="142.700" height="71.300"/><rect class="pcar" x="9" y="12" width="125" height="48" rx="14"/><rect class="pwin" x="40" y="17" width="62" height="38" rx="8"/></svg>`;

  // ---------- filter and sort ----------
  const STEP = 25;
  const LOW = Math.ceil(Math.min(...places.map((p) => p.person)) / STEP) * STEP, HIGH = Math.ceil(Math.max(...places.map((p) => p.person)) / STEP) * STEP;
  // Scores of different sites use different scales, so the rating order goes site by site.
  const SITES = ["Booking.com", "Airbnb", "Expedia", "Google"], bySite = (p) => (p.rating.length ? SITES.indexOf(p.rating[0][0]) * 100 - p.rating[0][1] : 1000);
  const SORTS = { price: ["Price, low to high", (p) => p.person], ...Object.fromEntries(walkSorts.map((i) => [`walk${i}`, [`Walk to ${keys[i][0]}`, (p) => p.walk[i]]])), rating: ["Rating, site by site", bySite] };
  // open: every row that is open. chosen: the last one that was opened, the large pin on the map.
  // type: "all", one kind of place, or "own" for hotel rooms and apartments together. It is in the address, so the other city opens with the same choice.
  const asks = new URLSearchParams(location.search).get("show"), ofType = (p, id) => id === "all" || p.type === id || (id === "own" && SHARE[p.type] === OWN);
  // The buttons against the base. A place without a listed size never counts as bigger.
  const walkTo = cols[0], walkName = `the ${keys[walkTo][0]}`, gapOf = (p) => ({ price: p.couple - base.couple, size: p.sqm && base.sqm ? sqft(share(p)) - sqft(share(base)) : 0, walk: p.walk[walkTo] - base.walk[walkTo] });
  const VERSUS = base ? { cheaper: [`Cheaper than ${city.baseName}`, (p) => gapOf(p).price < 0], bigger: [`Bigger than ${city.baseName}`, (p) => gapOf(p).size > 0], close: city.one ? [`5 min or less to ${city.baseName}`, (p) => gapOf(p).walk <= 5] : [`As close as ${city.baseName}`, (p) => gapOf(p).walk <= 0] } : {}, versus = new Set();
  // One line for each closed row, always for one couple. Better is green and has its own word, so the color is never needed.
  function against(p) {
    const { price, size, walk } = gapOf(p), part = (good, words) => `<span class="${good ? "better" : "worse"}">${words}</span>`;
    const parts = [price && part(price < 0, `${usd(Math.abs(price))} ${price < 0 ? "less" : "more"}${p.site === "Airbnb" ? " before tax" : ""}`), size && part(size > 0, `${Math.abs(size).toLocaleString("en-US")} sq ft ${size > 0 ? "bigger" : "smaller"}${p.type === "home" ? " per couple" : ""}`), !city.one && walk && part(walk < 0, `${Math.abs(walk)} min ${walk < 0 ? "closer to" : "farther from"} ${esc(walkName)}`)].filter(Boolean);
    return parts.length ? `<span class="vs1"><b>Against ${esc(city.baseName)}:</b> ${parts.join(", ")}</span>` : "";
  }
  if (city.one) Object.keys(VERSUS).forEach((v) => { if (!places.some((p) => VERSUS[v][1](p))) delete VERSUS[v]; });
  let type = asks === "own" || types.includes(asks) ? asks : "all", max = HIGH, sort = city.one ? "walk0" : "price", chosen = null, picked = []; const open = new Set();
  const cheap = (p) => p.person <= max && [...versus].every((v) => VERSUS[v][1](p)), fits = (p) => p !== base && cheap(p) && ofType(p, type), seen = (p) => p === base || fits(p), shown = () => places.filter(seen);
  const sorted = () => [...places].sort((a, b) => SORTS[sort][1](a) - SORTS[sort][1](b) || a.person - b.person);

  // ---------- places ticked to remove ----------
  // Kept in this browser only, as "shibuya/rei". Nothing is removed here: the list is copied as text.
  const CUT = "stays-remove";
  let cuts = [], undone = null, copied = 0, stored = true;
  const isCut = (id) => cuts.includes(`${here}/${id}`);
  const cutPlace = (key) => { const [c, id] = key.split("/"); return Object.hasOwn(CITIES, c) ? CITIES[c].places.find((p) => p.id === id) : null; };
  // A tick of a place that is no longer on the page is dropped.
  const readCuts = () => { if (!stored) return; try { const list = JSON.parse(localStorage.getItem(CUT)); if (Array.isArray(list)) cuts = [...new Set(list)].filter((k) => typeof k === "string" && cutPlace(k)); else if (list === null) cuts = []; } catch { /* Ticks stay until the page closes. */ } };
  const saveCuts = () => { try { localStorage.setItem(CUT, JSON.stringify(cuts)); stored = true; } catch { stored = false; /* Ticks stay until the page closes. */ } };
  const cutCities = () => Object.keys(CITIES).map((c) => [CITIES[c]?.city.name, cuts.filter((k) => k.startsWith(`${c}/`)).map(cutPlace)]).filter(([, list]) => list.length);
  const cutText = () => ["Remove from the stays page:", ...cutCities().flatMap(([name, list]) => [name, ...list.map((p) => `- ${p.name} (${p.id})`)])].join("\n");
  function drawCuts() {
    places.forEach((p) => { const on = isCut(p.id), el = cardOf(p.id); el.classList.toggle("cut", on); el.querySelector("[data-cut]").checked = on; markers[p.id]?.getElement()?.firstElementChild?.classList.toggle("cut", on); });
    const some = cuts.length > 0, cities = cutCities();
    $("cutbar").hidden = !some && !undone; $("cuttext").hidden = true; clearTimeout(copied);
    $("cutcount").textContent = some ? `${cuts.length} to remove` : undone ? `${undone.length} cleared` : "";
    $("cutwhere").textContent = some && (cities.length > 1 || cities[0][0] !== city.name) ? cities.map(([name, list]) => `${list.length} in ${name}`).join(", ") : "";
    $("cutcopy").textContent = "Copy list"; $("cutcopy").hidden = $("cutclear").hidden = !some; $("cutundo").hidden = $("cutclose").hidden = some;
  }
  // The stored list is read again first, because the other city may be open in another tab.
  function setCuts(change) { readCuts(); cuts = [...new Set(change(cuts))]; saveCuts(); drawCuts(); }
  async function copyCuts() {
    const box = $("cuttext"), button = $("cutcopy");
    if (!box.hidden) { box.hidden = true; button.textContent = "Copy list"; return; }
    const text = cutText();
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied"; clearTimeout(copied); copied = setTimeout(() => { button.textContent = "Copy list"; }, 1800); }
    catch { box.value = text; box.rows = Math.min(8, text.split("\n").length); box.hidden = false; button.textContent = "Hide text"; box.focus(); box.select(); }
  }

  // ---------- rows ----------
  const row = (name, value) => (value ? `<div><dt>${name}</dt><dd>${value}</dd></div>` : "");
  // The closed row has the short facts: "3 full beds (2 in one room, 1 in the other)" is "3 full beds", "140 cm (55 in)" is "55 in".
  const bedOf = (p) => p.bed || p.beds.replace(/\d+ cm \((\d+ in)\)/, "$1").replace(/ \(.*\)/, "").replace(/, width not listed/, "").replace(/(\d+) in\b/, "$1\u00a0in");
  const spaceOf = (p) => [(p.rooms || "").match(/^\d+ (bed)?rooms/)?.[0], feet(p.sqm)].filter(Boolean).join(", ");
  const rateOf = (p) => { const [r] = p.rating; return r ? `${r[0] === "Airbnb" ? r[1].toFixed(2).replace(/0$/, "") : r[1].toFixed(1)} of ${r[2]}`.replace(" of ", "/") : noRating(p); };
  const colName = (i) => (i === "loop" ? `Nearest ${loopName}` : short(i)), colWalk = (p, i) => p.walk[i === "loop" ? near(p) : i];
  const rowHtml = (p) => `<h3><button type="button" class="srow" id="row-${p.id}" data-open="${p.id}" aria-expanded="false" aria-controls="body-${p.id}">
      <span class="cname"><b>${p.star ? `<i class="gold">${svg(STAR)}<span class="hid">Recommended: </span></i>` : ""}${esc(p.name)}</b> <small>${rateOf(p)}</small>${starRoom(p) ? `<small class="sroom">Recommended: ${esc(starRoom(p))}</small>` : ""}</span>
      ${tag(p)}
      <span class="cbed"><b>${esc(bedOf(p))}</b><small>${spaceOf(p)}</small></span>
      <span class="cwalks">${cols.map((i) => `<span class="cwalk"><b>${colWalk(p, i)}</b> min<span class="lab"> ${esc(colName(i))}</span></span>`).join("")}</span>
      <span class="cprice"><b>${usd(p.person)}</b><span class="lab"> per person</span><small>${usd(p.couple)} couple</small></span>
      <small class="cnight">${nightly(p)}</small>
      <svg class="sturn" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.500 5.500 9 7 7.500l5 5 5-5L18.500 9z"/></svg>${base && p !== base ? against(p) : ""}</button></h3>`;
  const actsHtml = (p) => { const full = picked.length >= MOST && !picked.includes(p.id);
    const more = p.google ? " more" : "";
    return `${p.google ? link(googleUrl(p), "Prices on Google Hotels") : ""}${p.url || !p.google ? link(p.url || airbnbUrl(p), priceLink(p), more) : ""}${p.photos ? link(p.photos, "Photos on Booking.com", more) : ""}${p.url && p.airbnb ? link(airbnbUrl(p), "Photos on Airbnb") : ""}
        ${p === base ? "" : `<button type="button" class="vs" data-vs="${p.id}" ${base ? "" : `aria-pressed="${picked.includes(p.id)}"`} ${full ? `disabled title="Up to ${MOST} places"` : ""}>${base ? `Compare with ${esc(city.baseName)}` : "Compare"}</button>`}`; };
  const bookOf = (p) => (p.type === "home" ? "1 booking for all four. Nobody else stays in it." : city.one ? "1 room for one couple." : `2 ${KINDS[p.type][2]}s, one for each couple. Nobody else stays in ${p.type === "flat" ? "them" : "the rooms"}.${p.second ? `<small>${esc(p.second)}</small>` : ""}`);
  const drawing = (p) => (p.sqm ? `<figure class="size1">${plan(p, SCALE)}<figcaption>To scale, not the real floor plan</figcaption></figure>` : "");
  const bodyHtml = (p) => `<div class="lead"><div><p class="pro"><b>Good</b><span>${esc(p.good)}</span></p><p class="con"><b>Catch</b><span>${esc(p.bad)}</span></p></div>${p.video ? "" : drawing(p)}</div>
      ${p.video ? `<div class="media"><figure class="tour"><div data-video="${p.id}"></div><figcaption>${esc(p.video[2])}</figcaption></figure>${drawing(p)}</div>` : ""}
      ${p.airbnb ? `<div class="embed" data-embed="${p.airbnb}"></div>` : ""}
      <dl class="walks">${walks(p).map(([n, m, at]) => `<div><dt>${esc(n)}${at ? `: ${esc(at)}` : ""}</dt><dd>${m} min</dd></div>`).join("")}</dl>
      <dl class="rows">
      ${row("Booking", bookOf(p))}
      ${row("Price", `<b>${usd(p.person)}</b> per person, <b>${usd(p.couple)}</b> per couple${p.note ? `, ${esc(p.note)}` : ""}<small>Price from ${sellerOf(p)}</small><small>${nightly(p)}</small>${city.one ? "" : `<small>All four: ${p.all || usd(p.total || p.couple * 2)}${p.type === "home" ? "" : ` for both ${KINDS[p.type][2]}s`}</small>`}`)}
      ${row("Cancellation", esc(cancelOf(p)))}
      ${row("Beds", `<b>${esc(p.beds)}</b><small>${esc(p.room || p.rooms)}</small>${p.queen ? `<small>${queen(p)}</small>` : ""}`)}
      ${row("Size", p.sqm ? `<b>${feet(p.sqm)}</b> ${sizeWord(p)}<small>${sizeText(p).join(". ")}</small>` : GAP)}
      ${row("Rating", ratings(p).join("<br>") || noRating(p))}
      ${row("Baths and washer", esc(p.baths || (p.type === "hotel" ? "" : GAP)))}${row("Stairs", esc(p.stairs || (p.type === "hotel" ? "" : GAP)))}${row("Front desk", esc(p.desk))}</dl>
      <div class="acts">${actsHtml(p)}</div>`;
  const cutHtml = (p) => `<label class="scut"><input type="checkbox" data-cut="${p.id}" ${isCut(p.id) ? "checked" : ""}><span>Remove<span class="hid"> ${esc(p.name)}</span></span></label>`;
  const placeHtml = (p) => `<article class="splace ${p.type} ${p === base ? "base" : ""} ${isCut(p.id) ? "cut" : ""}" data-id="${p.id}"><div class="sline">${rowHtml(p)}${cutHtml(p)}</div><div class="sbody" id="body-${p.id}" role="region" aria-labelledby="row-${p.id}" hidden></div></article>`;
  const spaHtml = (o) => `<article class="stay1 spa ${o.id === chosen ? "on" : ""}" data-id="${o.id}"><div class="top1"><button type="button" class="face" data-open="${o.id}"><span class="mark">${glyph(o)}</span><span class="who"><span class="rate">${esc(o.area)}</span><b class="name1">${esc(o.name)}</b></span></button><span class="money1"><span class="cost"><b>${o.person}</b> per person</span><span class="cost"><b>${o.couple}</b> per couple</span></span></div>
    <p>${esc(o.when)}</p><p>${esc(o.water)} ${esc(o.way)}</p><p class="con"><b>Catch</b><span>${esc(o.bad)}</span></p><div class="acts"><a class="photos" href="${esc(o.url)}" target="_blank" rel="noopener">Photos on ${esc(o.on)}</a><button type="button" data-open="${o.id}">Show on the map</button></div></article>`;
  const cardOf = (id) => document.querySelector(`#content [data-id="${id}"]`);

  // ---------- pictures, loaded only when their row is opened ----------
  // Airbnb's own preview (Share, then Embed, on the listing) has a frame of its own, so its script never runs in this page.
  // It stays closed until a message from airbnb.com says that it is there. After one failure the others are not tried until the browser closes.
  const OFF = "stays-no-preview", isOff = () => { try { return sessionStorage.getItem(OFF); } catch { return null; } };
  const waiting = new Map();
  function embed(box) {
    if (isOff() || box.firstChild) return;
    const id = box.dataset.embed, link = `https://www.airbnb.com/rooms/${id}?adults=1&amp;s=66&amp;source=embed_widget`, frame = document.createElement("iframe");
    frame.title = "Preview from Airbnb"; frame.setAttribute("sandbox", "allow-scripts allow-popups allow-popups-to-escape-sandbox");
    frame.srcdoc = `<!DOCTYPE html><base target="_blank"><style>body{margin:0;overflow:hidden;font:15px -apple-system,sans-serif}</style><script>addEventListener("message",function(e){if(/^https:\\/\\/([a-z]+\\.)?airbnb\\.com$/.test(e.origin))parent.postMessage("airbnb-ready","*")})<\/script><div class="airbnb-embed-frame" data-id="${id}" data-view="home" data-hide-price="true" style="width:450px;height:450px;margin:auto"><a href="${link}">View On Airbnb</a><script async src="https://www.airbnb.com/embeddable/airbnb_jssdk"><\/script></div>`;
    box.append(frame);
    waiting.set(frame, setTimeout(() => { waiting.delete(frame); frame.remove(); try { sessionStorage.setItem(OFF, "1"); } catch { /* Tried again on the next visit. */ } }, 12000));
  }
  addEventListener("message", (e) => { if (e.data !== "airbnb-ready") return; for (const [frame, late] of waiting) if (frame.contentWindow === e.source) { clearTimeout(late); waiting.delete(frame); frame.parentElement.classList.add("ready"); } });
  function video(box) {
    if (box.firstChild) return;
    const [id, start, what] = byId[box.dataset.video].video, frame = document.createElement("iframe");
    frame.title = `Video of ${byId[box.dataset.video].name}: ${what}`; frame.allow = "encrypted-media; picture-in-picture; fullscreen";
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${start ? `&start=${start}` : ""}`; box.append(frame);
  }
  // Closing a row removes its video and preview, so nothing plays or waits out of sight.
  function face(id) {
    const el = cardOf(id), on = open.has(id), body = el.querySelector(".sbody"); el.classList.toggle("open", on); el.querySelector(".srow").setAttribute("aria-expanded", on);
    if (on === !body.hidden) return;
    body.querySelectorAll(".embed iframe").forEach((f) => { clearTimeout(waiting.get(f)); waiting.delete(f); });
    body.hidden = !on; body.innerHTML = on ? bodyHtml(byId[id]) : "";
    body.querySelectorAll("[data-video]").forEach(video); body.querySelectorAll("[data-embed]").forEach(embed);
  }

  // ---------- list ----------
  function draw() {
    const list = sorted(); waiting.forEach((late) => clearTimeout(late)); waiting.clear();
    $("list").innerHTML = `<div class="shead" aria-hidden="true"><span>Place</span><span>Booking</span><span>Bed</span><span class="cwalks">${cols.map((i) => `<span>${esc(colName(i)).replace("-", "-<wbr>").replace(/bashi$/, "&shy;bashi")}</span>`).join("")}</span><span class="cprice">Per person</span></div>
      ${base ? `<section class="sgroup ${base.type}"><h2><b>Comparing with this</b></h2><div class="slist">${placeHtml(base)}</div></section>` : ""}
      ${types.map((t) => `<section class="sgroup ${t}" data-group="${t}"><h2><i>${icon(t)}</i><b>${KINDS[t][0]}</b><span>${SHARE[t]}. ${KINDS[t][1]}</span><em></em></h2><div class="slist">${list.filter((p) => p.type === t && p !== base).map(placeHtml).join("")}</div></section>`).join("")}`;
    open.forEach(face); filter();
  }
  // Type and price only hide rows, so what is loaded stays loaded. List, map and counts use the same test.
  function filter() {
    const count = (id) => places.filter((p) => p !== base && cheap(p) && ofType(p, id)).length, press = (id) => `type="button" data-type="${id}" aria-pressed="${id === type || (lone && type === "own" && id !== "all" && SHARE[id] === OWN)}"`;
    $("types").classList.toggle("lone", lone); $("types").hidden = types.length < 2;
    $("types").innerHTML = `<button ${press("all")} class="all"><b>All</b><small>${count("all")}</small></button>
      <button ${press("home")} class="home one"><b>${SHARE.home}</b><span><i>${icon("home")}</i>Whole home, book 1 <u>(${count("home")})</u></span></button>
      ${lone ? types.filter((t) => t !== "home").map((t) => `<button ${press(t)} class="${t} one"><b>${SHARE[t]}</b><span><i>${icon(t)}</i><span>${t === "flat" ? "Apartments" : "Hotel rooms"}, book 2 <u>(${count(t)})</u></span></span></button>`).join("") : `<div class="own" role="group" aria-label="${SHARE.hotel}"><button ${press("own")}><b>${SHARE.hotel}</b><span>Book 2 <u>(${count("own")})</u></span></button>
        <div>${types.filter((t) => t !== "home").map((t) => `<button ${press(t)} class="${t}"><i>${icon(t)}</i>${t === "flat" ? "Apartments" : "Hotel rooms"} <u>(${count(t)})</u></button>`).join("")}</div></div>`}`;
    $("cities").hidden = Object.keys(CITIES).length < 2; $("cities").innerHTML = Object.entries(CITIES).map(([id, c]) => `<a href="${pageOf(id)}" ${id === here ? "aria-current=\"page\"" : ""}>${esc(c.city.name)}</a>`).join("");
    $("maxtext").textContent = max >= HIGH ? "Any price" : `Up to ${usd(max)} per person`; $("max").setAttribute("aria-valuetext", $("maxtext").textContent);
    [...open].filter((id) => !seen(byId[id])).forEach((id) => { open.delete(id); face(id); if (chosen === id) { chosen = null; address(); } });
    places.forEach((p) => { cardOf(p.id).hidden = !seen(p); });
    document.querySelectorAll(".sgroup[data-group]").forEach((g) => { const some = places.filter(fits).filter((p) => p.type === g.dataset.group); g.hidden = !some.length; if (some.length) g.querySelector("em").textContent = `From ${usd(Math.min(...some.map((p) => p.person)))} per person`; });
    document.querySelector(".shead").hidden = !shown().length;
    $("none").hidden = places.some(fits); drawTray(); drawPins();
    $("versus").innerHTML = Object.entries(VERSUS).map(([id, [name]]) => `<button type="button" data-versus="${id}" aria-pressed="${versus.has(id)}">${esc(name)}</button>`).join("");
  }
  const pinned = (el) => (el && getComputedStyle(el).position === "sticky" ? el.offsetHeight : 0);
  const bringUp = (id) => { const el = cardOf(id); if (el) $("panel").scrollTo({ top: el.getBoundingClientRect().top - $("panel").getBoundingClientRect().top + $("panel").scrollTop - pinned($("bar")) - pinned(document.querySelector(".shead")) - 8, behavior: still.matches ? "auto" : "smooth" }); };
  // A press on a row opens or closes it. A pin or a link only opens. Other open rows stay as they are.
  function select(id, { scroll } = {}) {
    const spa = byId[id].type === "spa"; if (spa) $("spas").open = true;
    if (!spa) { if (open.has(id) && !scroll) open.delete(id); else open.add(id); face(id); }
    chosen = spa || open.has(id) ? id : chosen === id ? null : chosen;
    document.querySelectorAll("#content [data-id]").forEach((el) => el.classList.toggle("on", el.dataset.id === chosen));
    if (scroll) bringUp(id);
    address(); drawPins(); if (chosen === id) show(id);
  }

  // ---------- compare ----------
  function drawTray() {
    $("tray").hidden = !picked.length;
    $("tray").innerHTML = `<span>To compare: ${picked.map((id) => esc(byId[id].name)).join(", ")}</span><button type="button" data-clear aria-label="Clear the places to compare">Clear</button><button type="button" class="go1" data-compare ${picked.length < 2 ? "disabled" : ""}>${picked.length < 2 ? "Pick one more" : `Compare ${picked.length}`}</button>`;
  }
  function openCompare() {
    const list = picked.map((id) => byId[id]);
    // A row that no place has a value for is left out.
    const line = (name, of, none = NO) => { const cells = list.map(of); return cells.some(Boolean) ? `<tr><th scope="row">${name}</th>${cells.map((c) => `<td>${c || `<span class="none">${none}</span>`}</td>`).join("")}</tr>` : ""; };
    const sized = list.filter((p) => p.sqm), wide = Math.max(1, ...sized.map((p) => Math.sqrt(p.sqm * 1.55)));
    const column = (Math.min(1120, innerWidth * .94) - 150) / list.length - 34, k = Math.min(SCALE, column / wide);
    $("cmptable").innerHTML = `<table><thead><tr><td></td>${list.map((p) => `<th scope="col" class="${p.type}"><span class="labels">${tag(p)}${star(p)}</span>${esc(p.name)}${p === base ? "<small>Comparing with this</small>" : `<button type="button" data-vs="${p.id}" data-out>Unpick</button>`}</th>`).join("")}</tr></thead><tbody>
      ${line("Booking", bookOf)}
      ${line("Per person", (p) => `<span class="cost"><b>${usd(p.person)}</b></span><small>${night(p.person)} a night</small>` + (p.note ? `<small>${esc(p.note)}</small>` : ""))}${line("Per couple", (p) => `<span class="cost"><b>${usd(p.couple)}</b></span><small>${night(p.couple)} a night</small>`)}
      ${line("Good", (p) => `<span class="protext">${esc(p.good)}</span>`)}${line("Catch", (p) => `<span class="context">${esc(p.bad)}</span>`)}
      ${line("Beds", (p) => `<b>${esc(p.beds)}</b>${p.queen ? `<small>${queen(p)}</small>` : ""}`)}
      ${line("Size", (p) => p.sqm && `<b>${feet(p.sqm)}</b> ${sizeWord(p)}${sizeText(p).map((t) => `<small>${t}</small>`).join("")}`, GAP)}
      ${line("Drawing, all to the same scale<small>Not the real floor plan</small>", (p) => p.sqm && plan(p, k))}
      ${line("Rooms", (p) => esc(p.rooms || `One ${KINDS[p.type][2]} per couple: ${p.room}`))}
      ${line("Rating", (p) => ratings(p).join("<br>") || (p.type === "home" ? noRating(p) : ""))}
      ${line("Baths and washer", (p) => esc(p.baths), GAP)}${line("Stairs", (p) => esc(p.stairs), GAP)}${line("Front desk", (p) => esc(p.desk), GAP)}
      ${line("Cancellation", (p) => esc(cancelOf(p)))}
      ${walkRows.map((i, n) => line(i === "loop" ? `Nearest ${loopName} station` : esc(keys[i][0]), (p) => `${walks(p)[n][1]} min${i === "loop" ? `, ${esc(walks(p)[n][2])}` : ""}`)).join("")}
      ${line("Price from", (p) => `<a href="${esc(p.google && p.url ? p.url : urlOf(p))}" target="_blank" rel="noopener">${p.google && !p.url ? `${siteOf(p)}, on Google Hotels` : siteOf(p)}</a>`)}</tbody></table>`;
    const more = base && picked.length < MOST ? sorted().filter((p) => !picked.includes(p.id)) : [];
    $("cmpadd").hidden = !more.length; $("cmpadd").innerHTML = `<option value="">Add a place</option>${more.map((p) => `<option value="${p.id}">${esc(p.name)}, ${usd(p.couple)} per couple</option>`).join("")}`;
    if (!$("compare").open) $("compare").showModal();
  }
  // With a base, one press opens the table: the base first, then the picked places.
  function compareBase(id) { picked = [...new Set([base.id, ...picked, id])].slice(0, MOST); syncPicks(); openCompare(); }
  function togglePick(id) {
    picked = picked.includes(id) ? picked.filter((x) => x !== id) : picked.length < MOST ? [...picked, id] : picked;
    syncPicks();
    if ($("compare").open) { if (picked.length > 1) openCompare(); else { if (base) { picked = []; syncPicks(); } $("compare").close(); } }
  }
  function syncPicks() {
    document.querySelectorAll("#list [data-vs]").forEach((b) => { const on = picked.includes(b.dataset.vs), full = picked.length >= MOST && !on; if (!base) b.setAttribute("aria-pressed", on); b.disabled = full; b.title = full ? `Up to ${MOST} places` : ""; });
    drawTray(); address();
  }
  const pageOf = (id) => { const q = new URLSearchParams(); if (id !== FIRST) q.set("city", id); if (type !== "all") q.set("show", type); return `stays.html${q.size ? `?${q}` : ""}`; };
  // The address keeps the filter, the open place and the picked ones, so a link shows the same.
  const address = () => { const q = [chosen && `stay=${chosen}`, picked.length && `compare=${picked.join(",")}`].filter(Boolean).join("&"); history.replaceState(null, "", pageOf(here) + (q && `#${q}`)); };

  // ---------- map ----------
  let map = null, markers = {}, L = window.L;
  const pinHtml = (p) => `<div class="spin ${p.type} ${p === base ? "base" : ""} ${p.side || ""} ${p.id === chosen ? "on" : ""} ${p.type !== "spa" && isCut(p.id) ? "cut" : ""}">${glyph(p)}<span><u>${esc(p.name)}</u><small>${typeof p.person === "number" ? usd(p.person) : p.person} per person</small></span>${p.star ? `<em>${svg(STAR)}</em>` : ""}</div>`;
  const FAR = 12.5; // Below this zoom the pins of the city become one.
  function startMap() {
    map = L.map("map", { zoomControl: false, minZoom: 5, maxZoom: 20, keyboard: false, inertiaMaxSpeed: 600, scrollWheelZoom: false, zoomAnimation: false, bounceAtZoomLimits: false, zoomSnap: 0 }).setView(...city.view);
    L.control.zoom({ position: "topright" }).addTo(map);
    const plain = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 20, maxNativeZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' });
    let vector = null;
    try {
      vector = L.maplibreGL({ style: "https://tiles.openfreemap.org/styles/liberty" }).addTo(map);
      const gl = vector.getMaplibreMap(), late = setTimeout(() => plain.addTo(map), 8000), dark = document.documentElement.dataset.theme === "dark";
      vector.getContainer().style.opacity = 0;
      map.on("resize", () => { vector._resizeContainer(); gl.resize(); vector._update(); });
      const lines = window.TRIP_TRANSIT(map, gl, 179); // The same number as ?v= in stays.html.
      gl.once("style.load", () => { // The calm map of the trip page: no shops, English names, pale water.
        const latin = (f) => ["case", ["<", ["to-string", ["get", f]], "\u2e80"], ["to-string", ["get", f]], ""];
        gl.getStyle().layers.forEach((l) => {
          const set = (k, v) => gl.setPaintProperty(l.id, k, v);
          if (/^poi_|shield|one_way|building-3d/.test(l.id)) return gl.setLayoutProperty(l.id, "visibility", "none");
          if (l.type === "symbol" && /name/.test(JSON.stringify(l.layout?.["text-field"]))) gl.setLayoutProperty(l.id, "text-field", ["case", ["!=", latin("name_en"), ""], latin("name_en"), latin("name:latin")]);
          if (l.type === "line" && /motorway|trunk|primary|secondary/.test(l.id)) set("line-color", dark ? "#59607a" : /casing/.test(l.id) ? "#ddd5c8" : "#faf3e2");
          else if (dark && l.type === "line") set("line-color", /water/.test(l.id) ? "#17405c" : "#3b455c");
          if (dark && l.type === "background") set("background-color", "#1d2433");
          if (l.type === "fill" && gl.getPaintProperty(l.id, "fill-pattern")) { if (dark) gl.setLayoutProperty(l.id, "visibility", "none"); }
          else if (l.type === "fill" && (dark || l.id === "water")) set("fill-color", dark ? (/water/.test(l.id) ? "#17405c" : /park|wood|grass/.test(l.id) ? "#1f4234" : /building/.test(l.id) ? "#2b3448" : "#222b3d") : "#c5dbe8");
          if (dark && l.type === "symbol") { set("text-color", "#eef1f8"); set("text-halo-color", "#1d2433"); }
        });
        lines.cities(city.trains); lines.start();
      });
      let drawn = false; gl.on("sourcedata", (e) => { if (e.sourceId === "openmaptiles" && e.tile?.hasData()) drawn = true; });
      const ready = () => { if (!drawn) return; gl.off("idle", ready); clearTimeout(late); vector.getContainer().style.opacity = 1; map.removeLayer(plain); };
      gl.on("idle", ready);
    } catch (e) { // No WebGL: the plain image map still works.
      console.warn("Vector map unavailable", e);
      if (vector) { vector._glMap ||= { remove() {} }; map.removeLayer(vector); vector = null; }
      plain.addTo(map);
    }
    window.TRIP_ZOOM(L, map, still, () => (vector && map.hasLayer(vector) ? vector : null));
    keys.forEach(([name, at, side]) => L.marker(at, { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<i class="dot1"></i><div class="spot1 ${side}">${esc(name)}</div>` }), interactive: false, keyboard: false, zIndexOffset: -500 }).addTo(map));
    L.marker(city.view[0], { icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="city1">${esc(city.name)} stays</div>` }), alt: `${city.name} stays` }).addTo(map).on("click", whole);
    map.on("zoomend resize", spread).on("dragstart zoomstart", () => { all = false; });
    const credits = map.attributionControl.getContainer(); map.attributionControl.setPrefix(false); credits.hidden = true;
    $("info").addEventListener("click", () => { credits.hidden = !credits.hidden; $("info").setAttribute("aria-expanded", !credits.hidden); });
  }
  let all = false; // The map shows every place and nobody has moved it since.
  const whole = () => { if (!map) return; map.fitBounds(L.latLngBounds([...shown().map((p) => p.at), ...keys.map(([, at]) => at)]), { paddingTopLeft: [44, 96], paddingBottomRight: [44, 44], animate: false }); all = true; };
  const rank = (id) => (id === chosen ? 2000 : byId[id] === base ? 1500 : byId[id].star ? 1000 : 0);
  function drawPins() {
    if (!map) return;
    const now = new Set([...shown(), ...($("spas").open ? onsen : [])].map((p) => p.id));
    [...places, ...onsen].forEach((p) => {
      if (!now.has(p.id)) { markers[p.id]?.remove(); delete markers[p.id]; return; }
      const icon = L.divIcon({ className: "", iconSize: [0, 0], html: pinHtml(p) });
      if (markers[p.id]) markers[p.id].setIcon(icon);
      else markers[p.id] = L.marker(p.at, { icon }).addTo(map).on("click", () => select(p.id, { scroll: true })).on("mouseover", () => mark(p.id, true)).on("mouseout", () => mark(p.id, false));
      markers[p.id].getElement().setAttribute("aria-label", `${p === base ? "Comparing with this: " : p.star ? "Recommended: " : ""}${p.name}${starRoom(p) ? ` (${starRoom(p)})` : ""}, ${p.type === "spa" ? p.person : usd(p.person)} per person`);
      markers[p.id].setZIndexOffset(rank(p.id));
    });
    spread();
  }
  // Pins that would cover each other move apart by a few pixels.
  function spread() {
    $("map").classList.toggle("far", map.getZoom() < FAR); if (map.getZoom() < FAR) return;
    const list = Object.entries(markers).map(([id, m]) => { const q = map.latLngToContainerPoint(byId[id].at); return { m, x: q.x, y: q.y, x0: q.x, y0: q.y }; }), GAP = 29;
    for (let n = 0; n < 60; n++) {
      let moved = false;
      list.forEach((a, i) => list.slice(i + 1).forEach((b) => {
        let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= GAP) return;
        if (d < .5) { dx = 1; dy = .3; d = 1.04; }
        const push = (GAP - d) / 2 + .1; moved = true; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push;
      }));
      if (!moved) break;
    }
    list.forEach(({ m, x, y, x0, y0 }) => { const el = m.getElement()?.firstElementChild; if (el) el.style.translate = `${Math.round(x - x0)}px ${Math.round(y - y0)}px`; });
  }
  const mark = (id, on) => { markers[id]?.getElement()?.firstElementChild?.classList.toggle("near", on); markers[id]?.setZIndexOffset(on ? 3000 : rank(id)); cardOf(id)?.classList.toggle("near", on); };
  function show(id) {
    if (!map) return;
    if (byId[id].type === "spa") return void map.setView(byId[id].at, 14, { animate: false });
    if (map.getZoom() < FAR || !map.getBounds().intersects(L.latLngBounds(places.map((p) => p.at)))) map.setView(...city.view, { animate: false });
    if (!map.getBounds().pad(-.28).contains(byId[id].at)) map.panTo(byId[id].at, { animate: !still.matches });
  }
  const allOnsen = () => map && map.fitBounds(L.latLngBounds(onsen.map((o) => o.at)), { padding: [90, 90], animate: false });

  // ---------- start ----------
  $("sort").innerHTML = Object.entries(SORTS).map(([id, [name]]) => `<option value="${id}">${name}</option>`).join("");
  $("sort").value = sort; // A browser may restore an older choice.
  $("max").min = LOW; $("max").max = HIGH; $("max").step = STEP; $("max").value = HIGH;
  $("onsen").innerHTML = onsen.map(spaHtml).join(""); $("lot").innerHTML = lot();
  $("intro").innerHTML = `<b>${esc(city.dates)}, ${city.nights} nights.</b> Prices are for all ${city.nights} nights, checked ${esc(city.checked)}. They include tax${places.some((p) => p.airbnb) ? ", except Airbnb prices, which are before any tax added at checkout" : ""}.${city.intro ? ` ${city.intro}` : ""}`;
  $("stars").innerHTML = `<b>Recommended</b>${places.filter((p) => p.star).map((p) => `<button type="button" data-go="${p.id}">${svg(STAR)}${esc(p.name)}${starRoom(p) ? `, ${esc(starRoom(p))}` : ""}</button>`).join("")}`;
  // The onsen are on the map, in its key and in its buttons only while their section is open. It is closed at the start of each visit.
  const drawKey = () => { const spas = $("spas").open;
  $("keybox").innerHTML = `${[...types, ...(spas ? ["spa"] : [])].map((id) => `<span class="${id}"><i>${icon(id)}</i>${id === "spa" ? "Private onsen" : KINDS[id][0]}</span>`).join("")}${base ? `<span class="${base.type} base"><i>${glyph(base)}</i>${esc(base.name)}</span>` : ""}${places.some((p) => p.airbnb) ? "<small>Airbnb pins are approximate.</small>" : ""}`;
  $("jump").innerHTML = `<button type="button" data-area="city">${esc(city.name)}</button>${spas ? `<button type="button" data-area="onsen">All ${onsen.length} onsen</button>` : ""}`; };
  $("spas").hidden = !onsen.length; $("spasum").textContent = `Private onsen in the room (${onsen.length})`;
  $("how").innerHTML = city.how || `<b>${OWN}:</b> ${lone ? "a hotel room for 2" : "a hotel room or a whole apartment for 2"}, two bookings. <b>All 4 share one:</b> a whole home, one booking. No place here is shared with strangers.`;
  $("help").innerHTML = [...city.help, city.beds].map((t) => `<p>${t}</p>`).join("");
  document.title = `${city.name} Stays, Japan 2027`;

  const saved = Object.fromEntries(location.hash.slice(1).split("&").map((x) => x.split("=")));
  picked = [...new Set((saved.compare || "").split(","))].filter((id) => byId[id]); if (base && picked.length) picked = [...new Set([base.id, ...picked])]; picked = picked.length > (base ? 1 : 0) ? picked.slice(0, MOST) : []; if (byId[saved.stay]) { chosen = saved.stay; if (byId[chosen].type === "spa") $("spas").open = true; else open.add(chosen); }
  const small = matchMedia("(max-width: 820px)"); // The list is under the map, without a bar.
  small.addEventListener("change", window.TRIP_SPLIT({ app: $("app"), bar: $("split"), stacked: small, still, first: () => (small.matches ? 38 : 50), moving: () => map?.invalidateSize(false), moved: () => { if (chosen) show(chosen); else if (all) whole(); } }));
  drawKey();
  try { startMap(); } catch (e) { console.warn("Map unavailable", e); map = null; $("map").replaceChildren(); $("nomap").textContent = "The map could not load"; $("nomap").hidden = false; }
  new ResizeObserver(() => $("app").style.setProperty("--barh", `${$("bar").offsetHeight}px`)).observe($("bar"));
  readCuts(); saveCuts(); draw(); drawCuts(); whole(); if (chosen) { cardOf(chosen).classList.add("on"); bringUp(chosen); show(chosen); }

  const any = () => { max = HIGH; versus.clear(); $("max").value = HIGH; filter(); };
  $("max").addEventListener("input", (e) => { max = +e.target.value; filter(); });
  $("max").addEventListener("change", () => { whole(); $("panel").scrollTop = 0; });
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-type], [data-versus], [data-open], [data-vs], [data-clear], [data-compare], [data-go], [data-area], [data-any]"); if (!t) return;
    const d = t.dataset;
    if (d.type) { type = d.type; filter(); address(); whole(); $("panel").scrollTop = 0; }
    else if (d.versus) { if (!versus.delete(d.versus)) versus.add(d.versus); filter(); whole(); $("panel").scrollTop = 0; document.querySelector(`[data-versus="${d.versus}"]`).focus(); }
    else if (d.go) { if (!fits(byId[d.go])) { type = "all"; any(); address(); } select(d.go, { scroll: true }); }
    else if (d.area) (d.area === "city" ? whole : allOnsen)();
    else if ("any" in d) { any(); whole(); }
    else if (d.open) { if (getSelection().isCollapsed) select(d.open); }
    else if (d.vs) { if (base && !("out" in d)) compareBase(d.vs); else togglePick(d.vs); }
    else if ("clear" in d) { picked = []; syncPicks(); }
    else openCompare();
  });
  $("list").addEventListener("change", (e) => { const id = e.target.dataset.cut, on = e.target.checked; if (!id) return; undone = null; const key = `${here}/${id}`; setCuts((list) => (on ? [...list, key] : list.filter((k) => k !== key))); });
  $("spas").addEventListener("toggle", () => { const on = $("spas").open, spa = byId[chosen]?.type === "spa"; if (!on && spa) { chosen = null; address(); cardOf(onsen[0].id).parentElement.querySelectorAll(".on").forEach((x) => x.classList.remove("on")); } drawKey(); drawPins(); if (!on) whole(); });
  $("cutcopy").addEventListener("click", copyCuts);
  $("cutclear").addEventListener("click", () => { setCuts((list) => { undone = list; return []; }); if (undone.length) $("cutundo").focus(); });
  $("cutundo").addEventListener("click", () => { const back = undone; undone = null; setCuts((list) => [...back, ...list]); $("cutcopy").focus(); });
  $("cutclose").addEventListener("click", () => { undone = null; drawCuts(); });
  addEventListener("storage", (e) => { if (e.key === CUT || e.key === null) { readCuts(); drawCuts(); } });
  addEventListener("pageshow", (e) => { if (e.persisted) { readCuts(); drawCuts(); } });
  $("sort").addEventListener("change", (e) => { sort = e.target.value; draw(); $("panel").scrollTop = 0; });
  $("content").addEventListener("mouseover", (e) => { const id = e.target.closest("[data-id]")?.dataset.id; document.querySelectorAll(".spin.near").forEach((x) => x.classList.remove("near")); if (id) markers[id]?.getElement()?.firstElementChild?.classList.add("near"); });
  $("content").addEventListener("mouseleave", () => document.querySelectorAll(".spin.near").forEach((x) => x.classList.remove("near")));
  // The box closes only when the press and the release are both outside it, so selecting text never closes it.
  const box = $("compare"); let from = null;
  box.addEventListener("pointerdown", (e) => { from = e.target; });
  box.addEventListener("click", (e) => { if (e.target === box && from === box) box.close(); });
  $("cmpadd").addEventListener("change", (e) => { if (e.target.value) compareBase(e.target.value); });
  $("cmpclose").addEventListener("click", () => box.close());
})();
