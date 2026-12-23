// What we do at a place or stop: See, Do, Shop, Eat & Drink or Stay, each with one icon from icons.js and one color. Trains, buses and flights keep their own icon.
// A new place needs its id in one of these lists. A stop shows the kind of its place, unless it has a "kind" of its own.
window.TRIP_KINDS = (() => {
  const ICONS = window.TRIP_ICONS;
  const KINDS = {
    see: ["photo_camera", "See", "#6b4fc9", "hachiko center-gai meiji-barrels godzilla cat-display shibuya-crossing kabukiza nakamise kabukicho togetsukyo sannenzaka ninenzaka hanamikoji shirakawa yasaka-pagoda suirokaku kimono-forest naramachi nakazakicho shinsekai osaka-castle hoshi-buranko kobe-harbor aoyama azabudai omotesando hozenji togo hanazono meiji-jingu meiji-gate meiji-otorii meiji-hall kanda-myojin inari nonomiya nishiki-tenmangu yasaka namba-yasaka kasuga sumiyoshi hongwanji zojoji sensoji tenryuji kiyomizu tofukuji sekihoji jojakkoji horinji higashi-honganji rokkakudo bukkoji kenninji kodaiji hozanji koshindo ginkakuji nanzenji todaiji nigatsudo kofukuji katsuoji shitennoji mag8 tocho tokyo-tower skytree shibuya-sky umeda-sky tsutenkaku harukas kyoto-tower chureito yotsutsuji ikoma-view miya-roof meiji-garden gyoen hamarikyu yoyogi sumida-park ueno-park oishi-park oshino inokashira bamboo okochi kameyama shoseien maruyama kamo-river philosophers-path nara-park minoh-falls meiji-museum nezu"],
    do: ["attractions", "Do", "#b8307f", "teamlab ghibli moffu capyba-asakusa capyba-hikifune cappiness-oshiage cappiness-shinjuku capyneko samurai-show ninja-house sumo-osaka noa mipig disneysea fantasy-springs soaring journey harbor-show toy-story tower-terror flying-tower chain-tower cycle-monorail ikoma-cars gion-area round1 arcade ikoma kaiyukan monkey-park kimono fuji-ropeway miyako-odori"],
    shop: ["shopping_bag", "Shop", "#0f7f86", "uniqlo gentle-monster muji onitsuka itoya dover mitsukoshi loft lucua daiso gbl kith tower donki one-piece-base mugi-shibuya mugi-harajuku mugi-tokyo mugi-ikebukuro mugi-odaiba mugi-umeda mugi-abeno mugi-kyoto jump-parco jump-solamachi jump-tokyo jump-dome jump-ikebukuro jump-yokohama jump-lucua jump-hep jump-daimaru jump-tennoji ginza ginza-six takeshita cat-street parco miyashita kappabashi ikspiari akihabara pokemon nintendo pokemon-skytree pokemon-shibuya pokemon-dx pokemon-osaka nintendo-tokyo nintendo-osaka kirby-shop capcom sega godzilla-store jojo teramachi shinkyogoku lunch-area shinsaibashi doguyasuji denden grand-front tenjinbashi"],
    eat: ["ramen_dining", "Eat & Drink", "#c4560a", "shinjuku-night kirby-cafe kirby-osaka pokemon-cafe disney-popcorn gyoza-lou maisen marion totti yokocho omoide tsukiji nishiki kuromon dotonbori azabujuban kichijoji pontocho kiyamachi daimaru takashimaya ameyoko golden-gai womb atom harlem vizel celavi warp zerotokyo octagon nonbei amerikamura"],
    stay: ["hotel", "Stay", "#3560c4", "shinjuku shibuya shijo namba"],
    train: ["train", "Train", "#5b6577", "kawaguchiko shinagawa kyoto-station nara-station minoh-station shin-osaka keikyu-haneda"],
    bus: ["directions_bus", "Bus", "#5b6577", ""],
    flight: ["flight", "Flight", "#5b6577", "haneda dulles"]
  };
  const of = {}, color = {};
  Object.entries(KINDS).forEach(([key, [name, , tint, ids]]) => { color[name] = tint; ids.split(" ").forEach((id) => { of[id] = key; }); });
  const svg = (name) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" style="--tint:${color[name] || "currentColor"}"><path d="${ICONS[name]}"/></svg>`;
  const kind = (key) => { const [name, word] = KINDS[key] || ["place", "Place"]; return { key, icon: svg(name), word }; };
  return { svg, place: (id) => kind(of[id]), stop: (s) => { const k = kind(s.kind || of[s.place]); return `<span class="does" title="${k.word === "Eat & Drink" ? "Eat &amp; Drink" : k.word}">${k.icon}</span>`; } };
})();
