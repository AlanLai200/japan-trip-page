// What we do at a place or stop: Sightseeing, Do, Shop, Restaurant, Bar, Snack, Dessert, Nightlife or Stay, each with one icon from icons.js and one color. Trains, buses and flights keep their own icon.
// Sightseeing and Do have an icon for each activity: [icon, word, color, places, group]. The filters use the group.
// A new place needs its id in one of these lists. A stop shows the kind of its place, unless it has a "kind" of its own.
window.TRIP_KINDS = (() => {
  const ICONS = window.TRIP_ICONS;
  const KINDS = {
    see: ["photo_camera", "Sightseeing", "#6b4fc9", "hachiko center-gai meiji-barrels godzilla cat-display shibuya-crossing kabukiza nakamise kabukicho togetsukyo sannenzaka ninenzaka hanamikoji shirakawa suirokaku kimono-forest naramachi nakazakicho shinsekai janjan billiken dotonbori glico shop-signs nijo-castle yanaka honcho-fuji lawson-fuji gora yumoto-street kamakura osaka-castle kobe-harbor aoyama azabudai hozenji", "Sightseeing"],
    shrine: ["torii", "Temple or shrine", "#6b4fc9", "meiji-jingu meiji-gate meiji-otorii meiji-hall togo hanazono kanda-myojin sensoji sensoji-hall hozomon kaminarimon pagoda asakusa-shrine omikuji incense hongwanji zojoji hakone-shrine red-gate inari tenmangu nonomiya nishiki-tenmangu yasaka tenryuji kiyomizu tofukuji sekihoji jojakkoji horinji higashi-honganji rokkakudo bukkoji kenninji kodaiji koshindo yasaka-pagoda ginkakuji kinkakuji nanzenji sanjusangendo namba-yasaka sumiyoshi shitennoji katsuoji kasuga todaiji nigatsudo kofukuji hozanji", "Sightseeing"],
    view: ["binoculars", "View from above", "#6b4fc9", "shibuya-sky mag8 miya-roof tocho tokyo-tower skytree tembo-deck tembo-both asakusa-terrace chureito kyoto-tower yotsutsuji umeda-sky ebisu-tower tsutenkaku harukas ikoma-view hiraoka-slide tempozan-wheel", "Sightseeing"],
    nature: ["park", "Nature", "#6b4fc9", "meiji-garden yoyogi gyoen hamarikyu inokashira sumida-park ueno-park owakudani gora-park fuji-trip oishi-park oshino bamboo okochi kameyama shoseien maruyama kamo-river philosophers-path nara-park minoh-falls hoshi-buranko", "Sightseeing"],
    museum: ["museum", "Museum", "#6b4fc9", "ghibli meiji-museum nezu tnm open-air nintendo-museum", "Sightseeing"],
    kart: ["sports_motorsports", "Go-karts", "#b8307f", "street-kart", "Do"],
    park: ["attractions", "Theme park", "#b8307f", "disneysea usj pokepark fantasy-springs soaring journey toy-story tower-terror ikoma flying-tower chain-tower cycle-monorail eagle-fly splash-boat", "Do"],
    make: ["brush", "Workshop", "#b8307f", "cup-noodles", "Do"],
    culture: ["emoji_food_beverage", "Culture", "#b8307f", "maikoya calligraphy kimono kimono-inari", "Do"],
    animal: ["pets", "Animals", "#b8307f", "moffu capyba-asakusa capyba-hikifune cappiness-oshiage cappiness-shinjuku capyneko mipig monkey-park kaiyukan", "Do"],
    show: ["theater_comedy", "Show", "#b8307f", "samurai-show sumo-osaka miyako-odori harbor-show", "Do"],
    game: ["sports_esports", "Games", "#b8307f", "gigo pachinko new-star shateki arcade round1 noa ninja-house", "Do"],
    bath: ["hot_tub", "Hot spring", "#b8307f", "hakone-yuryo spa-world mod-salon", "Do"],
    art: ["auto_awesome", "Digital art", "#b8307f", "teamlab teamlab-planets", "Do"],
    boat: ["sail_boat", "Boat ride", "#b8307f", "ashi-cruise river-cruise", "Do"],
    lift: ["gondola_lift", "Cable car", "#b8307f", "hakone-ropeway fuji-ropeway", "Do"],
    rail: ["train", "Mountain train", "#b8307f", "ikoma-cars", "Do"],
    shop: ["shopping_bag", "Shop", "#0f7f86", "lalaport-toyosu gundam-base kawaramachi bal opa knot-shibuya knot-omotesando knot-namba kuoe-omotesando kuoe-kyoto kuoe-sanjo knis onitsuka-kyoto donguri takashimaya isetan shimokitazawa ameyoko azabujuban amerikamura orange-street ebisubashi namba-parks donki-dotonbori uniqlo gentle-monster muji onitsuka itoya dover mitsukoshi loft lucua daiso gbl kith tower donki one-piece-base mugi-shibuya mugi-harajuku mugi-tokyo mugi-ikebukuro mugi-odaiba mugi-umeda mugi-abeno mugi-kyoto jump-parco jump-solamachi jump-tokyo jump-dome jump-ikebukuro jump-yokohama jump-lucua jump-hep jump-daimaru jump-tennoji ginza ginza-six takeshita cat-street parco miyashita kappabashi ikspiari akihabara pokemon nintendo pokemon-skytree pokemon-shibuya pokemon-dx pokemon-osaka nintendo-tokyo nintendo-osaka kirby-shop chiikawa ghibli-store sanrio ultraman gashapon snoopy miffy rilakkuma disney-store tomica pop-mart radio-kaikan animate mandarake super-potato gachapon kotobukiya yodobashi pokemon-tokyo-dx pokemon-mega pokemon-tokyo-station capcom sega godzilla-store jojo eva-yumoto teramachi shinkyogoku shinsaibashi doguyasuji tower-knives denden grand-front tenjinbashi"],
// Snack: street food and quick grabs. Dessert: sweets, matcha and coffee. Fast food is a restaurant.
    eat: ["ramen_dining", "Restaurant", "#c4560a", "shinjuku-night kirby-cafe kirby-osaka pokemon-cafe gyoza-lou maisen yokocho omoide kichijoji pontocho motomura-kyoto katsugyu-kyoto motomura-tokyo katsugyu-tokyo motomura-osaka sushimasa katsugyu-osaka didi-grande kushikatsu-daruma zauo-namba fuunji udon-shin sushi-ten hikiniku araiya toritake kanda-matsuya funabashiya sushi-midori inoichi izuu hirokawa mishimatei onikai joroku chitose hidezo ginya sushi-amato sushi-yotsuba tahei jiyuken toki-sushi menchirashi jambo-hanare ginza-sand edw motoyoshi hikiniku-kyoto idaten iroha"],
    bar: ["sports_bar", "Bar", "#9b2c4a", "golden-gai nonbei kiyamachi ura-namba izakaya-toyo"],
    snack: ["kebab_dining", "Snack", "#b56a00", "tsukiji toyosu-market senkyaku-banrai nishiki kuromon takoyaki nakamuraya issenya daimaru inari-stalls miki-keiran nishiki-kai uchida disney-popcorn horai"],
    dessert: ["icecream", "Dessert", "#c2417c", "konnamonja kagetsudo kibidango naruto-taiyaki marion totti gokago sbux-ninenzaka marushima tiramisu nanohana chimoto atelier-matcha chado naniwaya ao-plus age3 tsuboyaki-imo imo-pippi"],
    night: ["music_note", "Nightlife", "#8a6400", "womb atom harlem vizel celavi warp zerotokyo octagon"],
    stay: ["hotel", "Stay", "#3560c4", "shinjuku shibuya shijo namba"],
    train: ["train", "Train", "#5b6577", "jr-shinjuku odakyu-shinjuku hakone-yumoto kawaguchiko shinagawa kyoto-station nara-station minoh-station ikeda shin-osaka keikyu-haneda kix-station"],
    bus: ["bus_side", "Bus", "#5b6577", ""],
    flight: ["plane_side", "Flight", "#5b6577", "haneda dulles kix"]
  };
  // Shops everyone knows show their own logo instead of the bag: file in logos/brands: [name, where the logo comes from, places].
  const BRANDS = {
    nintendo: ["Nintendo", "https://www.nintendo.com/jp/", "nintendo-tokyo nintendo nintendo-osaka"],
    pokemon: ["Pokémon Center", "https://shop.pokemon.co.jp/", "pokemon pokemon-dx pokemon-osaka pokemon-tokyo-dx pokemon-mega pokemon-tokyo-station pokemon-skytree pokemon-shibuya"],
    "one-piece": ["One Piece", "https://www.mugiwara-store.com/", "one-piece-base mugi-shibuya mugi-harajuku mugi-tokyo mugi-ikebukuro mugi-odaiba mugi-kyoto mugi-umeda mugi-abeno"],
    "jump-shop": ["Jump Shop", "https://jumpshop-benelic.com/", "jump-parco jump-solamachi jump-tokyo jump-dome jump-ikebukuro jump-yokohama jump-lucua jump-hep jump-daimaru jump-tennoji"],
    uniqlo: ["Uniqlo", "https://commons.wikimedia.org/wiki/File:UNIQLO_logo.svg", "uniqlo"],
    onitsuka: ["Onitsuka Tiger", "https://www.onitsukatiger.com/jp/", "onitsuka onitsuka-kyoto"],
    donki: ["Don Quijote", "https://www.donki.com/", "donki donki-dotonbori"],
    daiso: ["Daiso", "https://jp.daisonet.com/", "daiso"],
    muji: ["Muji", "https://www.muji.com/jp/", "muji"],
    loft: ["Loft", "https://www.loft.co.jp/", "loft"],
    sega: ["SEGA", "https://www.sega.jp/", "sega"],
    disney: ["Disney Store", "https://store.disney.co.jp/", "disney-store"],
    sanrio: ["Sanrio", "https://www.sanrio.co.jp/", "sanrio"],
    chiikawa: ["Chiikawa", "https://chiikawamarket.jp/", "chiikawa"],
    gashapon: ["Gashapon", "https://gashapon.jp/", "gashapon"],
    tomica: ["Takara Tomy", "https://www.takaratomy.co.jp/", "tomica"],
    "pop-mart": ["POP MART", "https://www.popmart.com/", "pop-mart"],
    snoopy: ["Snoopy Town", "https://town.snoopy.co.jp/", "snoopy"],
    kirby: ["Kirby Café", "https://kirbycafe.jp/", "kirby-shop"],
    "tower-records": ["Tower Records", "https://towershibuya.jp/", "tower"],
    "gentle-monster": ["Gentle Monster", "https://www.gentlemonster.com/", "gentle-monster"],
    kith: ["Kith", "https://kith.com/", "kith"],
    itoya: ["Itoya", "https://www.ito-ya.co.jp/", "itoya"],
    dover: ["Dover Street Market", "https://ginza.doverstreetmarket.com/", "dover"],
    knot: ["Knot", "https://en.knot-designs.com/", "knot-shibuya knot-omotesando knot-namba"],
    animate: ["Animate", "https://www.animate.co.jp/", "animate"],
    mandarake: ["Mandarake", "https://www.mandarake.co.jp/", "mandarake"],
    "super-potato": ["Super Potato", "https://www.superpotato.com/", "super-potato"],
    yodobashi: ["Yodobashi Camera", "https://www.yodobashi.com/", "yodobashi"],
    "radio-kaikan": ["Akihabara Radio Kaikan", "https://akihabara-radiokaikan.co.jp/", "radio-kaikan"],
    evangelion: ["Evangelion Store", "https://www.evastore.jp/", "eva-yumoto"]
  };
  const of = {}, color = {}, brand = {};
  Object.entries(BRANDS).forEach(([file, [, , ids]]) => ids.split(" ").forEach((id) => { brand[id] = `<img class="glyph logo" src="logos/brands/${file}.png" alt="">`; }));
  Object.entries(KINDS).forEach(([key, [name, , tint, ids]]) => { if (!["boat", "lift", "rail"].includes(key)) color[name] = tint; ids.split(" ").forEach((id) => { of[id] = key; }); });
  const svg = (name, tint = color[name]) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" style="--tint:${tint || "currentColor"}"><path d="${ICONS[name]}"/></svg>`;
  const kind = (key) => { const [name, what, tint, , word = what] = KINDS[key] || ["place", "Place"]; return { key, icon: svg(name, tint), word, what }; }; // word: for the filters. what: shown beside the icon.
  const at = (id) => { const k = kind(of[id]); return brand[id] ? { ...k, icon: brand[id] } : k; };
  return { svg, brands: BRANDS, place: at, stop: (s) => { const k = s.kind ? kind(s.kind) : at(s.place); return `<span class="does" title="${k.what}">${k.icon}</span>`; }, stopKind: (s) => kind(s.kind || of[s.place]), all: Object.keys(KINDS).map(kind) };
})();
