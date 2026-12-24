// What it costs one adult to enter a place, shown in "Good to know": "Free", "¥500", "From ¥500", or "Paid entry" when no official price was found. The second value is a note.
// Checked 2026-12-23. Streets, markets, shops and restaurants are not listed. money.js adds the dollars. A stop can have its own line instead: "cost" in the data files.
window.TRIP_PRICES = {
  // Tokyo
  gyoen: "¥500", tocho: "Free", hanazono: "Free", hamarikyu: "¥300", hongwanji: "Free", teamlab: "From ¥3,400", "teamlab-planets": "From ¥3,800", "tokyo-tower": ["¥1,500", "Main Deck"], zojoji: ["Free", "the mausoleum is paid"],
  "meiji-jingu": ["Free", "Inner Garden ¥500"], "meiji-garden": "¥500", "meiji-museum": "¥1,000", togo: "Free", moffu: "¥4,000", "cappiness-oshiage": "¥4,000", "cappiness-shinjuku": "¥4,000", capyneko: "¥3,850", "capyba-asakusa": "¥2,300", "capyba-hikifune": "¥2,300", mipig: "From ¥3,300",
  "shibuya-sky": ["¥3,400", "online, after 3:00 PM"], mag8: "Paid entry", nezu: "From ¥1,400", yoyogi: "Free", sensoji: "Free", "asakusa-shrine": "Free", "asakusa-terrace": "Free", "kanda-myojin": "Free", skytree: ["From ¥1,800", "only for the tower, the mall is free"], "tembo-deck": "From ¥1,800", "tembo-both": "From ¥3,000", tnm: "¥1,000", ghibli: "¥1,000", inokashira: "Free",
  "samurai-show": "From ¥7,000", calligraphy: "Paid entry", "street-kart": "Paid entry", disneysea: ["¥10,900", "for Tuesday, April 20"],
  womb: "Paid entry", atom: "From ¥1,900", harlem: "Paid entry", vizel: "From ¥1,000", celavi: "From ¥2,000", warp: "From ¥1,800", zerotokyo: "Paid entry", octagon: "From ¥1,000",
  // Hakone and Mt Fuji
  "hakone-shrine": "Free", "ashi-cruise": ["¥1,700", "covered by the Hakone Freepass"], "hakone-ropeway": ["¥2,000", "covered by the Hakone Freepass"], "open-air": "¥2,000", "gora-park": "¥650", "hakone-yuryo": ["¥11,400", "for a private room, two hours"], chureito: "Free", "oishi-park": "Free", oshino: "Free", "fuji-ropeway": ["¥1,200", "round trip"],
  // Kyoto
  "monkey-park": "Paid entry", tenryuji: ["¥500", "garden, ¥300 more for the buildings"], nonomiya: "Free", okochi: "Paid entry", jojakkoji: "¥600", sekihoji: "Paid entry", horinji: "Free", inari: "Free", tofukuji: "¥600", kinkakuji: "¥500", "nijo-castle": "¥1,300", sanjusangendo: "¥600", "nintendo-museum": "¥3,300", kiyomizu: "¥500", maikoya: ["From ¥5,000", "kimono and tea ceremony"],
  "kyoto-tower": "¥1,000", "higashi-honganji": "Free", shoseien: "Paid entry", rokkakudo: "Free", bukkoji: "Free", "nishiki-tenmangu": "Free", yasaka: "Free", maruyama: "Free", kenninji: "¥1,000", kodaiji: "¥800", "yasaka-pagoda": "Paid entry", koshindo: "Free", "miyako-odori": "Paid entry", ginkakuji: "¥1,000", nanzenji: "From ¥600",
  // Osaka, Nara and Minoh
  "zauo-namba": ["About ¥4,000", "per person for dinner"], "namba-yasaka": "Free", "ebisu-tower": "¥1,000", "river-cruise": "¥2,000", tenmangu: "Free", kaiyukan: ["From ¥2,800", "it changes by day"], sumiyoshi: "Free", "osaka-castle": ["¥1,200", "main tower, the park is free"], "umeda-sky": "¥2,000", "ninja-house": "Paid entry", round1: ["Paid entry", "by sport or time"], "hoshi-buranko": "Free",
  "nara-park": "Free", todaiji: "¥800", nigatsudo: "Free", kasuga: ["Free", "inner area ¥700"], kofukuji: ["Free", "the treasure hall is paid"], ikoma: ["Free", "each ride has its own price"], hozanji: "Free", "flying-tower": "¥600", "cycle-monorail": "¥600", "eagle-fly": "¥500", "splash-boat": "¥700",
  "cup-noodles": ["Free", "¥500 to make your own cup"], katsuoji: "¥500", "minoh-falls": "Free",
  shitennoji: ["¥500", "central temple, garden ¥300 more"], tsutenkaku: ["¥1,600", "slide ¥1,100 more"], billiken: ["¥1,600", "with the tower"], harukas: "¥2,200", "sumo-osaka": "¥12,000", "spa-world": ["From ¥1,500", "¥2,700 with the pool on weekends and holidays"], "new-star": "", shateki: ""
};
