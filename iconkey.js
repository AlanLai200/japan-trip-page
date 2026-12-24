// Temporary: the "Icons" button and its legend, to judge the icon set. To remove it, delete this file and its line in index.html. Nothing else depends on it.
(() => {
  const K = window.TRIP_KINDS, CITY = "#1159c0";
  const SEE = "#6b4fc9", DO = "#b8307f";
  // icon, color, word, what you do there, examples
  const KINDS = [
    ["Sightseeing", [
      ["torii", SEE, "Temple or shrine", "Visit a temple or shrine", "Senso-ji, Fushimi Inari"],
      ["binoculars", SEE, "View from above", "Go up and look over the city", "Shibuya Sky, Tsutenkaku"],
      ["park", SEE, "Nature", "Walk in a park, a forest or by the water", "Bamboo Grove, Minoh Falls"],
      ["museum", SEE, "Museum", "See an exhibition", "Hakone Open-Air Museum, Ghibli Museum"],
      ["photo_camera", SEE, "Sightseeing", "Look around and take photos", "Shibuya Crossing, Osaka Castle"]]],
    ["Do", [
      ["attractions", DO, "Theme park", "Go on rides", "Tokyo DisneySea, Ikoma Sanjo"],
      ["sports_motorsports", DO, "Go-karts", "Drive a kart on the street", "Street Kart"],
      ["brush", DO, "Workshop", "Make something yourself", "Cup Noodles Museum"],
      ["emoji_food_beverage", DO, "Culture", "Try an old Japanese custom", "Tea ceremony, kimono, calligraphy"],
      ["pets", DO, "Animals", "Meet or watch animals", "Moffu, Osaka Aquarium Kaiyukan"],
      ["theater_comedy", DO, "Show", "Sit down and watch", "Osaka Sumo Shinsekai, Samurai Restaurant"],
      ["sports_esports", DO, "Games", "Play arcade games, sports or challenges", "GiGO, Round1"],
      ["hot_tub", DO, "Hot spring", "Take a bath", "Hakone Yuryo"],
      ["auto_awesome", DO, "Digital art", "Walk through rooms of light", "teamLab Planets, teamLab Borderless"],
      ["sail_boat", DO, "Boat ride", "Ride for the view", "Lake Ashi Pirate Ship"],
      ["gondola_lift", DO, "Cable car", "Hanging cabin over the mountain", "Hakone Ropeway, Mt Fuji Panoramic Ropeway"],
      ["train", DO, "Mountain train", "Ride a small train up the slope", "Animal Cable Cars at Ikoma"]]],
    ["Food and drinks", [
      ["ramen_dining", "#c4560a", "Restaurant", "Sit down for a meal", "Gyukatsu Motomura, Kirby Café"],
      ["kebab_dining", "#b56a00", "Snack", "Street food and quick bites", "Tsukiji, Kuromon Market"],
      ["icecream", "#c2417c", "Dessert", "Sweets, matcha and coffee", "Naruto Taiyaki, Marion Crepes"],
      ["sports_bar", "#9b2c4a", "Bar", "Have a drink", "Golden Gai, Kiyamachi"]]],
    ["Shops, nights and hotels", [
      ["shopping_bag", "#0f7f86", "Shop", "Go shopping", "Den Den Town, GINZA SIX. Well-known shops show their own logo"],
      ["music_note", "#8a6400", "Nightlife", "Go to a club", "WOMB, WARP Shinjuku"],
      ["hotel", "#3560c4", "Stay", "The area of your hotel", "Shinjuku, Namba"]]]
  ];
  const RIDES = [["directions_walk", "Walk", "Go on foot"], ["train", "Train", "Train, subway or bullet train"], ["bus_side", "Bus", "City bus or highway bus"], ["taxi_side", "Taxi", "Booked in the Uber app"], ["sail_boat", "Boat", "Lake Ashi Pirate Ship"], ["gondola_lift", "Cable car", "Hanging cabin over the mountain"], ["plane_side", "Plane", "Flights to and from Japan"]];
  const SIGNS = [["star", "Star", "Must do"], ["confirmation_number", "Ticket", "Needs a booking"], ["event_available", "In the schedule", "This place is already on a day"], ["currency_yen", "Yen", "What it costs to enter"], ["schedule", "Clock", "Opening hours"], ["language", "Website", "Opens the official site"], ["place", "Map pin", "Opens Google Maps"], ["route", "Route", "Opens the way there in Google Maps"], ["map", "Map", "Shows it on the map of this page"], ["info", "Note", "Something to know, such as closing times"], ["landscape", "Mt. Fuji side", "The side of the train with the view, always with these words"], ["wb_twilight", "Sun", "Sunrise and sunset"]];
  const style = document.createElement("style");
  style.textContent = `
    #iconbtn { position: fixed; z-index: 16; left: calc(66px + env(safe-area-inset-left)); bottom: max(18px, calc(env(safe-area-inset-bottom) + 6px)); height: 44px; padding: 0 15px; border-radius: 22px; background: var(--solid); color: #fff; font-size: 15px; font-weight: 600; box-shadow: 0 4px 16px rgb(0 0 0 / .22); }
    @media (max-width: 559px) { #iconbtn { left: auto; right: 10px; bottom: calc(var(--foot, 14px) + 4px); height: 46px; padding: 0 10px; font-size: 14px; } }
    @media (max-width: 559px) and (max-height: 640px) { #iconbtn { bottom: calc(var(--foot) + 2px); } }
    #iconkey { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: none; color: var(--ink); overflow: clip; } #iconkey::backdrop { background: rgb(0 0 0 / .35); }
    #iconkey header button { width: 40px; height: 40px; border-radius: 50%; background: var(--fill); text-align: center; font-size: 24px; line-height: 36px; }
    #iconlist { flex: 1; overflow-y: auto; padding: 0 16px calc(24px + env(safe-area-inset-bottom)); overscroll-behavior: contain; outline: none; } #iconlist h3 { margin: 20px 4px 8px; font-size: 17px; } #iconlist h3:first-child { margin-top: 4px; }
    #iconlist ul { margin: 0; padding: 0; list-style: none; border-radius: 14px; overflow: hidden; background: var(--card); } #iconlist li { display: grid; grid-template-columns: 30px 22px minmax(0, 1fr); gap: 0 12px; align-items: center; padding: 9px 14px; } #iconlist li + li { border-top: .5px solid var(--line); } #iconlist li.one { grid-template-columns: 30px minmax(0, 1fr); }
    #iconlist .disc { box-sizing: border-box; width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: #fff; border: 2px solid ${CITY}; box-shadow: 0 1px 5px rgb(0 0 0 / .3); } #iconlist .disc .glyph { width: 18px; height: 18px; margin: 0; fill: var(--tint) !important; }
    #iconlist li > .glyph { width: 22px; height: 22px; margin: 0; justify-self: center; } #iconlist b { display: block; font-size: 16px; font-weight: 600; line-height: 1.3; } #iconlist span { display: block; font-size: 14px; line-height: 1.35; } #iconlist small { display: block; font-size: 13.5px; line-height: 1.35; color: var(--soft); }`;
  document.head.append(style);
  const button = Object.assign(document.createElement("button"), { id: "iconbtn", type: "button", textContent: "Icons" }), box = Object.assign(document.createElement("dialog"), { id: "iconkey" });
  button.setAttribute("aria-haspopup", "dialog"); box.setAttribute("aria-label", "Icons");
  const one = (tint) => ([icon, word, does]) => `<li class="one">${K.svg(icon, tint)}<div><b>${word}</b><span>${does}</span></div></li>`;
  box.innerHTML = `<div class="sheet"><header><h2>Icons</h2><button type="button" aria-label="Close">&times;</button></header><div id="iconlist" tabindex="-1">${KINDS.map(([name, list]) => `<h3>${name}</h3><ul>${list.map(([icon, tint, word, does, such]) => `<li><i class="disc">${K.svg(icon, tint)}</i>${K.svg(icon, tint)}<div><b>${word}</b><span>${does}</span><small>${such}</small></div></li>`).join("")}</ul>`).join("")}<h3>Rides</h3><ul>${RIDES.map(one(CITY)).join("")}</ul><h3>Buttons and signs</h3><ul>${SIGNS.map(one("var(--key)")).join("")}</ul></div></div>`;
  document.getElementById("theme").after(button); document.body.append(box);
  button.addEventListener("click", () => { box.showModal(); document.getElementById("iconlist").focus({ preventScroll: true }); });
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("header button")) box.close(); });
  // The page itself must not react to arrow keys and swipes made in the legend.
  ["keydown", "touchstart", "touchmove", "touchend", "wheel"].forEach((type) => box.addEventListener(type, (e) => e.stopPropagation(), { passive: true }));
  addEventListener("popstate", () => { if (box.open) box.close(); });
})();
