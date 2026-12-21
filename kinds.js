// What a place or stop is, shown as one emoji and one word. A new place needs its id in one of these lists.
window.TRIP_KINDS = (() => {
  const KINDS = [
    ["🍜", "Food", "omoide tsukiji nishiki kuromon dotonbori azabujuban kichijoji pontocho kiyamachi lunch-area tenjinbashi daimaru takashimaya ameyoko"],
    ["🍻", "Drinks", "golden-gai nonbei amerikamura hozenji"],
    ["📸", "Sight", "godzilla cat-display shibuya-crossing kabukiza nakamise kabukicho shinjuku-night togetsukyo sannenzaka ninenzaka hanamikoji shirakawa yasaka-pagoda suirokaku kimono-forest gion-area naramachi nakazakicho shinsekai osaka-castle hoshi-buranko kobe-harbor aoyama azabudai omotesando"],
    ["⛩️", "Shrine", "hanazono meiji-jingu kanda-myojin inari nonomiya nishiki-tenmangu yasaka namba-yasaka kasuga sumiyoshi"],
    ["🛕", "Temple", "hongwanji zojoji sensoji tenryuji kiyomizu tofukuji sekihoji jojakkoji horinji higashi-honganji rokkakudo bukkoji kenninji kodaiji koshindo ginkakuji nanzenji todaiji nigatsudo kofukuji katsuoji shitennoji"],
    ["🛍️", "Shopping", "one-piece-base ginza ginza-six takeshita cat-street parco miyashita kappabashi ikspiari akihabara pokemon nintendo teramachi shinkyogoku shinsaibashi doguyasuji denden grand-front kimono"],
    ["🌆", "View", "tocho tokyo-tower skytree shibuya-sky umeda-sky tsutenkaku harukas kyoto-tower chureito fuji-ropeway yotsutsuji"],
    ["🌳", "Park", "gyoen hamarikyu yoyogi sumida-park ueno-park oishi-park oshino inokashira bamboo okochi kameyama shoseien maruyama kamo-river philosophers-path nara-park minoh-falls"],
    ["🎨", "Museum", "teamlab nezu ghibli miyako-odori"],
    ["🎢", "Fun", "disneysea round1 arcade ikoma kaiyukan monkey-park"],
    ["🚉", "Station", "kawaguchiko shinagawa kyoto-station nara-station minoh-station shin-osaka shinjuku shibuya shijo namba"]
  ];
  // The wording of a stop says more than its place: dinner at a station is food.
  const WORDS = [
    [/^(check|leave|drop|back|pick up|slow start)/i, "🏨"], [/bullet train/i, "🚄"], [/^bus/i, "🚌"], [/coffee/i, "☕"], [/tea ceremony/i, "🍵"],
    [/dinner|lunch|breakfast|skewers/i, "🍜"], [/night out/i, "🍻"], [/shopping/i, "🛍️"]
  ];
  const of = {};
  KINDS.forEach(([emoji, word, ids]) => ids.split(" ").forEach((id) => { of[id] = [emoji, word]; }));
  return { place: (id) => of[id] || ["📍", "Place"], stop: (s) => s.emoji || WORDS.find(([w]) => w.test(s.title))?.[1] || (of[s.place] || ["📍"])[0] };
})();
