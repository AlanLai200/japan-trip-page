// What a place or stop is: one icon from icons.js, one word and one color. A new place needs its id in one of these lists.
window.TRIP_KINDS = (() => {
  const ICONS = window.TRIP_ICONS;
  const KINDS = [
    ["ramen_dining", "Food", "#d9620a", "kirby-cafe kirby-osaka pokemon-cafe disney-popcorn gyoza-lou maisen marion totti yokocho omoide tsukiji nishiki kuromon dotonbori azabujuban kichijoji pontocho kiyamachi lunch-area tenjinbashi daimaru takashimaya ameyoko"],
    ["local_bar", "Nightlife", "#a13d86", "golden-gai womb atom harlem vizel celavi warp zerotokyo octagon nonbei amerikamura hozenji"],
    ["photo_camera", "Sight", "#6b4fc9", "hachiko center-gai meiji-barrels godzilla cat-display shibuya-crossing kabukiza nakamise kabukicho shinjuku-night togetsukyo sannenzaka ninenzaka hanamikoji shirakawa yasaka-pagoda suirokaku kimono-forest naramachi nakazakicho shinsekai osaka-castle hoshi-buranko kobe-harbor aoyama azabudai omotesando"],
    ["torii", "Shrine", "#cc2f27", "togo hanazono meiji-jingu meiji-gate meiji-otorii meiji-hall kanda-myojin inari nonomiya nishiki-tenmangu yasaka namba-yasaka kasuga sumiyoshi"],
    ["temple_buddhist", "Temple", "#95601a", "hongwanji zojoji sensoji tenryuji kiyomizu tofukuji sekihoji jojakkoji horinji higashi-honganji rokkakudo bukkoji kenninji kodaiji hozanji koshindo ginkakuji nanzenji todaiji nigatsudo kofukuji katsuoji shitennoji"],
    ["shopping_bag", "Shopping", "#c2356b", "uniqlo gentle-monster muji onitsuka itoya dover mitsukoshi loft lucua daiso gbl kith tower donki one-piece-base mugi-shibuya mugi-harajuku mugi-tokyo mugi-ikebukuro mugi-odaiba mugi-umeda mugi-abeno mugi-kyoto jump-parco jump-solamachi jump-tokyo jump-dome jump-ikebukuro jump-yokohama jump-lucua jump-hep jump-daimaru jump-tennoji ginza ginza-six takeshita cat-street parco miyashita kappabashi ikspiari akihabara pokemon nintendo pokemon-skytree pokemon-shibuya pokemon-dx pokemon-osaka nintendo-tokyo nintendo-osaka kirby-shop capcom sega godzilla-store jojo teramachi shinkyogoku shinsaibashi doguyasuji denden grand-front kimono"],
    ["location_city", "View", "#19789f", "mag8 tocho tokyo-tower skytree shibuya-sky umeda-sky tsutenkaku harukas kyoto-tower chureito fuji-ropeway yotsutsuji ikoma-view"],
    ["park", "Park", "#2b8344", "miya-roof meiji-garden gyoen hamarikyu yoyogi sumida-park ueno-park oishi-park oshino inokashira bamboo okochi kameyama shoseien maruyama kamo-river philosophers-path nara-park minoh-falls"],
    ["palette", "Museum", "#0f8577", "meiji-museum teamlab nezu ghibli miyako-odori"],
    ["attractions", "Fun", "#b8307f", "moffu capyba-asakusa capyba-hikifune cappiness-oshiage cappiness-shinjuku capyneko samurai-show ninja-house sumo-osaka noa mipig disneysea fantasy-springs soaring journey harbor-show toy-story tower-terror flying-tower chain-tower cycle-monorail ikoma-cars gion-area round1 arcade ikoma kaiyukan monkey-park"],
    ["train", "Station", "#5b6577", "kawaguchiko shinagawa kyoto-station nara-station minoh-station shin-osaka shinjuku shibuya shijo namba haneda dulles keikyu-haneda"]
  ];
  // The wording of a stop says more than its place: dinner at a station is food.
  const WORDS = [
    [/^(check|leave|drop|back|pick up|rest|slow start)/i, "hotel"], [/bullet train/i, "train"], [/\bbus\b/i, "directions_bus"], [/coffee/i, "local_cafe"], [/tea ceremony/i, "emoji_food_beverage"],
    [/shopping/i, "shopping_bag"], [/free evening/i, "explore"], [/dinner|lunch|breakfast|skewers/i, "ramen_dining"], [/night out/i, "local_bar"]
  ];
  const of = {}, color = { hotel: "#3560c4", flight_land: "#5b6577", flight_takeoff: "#5b6577", directions_bus: "#5b6577", local_cafe: "#85553a", emoji_food_beverage: "#2b8344", explore: "#6b4fc9" };
  KINDS.forEach(([name, word, tint, ids]) => { color[name] = tint; ids.split(" ").forEach((id) => { of[id] = [name, word]; }); });
  const svg = (name) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" style="--tint:${color[name] || "currentColor"}"><path d="${ICONS[name]}"/></svg>`;
  return {
    svg,
    place: (id) => { const [name, word] = of[id] || ["place", "Place"]; return { icon: svg(name), word }; },
    stop: (s) => svg(s.icon || WORDS.find(([w]) => w.test(s.title))?.[1] || (of[s.place] || ["place"])[0])
  };
})();
