// What we do at a place or stop: Sightseeing, Do, Shop, Restaurant, Bar, Snack, Dessert, Nightlife or Stay, each with one icon from icons.js and one color. Trains, buses and flights keep their own icon.
// Sightseeing and Do have an icon for each activity: [icon, word, color, places, group]. The filters use the group.
// A new place needs its id in one of these lists. A stop shows the kind of its place, unless it has a "kind" of its own.
window.TRIP_KINDS = (() => {
  const ICONS = window.TRIP_ICONS;
  const KINDS = {
    see: ["photo_camera", "Sightseeing", "#6b4fc9", "hachiko center-gai meiji-barrels godzilla cat-display shibuya-crossing kabukiza nakamise kabukicho togetsukyo sannenzaka ninenzaka hanamikoji shirakawa suirokaku kimono-forest naramachi nakazakicho shinsekai janjan billiken dotonbori nijo-castle yanaka gora yumoto-street kamakura osaka-castle kobe-harbor aoyama azabudai hozenji", "Sightseeing"],
    shrine: ["torii", "Temple or shrine", "#6b4fc9", "meiji-jingu meiji-gate meiji-otorii meiji-hall togo hanazono kanda-myojin sensoji sensoji-hall hozomon kaminarimon pagoda asakusa-shrine omikuji incense hongwanji zojoji hakone-shrine red-gate inari nonomiya nishiki-tenmangu yasaka tenryuji kiyomizu tofukuji sekihoji jojakkoji horinji higashi-honganji rokkakudo bukkoji kenninji kodaiji koshindo yasaka-pagoda ginkakuji kinkakuji nanzenji sanjusangendo namba-yasaka sumiyoshi shitennoji katsuoji kasuga todaiji nigatsudo kofukuji hozanji", "Sightseeing"],
    view: ["binoculars", "View from above", "#6b4fc9", "shibuya-sky mag8 miya-roof tocho tokyo-tower skytree tembo-deck tembo-both asakusa-terrace chureito kyoto-tower yotsutsuji umeda-sky tsutenkaku harukas ikoma-view", "Sightseeing"],
    nature: ["park", "Nature", "#6b4fc9", "meiji-garden yoyogi gyoen hamarikyu inokashira sumida-park ueno-park owakudani gora-park fuji-trip oishi-park oshino bamboo okochi kameyama shoseien maruyama kamo-river philosophers-path nara-park minoh-falls hoshi-buranko", "Sightseeing"],
    museum: ["museum", "Museum", "#6b4fc9", "ghibli meiji-museum nezu tnm open-air nintendo-museum", "Sightseeing"],
    park: ["attractions", "Theme park", "#b8307f", "disneysea fantasy-springs soaring journey toy-story tower-terror ikoma flying-tower chain-tower cycle-monorail eagle-fly splash-boat", "Do"],
    make: ["brush", "Workshop", "#b8307f", "cup-noodles", "Do"],
    culture: ["emoji_food_beverage", "Culture", "#b8307f", "maikoya calligraphy kimono kimono-inari", "Do"],
    animal: ["pets", "Animals", "#b8307f", "moffu capyba-asakusa capyba-hikifune cappiness-oshiage cappiness-shinjuku capyneko mipig monkey-park kaiyukan", "Do"],
    show: ["theater_comedy", "Show", "#b8307f", "samurai-show sumo-osaka miyako-odori harbor-show", "Do"],
    game: ["sports_esports", "Games", "#b8307f", "gigo pachinko new-star shateki arcade round1 noa ninja-house", "Do"],
    bath: ["hot_tub", "Hot spring", "#b8307f", "hakone-yuryo spa-world", "Do"],
    art: ["auto_awesome", "Digital art", "#b8307f", "teamlab teamlab-planets", "Do"],
    boat: ["sail_boat", "Boat ride", "#b8307f", "ashi-cruise", "Do"],
    lift: ["gondola_lift", "Cable car", "#b8307f", "hakone-ropeway fuji-ropeway", "Do"],
    rail: ["train", "Mountain train", "#b8307f", "ikoma-cars", "Do"],
    shop: ["shopping_bag", "Shop", "#0f7f86", "lalaport-toyosu gundam-base kawaramachi bal opa knot-shibuya knot-omotesando knot-namba kuoe-omotesando kuoe-kyoto kuoe-sanjo knis onitsuka-kyoto donguri takashimaya isetan shimokitazawa ameyoko azabujuban amerikamura uniqlo gentle-monster muji onitsuka itoya dover mitsukoshi loft lucua daiso gbl kith tower donki one-piece-base mugi-shibuya mugi-harajuku mugi-tokyo mugi-ikebukuro mugi-odaiba mugi-umeda mugi-abeno mugi-kyoto jump-parco jump-solamachi jump-tokyo jump-dome jump-ikebukuro jump-yokohama jump-lucua jump-hep jump-daimaru jump-tennoji ginza ginza-six takeshita cat-street parco miyashita kappabashi ikspiari akihabara pokemon nintendo pokemon-skytree pokemon-shibuya pokemon-dx pokemon-osaka nintendo-tokyo nintendo-osaka kirby-shop chiikawa ghibli-store sanrio ultraman gashapon snoopy miffy rilakkuma disney-store tomica pop-mart radio-kaikan animate mandarake super-potato gachapon kotobukiya yodobashi pokemon-tokyo-dx pokemon-mega pokemon-tokyo-station capcom sega godzilla-store jojo eva-yumoto teramachi shinkyogoku shinsaibashi doguyasuji denden grand-front tenjinbashi"],
// Snack: street food and quick grabs. Dessert: sweets, matcha and coffee. Fast food is a restaurant.
    eat: ["ramen_dining", "Restaurant", "#c4560a", "shinjuku-night kirby-cafe kirby-osaka pokemon-cafe gyoza-lou maisen yokocho omoide kichijoji pontocho motomura-kyoto katsugyu-kyoto motomura-tokyo katsugyu-tokyo motomura-osaka katsugyu-osaka didi-grande kushikatsu-daruma"],
    bar: ["sports_bar", "Bar", "#9b2c4a", "golden-gai nonbei kiyamachi"],
    snack: ["kebab_dining", "Snack", "#b56a00", "tsukiji toyosu-market senkyaku-banrai nishiki kuromon daimaru inari-stalls miki-keiran nishiki-kai uchida disney-popcorn"],
    dessert: ["icecream", "Dessert", "#c2417c", "konnamonja kagetsudo kibidango naruto-taiyaki marion totti gokago sbux-ninenzaka marushima tiramisu nanohana chimoto atelier-matcha chado"],
    night: ["music_note", "Nightlife", "#8a6400", "womb atom harlem vizel celavi warp zerotokyo octagon"],
    stay: ["hotel", "Stay", "#3560c4", "shinjuku shibuya shijo namba"],
    train: ["train", "Train", "#5b6577", "odakyu-shinjuku hakone-yumoto kawaguchiko shinagawa kyoto-station nara-station minoh-station ikeda shin-osaka keikyu-haneda"],
    bus: ["bus_side", "Bus", "#5b6577", ""],
    flight: ["plane_side", "Flight", "#5b6577", "haneda dulles"]
  };
  const of = {}, color = {};
  Object.entries(KINDS).forEach(([key, [name, , tint, ids]]) => { if (!["boat", "lift", "rail"].includes(key)) color[name] = tint; ids.split(" ").forEach((id) => { of[id] = key; }); });
  const svg = (name, tint = color[name]) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" style="--tint:${tint || "currentColor"}"><path d="${ICONS[name]}"/></svg>`;
  const kind = (key) => { const [name, what, tint, , word = what] = KINDS[key] || ["place", "Place"]; return { key, icon: svg(name, tint), word, what }; }; // word: for the filters. what: shown beside the icon.
  return { svg, place: (id) => kind(of[id]), stop: (s) => { const k = kind(s.kind || of[s.place]); return `<span class="does" title="${k.what}">${k.icon}</span>`; }, stopKind: (s) => kind(s.kind || of[s.place]), all: Object.keys(KINDS).map(kind) };
})();
