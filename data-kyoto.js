// The Kyoto plan. Edit this file to change the trip; the design lives in style.css and app.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
//
// order: position in the trip. color: the color of this stay. hero: the place whose photo tops the day.
// route: replaces the city names of a day. cell: replaces the city name in the calendar. sun: [{ name, at, zone }] replaces the city for sunrise and sunset.
// focus: false keeps the map on the whole day. Without it, a day with a long trip zooms in to the part around its hero place. focus: 3 zooms in to its first three stops.
// alert: one line shown at the top of a day. travel: [from, to] city ids on a day with two cities. A day can use places from any city.
// places: every spot once, with its real position [latitude, longitude]. "ja" is the name in Japanese.
//   about: one short line. story: the longer description.
//   area: the part of the city it is in. It files the place under an area on the Activities page. One area is one neighborhood you can see in one go, so two that are far apart are never joined.
//   hours: opening hours from the official site or a dated source, such as "11:00 AM to 9:00 PM". Leave it out when unsure. flagship: true only when the brand itself says so.
//   errand: true on a place that is only a step of a stop, so Activities does not list it.
//   card: { color, logo?, text?, sub? } a logo or a name on its own color, for a place without a free photo of its own. It links to the site.
// days > stops: what happens, in order. "place" points to a key in places.
//   start: on a day, the way out of the hotel in the morning, with place, time, departs: true and next. It has no row of its own: its way is the first line, marked "Leave", and the hotel is a small house on the map.
//   finish: on a day, the hotel at night, with time, place, title and short. It has no row either: the way of the last stop leads to it.
//   show: true on a stop shows its photos under its tiles. set: "5:20 PM" on a stop shows that time beside its ticket on the closed row; { set: true } on a step makes the step stand out.
//   kind: what you do at a stop when it is not what its place is for: "see", "do", "shop", "eat", "stay", "train", "bus" or "flight" (kinds.js).
//   next: how to get to the following stop. mode is "walk", "train", "bus", "taxi" or "plane".
//   A next leg can have leave: when to go. The page shows it as the end of the stop. Without it, the end is the next time minus the travel time.
//     how is one line behind the arrow; leave it out when there is nothing to add. walk says if you could walk it instead. way: replaces "from → to". name: replaces "Train" or "Plane".
//   title: the event in 1 to 5 words, naming the place. It must fit one line on a phone. where: the part of town, shown inside the row. short: the place name on the stop slider, 12 letters at most, also used for "from → to". end: a set end time, when leave or the next time does not give the right one.
//   zone: a note after the time, such as "Japan time". departs: true for a stop that is only a leaving time, so it gets no end. once: true for a last stop that is one moment, so it gets no dash.
//   fixed: true for a stop with a set time (timed ticket, train, flight). The stop before it shows "Leave by".
//   steps: [[from, to, what, note, place], ...] a short timeline inside a stop. Without a place key a step shows the stop's own place. A step that returns to an earlier place draws the way back. The 7th value false leaves out the star.
//   guide: a drawing from guides.js, such as "haneda".
//   A photo has r, its width divided by its height. Up to three stand side by side in their own shape, so pick ones that show the whole place.
//   photos: ["place", "place:1", ...] other photo sets than the stop's own place. The number picks one photo, counted from 0. Places can have it too.
//   eat: ["Before 7:15 AM", "Eat before the bus"] a line above the stop. Only for a morning that starts before breakfast places open. No meal gets a line of its own.
//   more: text behind "More". Only with a reason, such as a second choice. site: the website, on a place; it becomes a button.
//   story: "" on a stop hides the longer text of its place. Otherwise it shows below the detail, unless the stop has steps or things to do.
//   undecided: true marks the stop and gives it a dashed pin.
//   todo: [[place key, one line, optional website, true for optional], ...] things to do inside a stop, in tiles of three to a row. Give 2, 3, 5 or 6. With 2 or 5, a last tile of the same size opens the rest of the area. Only real choices, nothing to fill a row.
//     A place more than 25 meters from the stop gets a dot on the map: blue for must do, violet for the rest.
//   groups: [["Go up the tower", 2, "One line"], ...] splits the things to do under headings: the heading, how many of them in order, and a line if it needs one. all: true shows six things to do without the "See all" tile.
//   extra: [[place key, "40 min", one line], ...] shown under "If there is time".
//   note: what must not be missed at a stop, such as closing times. Each one is a callout. detail: everything else, in one or two sentences.
//   price: on a stop, what its row shows instead of the price of its place (prices.js). "" for none, false hides it in the panel too.
//   vital: one line that must not be forgotten, such as the seat with the view. Shown in amber at the top.
// lists: one Activities page and one Food page per city. They gather every place of the days by themselves; items adds the places that are in no day.
//   A place with food: ["Katsu", ...] is on the Food page, every other one on the Activities page, never on both. The types are listed in app.js.
//   branches: [[name, [latitude, longitude], hours, near], ...] on a place that is a chain: one entry per city, only the shops near the plan.
//   An item has place, optional text, near (lines saying which day it fits, with the walk or ride from there) and top: true for a must do.
//   areas: the order of the areas. Every place's area must be in it.
(window.TRIP_CITIES = window.TRIP_CITIES || []).push({
  id: "kyoto",
  name: "Kyoto",
  dates: "Apr 22 to 24",
  nights: 2,
  order: 2,
  color: "#17703d",
  at: [35.0037, 135.7605],

  places: {
    "kyoto-station": { name: "Kyoto Station", ja: "京都駅", area: "Kyoto Station", at: [34.98586, 135.75877], about: "Arrival by bullet train.",
      story: "A huge modern station that opened in 1997, with a tall steel and glass hall, a very long open staircase and a free roof garden at the top." },
    "shijo": { name: "Shijo Karasuma", ja: "四条烏丸", area: "Downtown", at: [35.00369, 135.76045], about: "Home base area, with subway and Hankyu trains.",
      story: "The busiest crossing in downtown Kyoto, with department stores, restaurants and two train lines. Nishiki Market and the covered arcades are a short walk east." },
    "monkey-park": { name: "Arashiyama Monkey Park Iwatayama", ja: "嵐山モンキーパークいわたやま", area: "Arashiyama", at: [35.00909, 135.67497], about: "Monkeys roam free at the top of a hill, with a view over the city.",
      story: "More than 100 wild Japanese macaques live on this hill. It is a steep walk of about 20 minutes to the top. There you can feed them from inside a hut and look out over the whole city." },
    "bamboo": { name: "Chikurin no Komichi", ja: "竹林の小径", area: "Arashiyama", at: [35.01682, 135.67229], about: "The Arashiyama bamboo path. Short, and goes fast.",
      story: "The famous Arashiyama bamboo path. It winds between stalks so tall that the light turns green. It is free, always open, and only takes about 10 minutes to walk through." },
    "tenryuji": { name: "Tenryu-ji", ja: "天龍寺", area: "Arashiyama", at: [35.01622, 135.67294], site: "https://www.tenryuji.com/en/", hours: "8:30 AM to 5:00 PM, last entry 4:50 PM", about: "Zen temple with a pond garden, next to the bamboo grove.",
      story: "A large Zen temple from 1339 and a World Heritage Site. The main sight is the pond garden, which uses the hills behind it as a backdrop. The north gate opens right onto the bamboo path." },
    "togetsukyo": { name: "Togetsukyo Bridge", ja: "渡月橋", area: "Arashiyama", at: [35.01287, 135.67776], about: "Wide river, long bridge, hills behind it.",
      story: "The long wooden-railed bridge that Arashiyama is known for. The name means \"moon crossing bridge\". The riverbank is a good place to sit down after the temples." },
    "pontocho": { name: "Pontocho", ja: "先斗町", area: "Downtown", food: ["Restaurants", "Bars"], at: [35.00598, 135.77107], about: "Narrow lantern-lit alley full of restaurants.",
      story: "A lantern-lit alley only a few steps wide, next to the Kamo River. It is packed with restaurants, from simple grilled chicken to formal multi-course dinners." },
    "inari": { name: "Fushimi Inari Taisha", ja: "伏見稲荷大社", area: "Fushimi Inari", at: [34.96717, 135.77335], site: "https://inari.jp/en/", hours: "All day and night", about: "Thousands of red gates up a mountain.",
      story: "The main shrine of Inari, the god of rice and business. Thousands of red gates, each donated by a person or company, cover the path up the mountain. Fox statues stand guard. You can turn back at any point." },
    "kimono": { photos: ["kimono:1"], name: "Kyoto Kimono Rental Okamoto", ja: "京都着物レンタル夢館 岡本 清水店", area: "Higashiyama", at: [34.99621, 135.78162], find: "yukata dress hair", site: "https://www.okamoto-kimono.com/", hours: "9:00 AM to 6:00 PM", about: "The shop near Kiyomizu-dera. From ¥3,278 with tax.",
      story: "Choose a kimono, get dressed and walk around the old lanes in it for the rest of the day. Reservations are free to cancel until 1:00 PM the day before." },
    "kimono-inari": { name: "Kimono shops by Fushimi Inari", area: "Fushimi Inari", at: [34.96862, 135.76973], photos: ["kimono:0"], about: "Rental shops beside the shrine: MOCOMOCO, First and Ookini." },
    "kawaramachi": { name: "Shijo Kawaramachi", ja: "四条河原町", area: "Downtown", at: [35.00372, 135.76895], about: "The main shopping crossing of Kyoto.",
      story: "Department stores, malls and two covered arcades meet at this crossing, right above the last stop of the Hankyu line." },
    "bal": { name: "Kyoto BAL", ja: "京都BAL", area: "Downtown", at: [35.00678, 135.76957], hours: "11:00 AM to 8:00 PM", card: { color: "#1d1d1f", text: "BAL", sub: "Kyoto" }, site: "https://www.bal-bldg.com/kyoto/", about: "Calm fashion mall with a big bookstore in the basement." },
    "opa": { name: "Kawaramachi OPA", ja: "河原町オーパ", area: "Downtown", at: [35.0045, 135.76877], hours: "11:00 AM to 9:00 PM", site: "https://www.opa-club.com/kawaramachi", about: "Fashion mall with many small shops." },
    "onitsuka-kyoto": { name: "Onitsuka Tiger Kyoto", ja: "オニツカタイガー 京都", area: "Downtown", at: [35.0045, 135.76877], find: "shoes sneakers", card: { color: "#8a6b00", text: "Onitsuka Tiger", sub: "Kyoto" }, hours: "11:00 AM to 9:00 PM", about: "Sneakers, in Kawaramachi OPA, 1st floor. No embroidery here, that is Ginza only." },
    "kuoe-kyoto": { name: "Kuoe Kyoto", ja: "京都市中京区永楽町224", area: "Downtown", at: [35.00798, 135.7668], find: "watch flagship", card: { color: "#3d3a35", text: "KUOE", sub: "Kyoto" }, hours: "11:00 AM to 5:30 PM, closed Tuesdays", about: "Classic watches from a small Kyoto brand. The flagship store.", site: "https://kuoe-en.com/retailers" },
    "kuoe-sanjo": { name: "Kuoe Sanjo", ja: "京都市中京区弁慶石町55", area: "Downtown", at: [35.00878, 135.76669], find: "watch kyoto", card: { color: "#3d3a35", text: "KUOE", sub: "Sanjo" }, hours: "11:00 AM to 5:30 PM, closed Thursdays", about: "Classic watches from a small Kyoto brand, 2nd floor.", site: "https://kuoe-en.com/retailers" },
    "knis": { name: "KNIS Kyoto", ja: "京都市中京区天性寺前町533-1", area: "Downtown", at: [35.00927, 135.76701], find: "watch custom strap", card: { color: "#5a4632", text: "KNIS", sub: "Kyoto" }, hours: "10:00 AM to 6:00 PM", about: "Choose a watch case and strap. Galerie Yamashita Building No. 2, 2nd floor.", site: "https://en.knis-kyoto.com/pages/store" },
    "gokago": { card: { color: "#2f5a3c", text: "GOKAGO", sub: "Matcha" }, name: "GOKAGO", ja: "五香 GOKAGO", area: "Higashiyama", at: [34.99575, 135.7811], food: ["Matcha & Sweets"], find: "matcha latte tea", hours: "10:30 AM to 6:00 PM", about: "Matcha whisked by hand to order, for lattes to take along." },
    "sbux-ninenzaka": { card: { color: "#0b5d45", text: "Starbucks", sub: "Yasaka Chaya" }, name: "Starbucks Ninenzaka Yasaka Chaya", ja: "スターバックス 京都二寧坂ヤサカ茶屋店", area: "Higashiyama", at: [34.99828, 135.78081], food: ["Cafés"], find: "coffee", site: "https://store.starbucks.co.jp/detail-1476/", hours: "8:00 AM to 8:00 PM", about: "Coffee in an old wooden house, with tatami rooms upstairs." },
    "donguri": { name: "Donguri Republic Ninenzaka", ja: "どんぐり共和国 二寧坂店", area: "Higashiyama", at: [34.99856, 135.78044], find: "studio ghibli totoro", card: { color: "#3f7d3a", text: "Donguri Republic", sub: "Ninenzaka" }, about: "Studio Ghibli store with a big Totoro." },
    "miki-keiran": { card: { color: "#8a6410", text: "Miki Keiran", sub: "Rolled omelette" }, name: "Miki Keiran", ja: "三木鶏卵", area: "Downtown", at: [35.00505, 135.76475], food: ["Street Food"], find: "egg tamagoyaki dashimaki", site: "http://mikikeiran.com/", hours: "9:00 AM to 5:00 PM", about: "Rolled omelette with broth, made all day at the stall." },
    "konnamonja": { card: { color: "#7a5236", text: "Konnamonja", sub: "Soy milk donuts" }, name: "Konnamonja", ja: "こんなもんじゃ 錦市場店", area: "Downtown", at: [35.00511, 135.76324], food: ["Street Food", "Matcha & Sweets"], find: "tofu", site: "https://www.kyotofu.co.jp/shoplist/monjya", hours: "10:00 AM to 6:00 PM", about: "Small warm donuts made with soy milk." },
    "nishiki-kai": { card: { color: "#8e2f2a", text: "Kai", sub: "Tako tamago" }, name: "Kai", ja: "櫂 錦市場", area: "Downtown", at: [35.00489, 135.76605], food: ["Street Food"], find: "tako tamago octopus seafood", about: "Tako tamago: a small glazed octopus with a quail egg in its head." },
    "uchida": { card: { color: "#4d6b2c", text: "Uchida", sub: "Kyoto pickles" }, name: "Uchida Tsukemono", ja: "打田漬物 錦小路店", area: "Downtown", at: [35.00505, 135.7638], food: ["Street Food"], find: "pickles", site: "https://www.kyoto-uchida.ne.jp/", hours: "9:30 AM to 6:00 PM", about: "Kyoto pickles, with barrels full of them at the front." },
    "inari-stalls": { card: { color: "#a8381c", text: "Inari stalls", sub: "Street food" }, name: "Food stalls at Fushimi Inari", ja: "伏見稲荷 参道", area: "Fushimi Inari", at: [34.96727, 135.77215], food: ["Street Food"], find: "yatai", about: "Skewers, inari sushi and sweets on the path to the shrine. Most open by about 9:30 AM." },
    "motomura-kyoto": { name: "Gyukatsu Motomura", ja: "牛かつもと村 京都", area: "Downtown", at: [35.00799, 135.7672], food: ["Katsu"], find: "beef cutlet", card: { color: "#7a1f1c", text: "Motomura", sub: "Gyukatsu" }, site: "https://www.gyukatsu-motomura.com/store", hours: "11:00 AM to 10:00 PM, last order 9:30 PM", about: "Beef cutlet, crisp outside and rare inside. You finish each slice on a small hot stone.",
      branches: [["Kyoto Shinkyogoku", [35.00799, 135.7672], "", "Near Shijo Kawaramachi, Thu 22, 8 min walk"], ["Sanjo Kawaramachi", [35.00885, 135.77086], "", "Near Kiyamachi, Fri 23, 4 min walk"]] },
    "katsugyu-kyoto": { name: "Gyukatsu Kyoto Katsugyu", ja: "牛カツ京都勝牛 京都", area: "Downtown", at: [35.00699, 135.771], food: ["Katsu"], find: "beef cutlet", photo: "katsugyu", site: "https://gyukatsu-kyotokatsugyu.com/store", about: "Beef cutlet with rice, soup and several dips.",
      branches: [["Pontocho", [35.00699, 135.771], "11:00 AM to 10:30 PM, last order 10:00 PM", "Near Pontocho, Thu 22, 1 min walk"], ["Teramachi Kyogoku", [35.00544, 135.76693], "10:00 AM to 10:30 PM, last order 10:00 PM", "Near Shijo Kawaramachi, Thu 22, 5 min walk"], ["Gion Yasaka", [35.00227, 135.7776], "10:30 AM to 10:00 PM, last order 9:30 PM", "Near Yasaka Shrine, Fri 23, 3 min walk"]] },
    "kinkakuji": { name: "Kinkaku-ji", ja: "金閣寺", area: "Farther out", at: [35.03952, 135.72953], find: "golden pavilion rokuon-ji", site: "https://www.shokoku-ji.jp/en/kinkakuji/", hours: "9:00 AM to 5:00 PM", about: "The Golden Pavilion, covered in gold leaf, beside a pond. ¥500." },
    "nijo-castle": { name: "Nijo Castle", ja: "二条城", area: "Nijo", at: [35.0140, 135.74853], find: "nijojo ninomaru", site: "https://nijo-jocastle.city.kyoto.lg.jp/?lang=en", hours: "8:45 AM to 5:00 PM, last entry 4:00 PM", about: "Castle of the shoguns, with painted rooms and floors that chirp. ¥1,300 with the Ninomaru Palace." },
    "sanjusangendo": { name: "Sanjusangendo", ja: "三十三間堂", area: "Kyoto Station", at: [34.98792, 135.77171], find: "rengeo-in", site: "https://www.sanjusangendo.jp/", hours: "8:30 AM to 5:00 PM, last entry 4:30 PM", about: "A 120-meter wooden hall with 1,001 golden statues of Kannon. ¥600." },
    "nintendo-museum": { name: "Nintendo Museum", ja: "ニンテンドーミュージアム", area: "Farther out", at: [34.89256, 135.7842], find: "uji mario", site: "https://museum.nintendo.com/en/index.html", hours: "10:00 AM to 8:00 PM, closed Tuesdays", about: "The history of Nintendo, with giant controllers to play on. In Uji, ¥3,300." },
    "nishiki": { name: "Nishiki Market", ja: "錦市場", area: "Downtown", food: ["Street Food"], at: [35.00502, 135.76557], about: "Covered food street with snacks and small restaurants.",
      story: "A narrow covered market about five blocks long, called \"Kyoto's kitchen\". More than 100 shops sell skewers, pickles, sweets, seafood and knives. Eat at the stall, not while walking." },
    "kiyomizu": { name: "Kiyomizu-dera", ja: "清水寺", area: "Higashiyama", at: [34.9943, 135.78444], site: "https://www.kiyomizudera.or.jp/en/", hours: "6:00 AM to about 6:00 PM", about: "Hillside temple with a huge wooden stage.",
      story: "A hillside temple founded in 778 and a World Heritage Site. Its wooden stage stands 13 meters above the slope on giant pillars, with a view over Kyoto. Below it is a small waterfall people drink from for luck." },
    "sannenzaka": { name: "Sannenzaka and Ninenzaka", ja: "三年坂・二年坂", area: "Higashiyama", at: [34.99634, 135.78088], about: "Old stone lanes with shops and cafes.",
      story: "Two sloping stone lanes below Kiyomizu-dera, lined with old wooden houses. They now hold tea houses, sweet shops and pottery shops. The Yasaka Pagoda is just around the corner." },
    "ninenzaka": { name: "Ninenzaka", ja: "二年坂", area: "Higashiyama", at: [34.99845, 135.78084], about: "The lower of the two old lanes." },
    "hanamikoji": { name: "Hanamikoji, Gion", ja: "花見小路", area: "Gion", at: [35.00162, 135.77513], about: "Wooden teahouses along the main Gion street. No photos on the private side alleys.",
      story: "The main street of Gion, the old geisha district, lined with dark wooden teahouses. Around dusk you may see a geiko or maiko on the way to work. Photos are not allowed on the private side alleys." },
    "shirakawa": { name: "Gion Shirakawa", ja: "祇園白川", area: "Gion", at: [35.00558, 135.7745], about: "Willows, a small bridge and old houses on the water.",
      story: "A quiet canal in the north of Gion with willow trees, stone paving and old teahouses right on the water. Many people find it the prettiest corner of Gion, above all after dark." },
    "kiyamachi": { name: "Kiyamachi", ja: "木屋町", area: "Downtown", food: ["Restaurants", "Bars"], at: [35.00636, 135.77052], about: "Bars and izakaya along a small canal.",
      story: "A street along the narrow Takase canal, one block from Pontocho. It is livelier and more casual, with izakaya, bars and late-night food." },
    "maikoya": { name: "MAIKOYA Gion Kiyomizu", ja: "京都市東山区轆轤町100", area: "Gion", at: [34.99763, 135.7741], card: { color: "#6b2f4a", text: "MAIKOYA", sub: "Kimono and tea" }, find: "tea ceremony kimono matcha", site: "https://mai-ko.com/tour/kimono-tea-ceremony-gion-kiyomizu-at-the-registered-cultural-property/", about: "Kimono and tea ceremony in a historic wooden townhouse, about 90 minutes. From ¥5,000.",
      story: "Staff help you choose and put on a kimono. Then a host shows each step of the tea ceremony in English, and you whisk your own matcha and eat a small sweet. You keep the kimono on until 6:00 PM." },
    "yotsutsuji": { name: "Yotsutsuji viewpoint", ja: "四ツ辻", area: "Fushimi Inari", at: [34.96909, 135.78142], about: "City view partway up the Inari mountain." },
    "tofukuji": { name: "Tofuku-ji", ja: "東福寺", area: "Tofuku-ji", at: [34.97717, 135.77458], about: "Large Zen temple with a wooden bridge over a valley." },
    "sekihoji": { name: "Sekiho-ji", ja: "石峰寺", area: "Fushimi Inari", at: [34.96472, 135.77486], about: "Small quiet temple with a red gate." },
    "okochi": { name: "Okochi Sanso villa", ja: "大河内山荘", area: "Arashiyama", at: [35.01663, 135.66959], about: "Film star's hillside garden at the end of the bamboo grove.",
      story: "The hillside villa of a silent-film star, with gardens and views over Kyoto and the river gorge. The ticket includes a cup of matcha." },
    "nonomiya": { name: "Nonomiya Shrine", ja: "野宮神社", area: "Arashiyama", at: [35.01776, 135.67417], about: "Tiny shrine inside the bamboo." },
    "jojakkoji": { name: "Jojakko-ji", ja: "常寂光寺", area: "Arashiyama", at: [35.01969, 135.66865], site: "https://jojakko-ji.or.jp/", hours: "9:00 AM to 5:00 PM, last entry 4:30 PM", about: "Hillside temple with a pagoda and fewer people. ¥600." },
    "horinji": { name: "Horin-ji", ja: "法輪寺", area: "Arashiyama", at: [35.01, 135.67721], about: "Temple terrace above the river." },
    "kimono-forest": { name: "Kimono Forest", ja: "キモノフォレスト", area: "Arashiyama", at: [35.01529, 135.67845], about: "Pillars of kimono fabric at the tram station, lit after dark." },
    "kameyama": { name: "Arashiyama Park, Kameyama", ja: "嵐山公園 亀山地区", area: "Arashiyama", at: [35.01487, 135.6711], about: "Free park with a view into the river gorge." },
    "kyoto-tower": { name: "Kyoto Tower", ja: "京都タワー", area: "Kyoto Station", at: [34.98755, 135.75933], about: "Viewing deck across from the station." },
    "higashi-honganji": { name: "Higashi Hongan-ji", ja: "東本願寺", area: "Kyoto Station", at: [34.99123, 135.75839], about: "One of the largest wooden halls in Japan." },
    "shoseien": { name: "Shosei-en garden", ja: "渉成園", area: "Kyoto Station", at: [34.99135, 135.763], about: "Quiet pond garden near the station." },
    "rokkakudo": { name: "Rokkaku-do", ja: "六角堂", area: "Downtown", at: [35.00763, 135.76035], about: "Six-sided temple hidden between office buildings." },
    "bukkoji": { name: "Bukko-ji", ja: "佛光寺", area: "Downtown", at: [35.00091, 135.76227], about: "Calm temple yard close to Shijo." },
    "daimaru": { name: "Daimaru food hall", ja: "大丸京都店", area: "Downtown", food: ["Food Halls"], at: [35.00437, 135.7619], about: "Department store basement full of food.",
      story: "The basement is a whole floor of bento, sushi, sweets and pastries. Ready-made food is often marked down near closing time." },
    "takashimaya": { name: "Takashimaya Kyoto", ja: "京都髙島屋", area: "Downtown", at: [35.00307, 135.76843], hours: "10:30 AM to 8:00 PM", site: "https://www.takashimaya.co.jp/kyoto/", about: "Department store with a big basement food floor.",
      story: "A department store at Shijo Kawaramachi with a big basement food floor. Nintendo Kyoto is in the same complex." },
    "pokemon": { name: "Pokémon Center Kyoto", ja: "ポケモンセンターキョウト", area: "Downtown", at: [35.00337, 135.75837], hours: "10:00 AM to 8:00 PM", about: "Kyoto-only goods, in SUINA Muromachi, 2nd floor.",
      story: "Official Pokémon store with Kyoto-only goods. In SUINA Muromachi, 2nd floor. 10:00 AM to 8:00 PM." },
    "nintendo": { name: "Nintendo Kyoto", area: "Downtown", at: [35.00341, 135.76804], hours: "10:00 AM to 8:00 PM", about: "At Takashimaya, 7th floor.",
      story: "Nintendo's own store, with Mario, Zelda, Animal Crossing and Splatoon goods, and games to try. At Takashimaya. 10:00 AM to 8:00 PM." },
    "mugi-kyoto": { name: "Mugiwara Store Kyoto", ja: "麦わらストア MINI 京都", area: "Downtown", at: [35.00531, 135.76901], find: "one piece straw hat luffy kiddy land", card: { color: "#a8431f", text: "Mugiwara Store", sub: "Kyoto" }, hours: "11:00 AM to 9:00 PM", about: "Small One Piece store in Kiddy Land, 1st floor.", site: "https://www.mugiwara-store.com/store/626/" },
    "teramachi": { name: "Teramachi Arcade", ja: "寺町通", area: "Downtown", at: [35.00616, 135.76694], about: "Covered shopping street.",
      story: "A long covered shopping street with clothes, tea, incense, books and snacks. It runs side by side with Shinkyogoku." },
    "shinkyogoku": { name: "Shinkyogoku arcade", ja: "新京極通", area: "Downtown", at: [35.00621, 135.76732], about: "Covered shopping street next to Teramachi.",
      story: "A covered arcade with souvenirs, game centers, cheap food and a few tiny temples squeezed between the shops." },
    "nishiki-tenmangu": { name: "Nishiki Tenmangu", ja: "錦天満宮", area: "Downtown", at: [35.00506, 135.76742], about: "Small lantern-lit shrine at the end of Nishiki Market." },
    "yasaka": { name: "Yasaka Shrine", ja: "八坂神社", area: "Gion", at: [35.0036, 135.77826], about: "Rows of lanterns. Grounds open 24 hours.",
      story: "The big red shrine at the east end of Shijo street. Rows of paper lanterns on its stage light up at night. Free, and the grounds are open 24 hours." },
    "maruyama": { name: "Maruyama Park", ja: "円山公園", area: "Gion", at: [35.00376, 135.78148], about: "Park with ponds, right behind Yasaka Shrine." },
    "kenninji": { name: "Kennin-ji", ja: "建仁寺", area: "Gion", at: [35.00026, 135.77374], site: "https://www.kenninji.jp/", hours: "10:00 AM to 5:00 PM, last entry 4:30 PM", about: "Old Zen temple at the end of Hanamikoji. ¥1,000." },
    "kodaiji": { name: "Kodai-ji", ja: "高台寺", area: "Higashiyama", at: [35.0003, 135.7806], site: "https://www.kodaiji.com/e_index.html", hours: "9:00 AM to 5:30 PM, last entry 5:00 PM", about: "Temple with gardens just off Ninenzaka. ¥800." },
    "yasaka-pagoda": { name: "Yasaka no To", ja: "八坂の塔", area: "Higashiyama", at: [34.99849, 135.77932], about: "The five-story pagoda from the postcards." },
    "koshindo": { name: "Yasaka Koshin-do", ja: "八坂庚申堂", area: "Higashiyama", at: [34.99837, 135.77876], about: "Little temple covered in colorful cloth balls." },
    "kamo-river": { name: "Kamo River bank", ja: "鴨川", area: "Downtown", at: [35.00382, 135.7715], about: "Where people sit by the water in the evening.",
      story: "The wide river through the middle of Kyoto, with paths on both banks. In the evening people sit along the water with drinks and food." },
    "arcade": { name: "Game centers", area: "Downtown", at: [35.00716, 135.76739], about: "GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi.",
      story: "Claw machines, rhythm games and photo booths over several floors. GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi." },
    "miyako-odori": { name: "Gion Kobu Kaburenjo", ja: "祇園甲部歌舞練場", area: "Gion", at: [35.00162, 135.77557], about: "The theater for Miyako Odori.",
      story: "Gion's geiko and maiko perform this spring dance show every April, with live music and bright stage sets. It has run since 1872." },
    "philosophers-path": { name: "Philosopher's Path", ja: "哲学の道", area: "Ginkaku-ji", at: [35.02158, 135.79468], about: "Canal-side walk under trees.",
      story: "A stone path of about 2 km along a small canal, lined with cherry trees. It is named after a philosopher who walked it every day. Small cafes and temples sit along the way." },
    "ginkakuji": { name: "Ginkaku-ji", ja: "銀閣寺", area: "Ginkaku-ji", at: [35.0269, 135.79837], about: "Silver Pavilion with a raked sand garden.",
      story: "The \"Silver Pavilion\", which was never covered in silver. It has a raked sand garden with a tall sand cone, and a mossy path up the hill with a view." },
    "nanzenji": { name: "Nanzen-ji", ja: "南禅寺", area: "Nanzen-ji", at: [35.01153, 135.79272], about: "Large temple with a huge gate.",
      story: "One of Kyoto's most important Zen temples, below the eastern hills. You can climb its giant wooden gate for a view of the city." },
    "suirokaku": { name: "Suirokaku", ja: "水路閣", area: "Nanzen-ji", at: [35.01059, 135.79363], about: "Old brick aqueduct inside the Nanzen-ji grounds.",
      story: "A red brick aqueduct from the 1880s that crosses the Nanzen-ji grounds. Water still runs along the top, and the arches are a favorite photo spot." }
  },

  days: [
    {
      id: "thu22", tab: "Thu 22", title: "Thursday, April 22", theme: "Bullet Train & Arashiyama", brief: "Arashiyama", hero: "bamboo", travel: ["tokyo", "kyoto"],
      start: { time: "7:45 AM", place: "shinjuku", title: "Leave Shinjuku Hotel", where: "Shinjuku", short: "Hotel", photos: [], departs: true,
          next: { mode: "train", min: "35 min", start: "15 min", arrive: "8:20 AM", how: "Yamanote line to Shinagawa",
            ride: [["JR Yamanote Line", "#9ACD32", "Shinjuku", "Shibuya and Shinagawa", "20 min"]], off: "Shinagawa" } },
      stops: [
        { time: "8:30 AM", place: "shinagawa", title: "Bullet Train at Shinagawa", where: "Shinagawa", short: "Shinagawa", departs: true, fixed: true, set: "Seat E", vital: "Mt. Fuji side: sit on the right, seat E.",
          next: { mode: "train", min: "2 h 15 min", how: "Nozomi to Kyoto",
            ride: [["Nozomi Bullet Train", "#6B7480", "Shinagawa", "Hakata", "About 2 h 5 min"]], off: "Kyoto", arrive: "10:45 AM" } },
        { time: "10:45 AM", place: "kyoto-station", title: "Arrive in Kyoto", where: "Kyoto Station", short: "Kyoto", photos: [], story: "",
          next: { mode: "train", min: "15 min", foot: "3 min", arrive: "About 11:00 AM", how: "Subway Karasuma line to Shijo",
            ride: [["Karasuma Line", "#3CB371", "Kyoto", "Kokusaikaikan", "3 min"]], off: "Shijo", walk: "Walkable, but 30 min with bags" } },
        { time: "11:15 AM", place: "shijo", title: "Drop Bags in Shijo", where: "Shijo", short: "Shijo", photos: [],
          todo: [["pokemon", "Kyoto-only Pokémon goods, 3 min from the bags.", "", true]],
          next: { mode: "train", min: "45 min", leave: "12:30 PM", change: "5 min", foot: "19 min", goal: "Monkey Park", arrive: "1:15 PM", how: "Hankyu from Karasuma, change at Katsura, then walk from Arashiyama Station",
            ride: [["Hankyu Kyoto Line", "#21AB36", "Karasuma", "Osaka-Umeda", "5 min"], ["Hankyu Arashiyama Line", "#21AB36", "Katsura", "Arashiyama", "7 min"]], off: "Arashiyama", walk: "Not walkable, over 2 hours" } },
        { time: "1:15 PM", place: "togetsukyo", in: "monkey-park", out: "togetsukyo", title: "Explore Arashiyama", where: "Arashiyama", short: "Arashiyama", photos: [], story: "",
          steps: [["1:15 PM", "2:45 PM", "Monkey Park", "Climb the hill to the monkeys. Last entry is about 4:00 PM", "monkey-park", { min: "15 to 20 min", how: "From the park gate, over the bridge. From the top, 27 min" }], ["3:05 PM", "3:40 PM", "Arashiyama Bamboo", "A short path between tall bamboo", "bamboo", { min: "5 min" }], ["3:45 PM", "4:20 PM", "Tenryu-ji Temple", "Zen temple with a pond garden", "tenryuji", { min: "11 min", how: "Down the main street to the river" }], ["4:35 PM", "5:00 PM", "Togetsukyo Bridge", "Wide river with hills behind it", "togetsukyo"]],
          groups: [["Near the bamboo", 3, "", "bamboo"], ["Near the bridge", 2, "", "togetsukyo"]],
          todo: [
            ["okochi", "Hillside garden and matcha, at the end of the path.", "", true],
            ["nonomiya", "Tiny shrine in the bamboo.", "", true],
            ["jojakkoji", "Hillside temple with a pagoda.", "", true],
            ["kimono-forest", "Pillars of kimono fabric at the tram station.", "", true],
            ["horinji", "Temple terrace above the river.", "", true]
          ],
          next: { mode: "train", min: "35 min", leave: "5:00 PM", start: "9 min", leaves: "the bridge", change: "7 min", arrive: "About 5:35 PM", how: "Hankyu from Arashiyama, change at Katsura, then to the last stop, Kyoto-Kawaramachi",
            ride: [["Hankyu Arashiyama Line", "#21AB36", "Arashiyama", "Katsura", "7 min"], ["Hankyu Kyoto Line", "#21AB36", "Katsura", "Kyoto-Kawaramachi", "11 min"]], off: "Kyoto-Kawaramachi", walk: "Not walkable, over 2 hours" } },
        { time: "5:40 PM", place: "kawaramachi", title: "Shijo Kawaramachi & Pontocho", kind: "shop", where: "Downtown", short: "Kawaramachi", note: "Most shops close at 8:00 PM. Onitsuka Tiger Kyoto and OPA close at 9:00 PM.",
          todo: [
            ["pontocho", "Narrow lantern alley, good for dinner.", "", true],
            ["kamo-river", "Sit by the water in the evening.", "", true],
            ["arcade", "Claw machines and rhythm games.", "", true],
            ["nintendo", "Mario, Zelda and Kirby goods in Takashimaya, 7th floor.", "", true],
            ["takashimaya", "Department store with a big food floor.", "", true],
            ["bal", "Fashion mall and a big bookstore.", "", true],
            ["onitsuka-kyoto", "Sneakers, in OPA, 1st floor. No embroidery.", "", true],
            ["opa", "Fashion mall right at the crossing.", "", true],
            ["mugi-kyoto", "Small One Piece store in Kiddy Land, 1st floor.", "", true],
            ["teramachi", "Covered arcade with food and small shops.", "", true],
            ["nishiki-tenmangu", "Small lantern-lit shrine beside the arcades.", "", true],
            ["shinkyogoku", "Covered arcade with souvenirs and games.", "", true]
          ],
          groups: [["Pontocho and the river", 3], ["Until 8:00 PM", 3], ["Until 9:00 PM", 3], ["Covered arcades", 3]] }
      ]
    },
    {
      id: "fri23", tab: "Fri 23", title: "Friday, April 23", theme: "Old Kyoto in Kimono", brief: "Kimono, Kiyomizu", hero: "kiyomizu",
      start: { time: "9:50 AM", place: "shijo", title: "Leave Shijo Hotel", where: "Shijo", short: "Hotel", photos: [], departs: true,
          next: { mode: "walk", min: "8 min", how: "One street north, then east", walk: "Walkable" } },
      stops: [
        { time: "10:00 AM", place: "nishiki", title: "Nishiki Market", where: "Downtown", short: "Nishiki", note: "Many stalls open between 9:00 AM and 10:00 AM.",
          todo: [
            ["miki-keiran", "Rolled omelette, hot from the pan.", "", true],
            ["konnamonja", "Small warm soy milk donuts.", "", true],
            ["nishiki-kai", "Small octopus with a quail egg inside.", "", true],
            ["uchida", "Kyoto pickles to taste.", "", true],
            ["nishiki-tenmangu", "Lantern-lit shrine at the east end.", "", true]
          ],
          next: { mode: "taxi", min: "15 min", leave: "11:20 AM", how: "Book it in the Uber app. Longer in traffic", walk: "Walkable, 21 min" } },
        { time: "11:40 AM", end: "4:20 PM", place: "maikoya", out: "sannenzaka", title: "Old Kyoto in Kimono", kind: "culture", where: "Higashiyama", short: "Kimono", photos: [], story: "", fixed: true, detail: "Wear the kimono from the tea ceremony until 6:00 PM.",
          steps: [["11:40 AM", "1:10 PM", "Kimono & Tea Ceremony", "Get dressed, then whisk your own matcha at MAIKOYA", "maikoya", { min: "16 min", how: "East and uphill past the shops" }], ["1:25 PM", "2:40 PM", "Kiyomizu Temple", "Big wooden stage over the valley", "kiyomizu", { min: "9 min", how: "Downhill on stone lanes and steps" }], ["2:50 PM", "4:20 PM", "Sannenzaka Streets", "Old stone lanes with tea shops", "sannenzaka"]],
          groups: [["Near Sannenzaka", 6, "", "sannenzaka"]],
          todo: [
            ["gokago", "Matcha latte, whisked by hand."],
            ["yasaka-pagoda", "The five-story pagoda from the postcards.", "", true],
            ["koshindo", "Little temple full of colorful cloth balls.", "", true],
            ["sbux-ninenzaka", "Coffee in an old wooden house.", "", true],
            ["donguri", "Studio Ghibli goods.", "", true],
            ["kodaiji", "Gardens and a bamboo grove.", "", true]
          ],
          next: { mode: "walk", min: "14 min", leave: "4:20 PM", how: "Through Ninenzaka, then north", walk: "Walkable" } },
        { time: "4:35 PM", place: "yasaka", title: "Yasaka Shrine", where: "Gion", short: "Yasaka",
          todo: [["maruyama", "Park with ponds, right behind the shrine.", "", true]],
          next: { mode: "walk", min: "13 min", leave: "5:10 PM", how: "South along Higashioji street", walk: "Walkable" } },
        { time: "5:25 PM", place: "maikoya", title: "Return the Kimono", cost: false, kind: "culture", where: "Higashiyama", short: "Kimono back", photos: [], story: "", fixed: true, note: "MAIKOYA takes it back until 6:00 PM.",
          next: { mode: "walk", min: "8 min", leave: "5:40 PM", how: "North into Gion", walk: "Walkable" } },
        { time: "5:50 PM", place: "hanamikoji", title: "Hanamikoji Street", where: "Gion", short: "Hanamikoji",
          next: { mode: "walk", min: "7 min", leave: "6:10 PM", how: "North across Shijo street", walk: "Walkable" } },
        { time: "6:20 PM", place: "shirakawa", title: "Shirakawa Canal", where: "Gion", short: "Shirakawa",
          next: { mode: "walk", min: "11 min", leave: "6:45 PM", how: "Over the river to Kiyamachi. No walk needed if you eat in Gion", walk: "Walkable" } },
        { time: "7:00 PM", place: "kiyamachi", title: "Kiyamachi Street", where: "Downtown", short: "Kiyamachi",
          todo: [
            ["kamo-river", "Sit by the water in the evening.", "", true],
            ["arcade", "Claw machines and rhythm games.", "", true]
          ] }
      ]
    },
    {
      id: "sat24", tab: "Sat 24", title: "Saturday, April 24", theme: "Fushimi Inari & Osaka", brief: "Fushimi Inari, Dotonbori", hero: "inari", travel: ["kyoto", "osaka"],
      start: { time: "6:20 AM", place: "shijo", title: "Leave Shijo Hotel", where: "Shijo", short: "Hotel", photos: [], departs: true, eat: ["Before 6:20 AM", "Eat a snack, bought Friday"],
          next: { mode: "train", min: "40 min", start: "15 min", foot: "7 min", goal: "the shrine", arrive: "7:00 AM", how: "Keihan line from Gion-Shijo to Fushimi-Inari",
            ride: [["Keihan Main Line", "#5BA094", "Gion-Shijo", "Yodoyabashi", "9 min"]], off: "Fushimi-Inari", walk: "Not walkable, 1 h 10 min" } },
      stops: [
        { time: "7:00 AM", place: "inari", title: "Fushimi Inari Gates", where: "Fushimi", short: "Inari", detail: "Quietest before 8:00 AM.",
          todo: [
            ["yotsutsuji", "City view, 30 to 40 min up through the gates.", "", true],
            ["sekihoji", "Small quiet temple with a red gate.", "", true]
          ],
          next: { mode: "train", min: "40 min", leave: "8:45 AM", start: "7 min", leaves: "the shrine", foot: "15 min", arrive: "9:25 AM", how: "Keihan line from Fushimi-Inari to Gion-Shijo",
            ride: [["Keihan Main Line", "#5BA094", "Fushimi-Inari", "Demachiyanagi", "8 min"]], off: "Gion-Shijo", walk: "Not walkable, 1 hour" } },
        { time: "9:25 AM", place: "shijo", title: "Check Out of Shijo Hotel", where: "Shijo", short: "Shijo", photos: [], detail: "Breakfast, then pack and take the bags.",
          next: { mode: "train", min: "1 h 10 min", leave: "10:15 AM", start: "3 min", change: "8 min", foot: "4 min", arrive: "11:25 AM", how: "Hankyu from Karasuma to Osaka-Umeda, then the Midosuji subway to Namba",
            ride: [["Hankyu Kyoto Line", "#21AB36", "Karasuma", "Osaka-Umeda", "41 min"], ["Midosuji Line", "#E5171F", "Umeda", "Nakamozu", "9 min"]], off: "Namba" } },
        { time: "11:30 AM", end: "6:25 PM", place: "namba", title: "Lunch & Rest in Namba", kind: "eat", where: "Namba", short: "Namba", photos: [], story: "", detail: "Drop the bags at the hotel, then lunch nearby. Check-in is at about 3:00 PM.",
          next: { mode: "walk", min: "5 min", how: "North to the canal", walk: "Walkable" } },
        { time: "6:30 PM", place: "dotonbori", title: "Dotonbori", kind: "eat", where: "", short: "Dotonbori", photos: [], story: "", detail: "Neon signs, street food and the canal at night.",
          todo: [
            ["glico", "The running man over the canal, best from the bridge. New sign opening in spring 2027."],
            ["shop-signs", "The moving crab, a dragon and more along the main street."],
            ["takoyaki", "Hot octopus balls, made in front of you."],
            ["ebisu-tower", "Oval wheel on the front of Don Quijote. Runs until 10:30 PM.", "", true],
            ["river-cruise", "About 20 min past the signs. Last boat 9:00 PM.", "", true],
            ["donki-dotonbori", "Snacks and gifts, open 24 hours.", "", true],
            ["hozenji", "Quiet stone lane with small bars and a moss-covered statue.", "", true],
            ["pachinko", "Noisy ball-drop game hall. Ages 18 and up, bring your passport. Pick the 1 yen machines, about 30 min.", "", true]
          ] }
      ]
    }
  ],

  lists: [
    {
      id: "activities", tab: "Activities", title: "Kyoto Activities", hero: "nanzenji",
      areas: ["Kyoto Station", "Downtown", "Gion", "Higashiyama", "Nanzen-ji", "Ginkaku-ji", "Fushimi Inari", "Tofuku-ji", "Arashiyama", "Nijo", "Farther out"],
      items: [
          { place: "mugi-kyoto", near: ["Near Shijo Kawaramachi, Thu 22, 3 min walk", "Near Nishiki Market, Fri 23, 6 min walk"] },
          { place: "kyoto-tower", near: ["Near the arrival at Kyoto Station, Thu 22, 2 min walk"] },
          { place: "higashi-honganji", near: ["Near the arrival at Kyoto Station, Thu 22, 11 min walk"] },
          { place: "shoseien", near: ["Near the arrival at Kyoto Station, Thu 22, 13 min walk"] },
          { place: "nishiki-tenmangu", near: ["Near Shijo Kawaramachi, Thu 22, 4 min walk", "Near Nishiki Market, Fri 23, 2 min walk"] },
          { place: "rokkakudo", near: ["Near Shijo, Thu 22, 7 min walk", "Near Nishiki Market, Fri 23, 10 min walk", "Near check-out at Shijo, Sat 24, 7 min walk"] },
          { place: "bukkoji", near: ["Near check-out at Shijo, Sat 24, 8 min walk"] },
          { place: "horinji", near: ["Near the Monkey Park, Thu 22, 17 min walk", "Near Togetsukyo Bridge, Thu 22, 7 min walk"] },
          { place: "nonomiya", near: ["Near Chikurin no Komichi, Thu 22, 3 min walk", "Near Tenryu-ji, Thu 22, 5 min walk"] },
          { place: "okochi", text: "5 min from Chikurin no Komichi.", near: ["Near Chikurin no Komichi, Thu 22, 5 min walk", "Near Tenryu-ji, Thu 22, 6 min walk"] },
          { place: "kameyama", near: ["Near Chikurin no Komichi, Thu 22, 6 min walk", "Near Tenryu-ji, Thu 22, 8 min walk", "Near Togetsukyo Bridge, Thu 22, 11 min walk"] },
          { place: "jojakkoji", near: ["Near Chikurin no Komichi, Thu 22, 10 min walk"] },
          { place: "sekihoji", near: ["Near Fushimi Inari, Sat 24, 6 min walk"] },
          { place: "tofukuji", near: ["Near Fushimi Inari, Sat 24, 18 min walk"] },
          { place: "yotsutsuji", near: ["Near Fushimi Inari, Sat 24, 30 to 40 min walk uphill"] },
          { place: "yasaka-pagoda", near: ["Near Kiyomizu-dera, Fri 23, 14 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 5 min walk"] },
          { place: "koshindo", near: ["Near Kiyomizu-dera, Fri 23, 15 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 6 min walk"] },
          { place: "kodaiji", near: ["Near Kiyomizu-dera, Fri 23, 17 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 8 min walk"] },
          { place: "ninenzaka", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "kenninji", near: ["Near Hanamikoji, Fri 23, 4 min walk", "Near MAIKOYA, Fri 23, 5 min walk"] },
          { place: "maruyama", near: ["Near Yasaka Shrine, Fri 23, 5 min walk"] },
          { place: "nanzenji", text: "50 min on foot from Shijo, so take a train or taxi." },
          { place: "suirokaku", text: "Inside Nanzen-ji, 3 min from the main gate." },
          { place: "philosophers-path", text: "17 min on foot from Nanzen-ji." },
          { place: "ginkakuji", text: "At the north end of the Philosopher's Path, 11 min from the middle of it." },
          { place: "miyako-odori", text: "April 1 to 30, at 12:30 PM, 2:30 PM and 4:30 PM. 1 hour. Tickets go on sale January 6, 2027 at 10:00 AM Japan time (January 5, 8:00 PM Eastern). No refunds." },
          { place: "pokemon", near: ["Near Shijo, Thu 22, 3 min walk", "Any evening before 8:00 PM, 3 min walk from Shijo Karasuma"] },
          { place: "nintendo", near: ["Near Shijo Kawaramachi, Thu 22, 1 min walk", "Near Nishiki Market, Fri 23, 5 min walk", "Any evening before 8:00 PM, 9 min walk from Shijo Karasuma"] },
          { place: "takashimaya", near: ["Near Shijo Kawaramachi, Thu 22, 4 min walk", "Any evening before 8:00 PM, 10 min walk from Shijo Karasuma"] },
          { place: "teramachi", near: ["Near Shijo Kawaramachi, Thu 22, 6 min walk", "Near Nishiki Market, Fri 23, 3 min walk", "Any evening before 8:00 PM, 12 min walk from Shijo Karasuma"] },
          { place: "shinkyogoku", near: ["Near Shijo Kawaramachi, Thu 22, 5 min walk", "Near Kiyamachi, Fri 23, 6 min walk", "Any evening before 8:00 PM, 12 min walk from Shijo Karasuma"] },
          { place: "hanamikoji" },
          { place: "shirakawa", near: ["Near Pontocho, Thu 22, 9 min walk"] },
          { place: "kimono-forest", near: ["Near the Monkey Park, Thu 22, 19 min walk", "Near Tenryu-ji, Thu 22, 9 min walk", "Near Togetsukyo Bridge, Thu 22, 5 min walk"] },
          { place: "kamo-river", near: ["Near Pontocho, Thu 22, 5 min walk", "Near Hanamikoji, Fri 23, 8 min walk", "Near Gion Shirakawa, Fri 23, 6 min walk", "Near Kiyamachi, Fri 23, 5 min walk", "Any evening after 8:00 PM, 14 min walk from Shijo Karasuma"] },
          { place: "yasaka", near: ["Near Pontocho, Thu 22, 13 min walk", "Near Hanamikoji, Fri 23, 8 min walk", "Near Gion Shirakawa, Fri 23, 7 min walk", "Any evening after 8:00 PM, 23 min walk from Shijo Karasuma"] },
          { place: "arcade", near: ["Near Pontocho, Thu 22, 7 min walk", "Near Kiyamachi, Fri 23, 7 min walk", "Any evening after 8:00 PM, 14 min walk from Shijo Karasuma"] },
          { place: "bal", near: ["Near Shijo Kawaramachi, Thu 22, 5 min walk"] },
          { place: "opa", near: ["Near Shijo Kawaramachi, Thu 22, 1 min walk"] },
          { place: "onitsuka-kyoto", near: ["Near Shijo Kawaramachi, Thu 22, 1 min walk"] },
          { place: "kuoe-kyoto", near: ["Near Shijo Kawaramachi, Thu 22, 8 min walk"] },
          { place: "kuoe-sanjo", near: ["Near Shijo Kawaramachi, Thu 22, 10 min walk"] },
          { place: "knis", near: ["Near Shijo Kawaramachi, Thu 22, 10 min walk"] },
          { place: "donguri", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "kimono-inari", near: ["Near Fushimi Inari, Sat 24, 6 min walk"] },
          { place: "kimono", near: ["Near Kiyomizu-dera, Fri 23, 9 min walk"] },
          { place: "sanjusangendo", near: ["Near the arrival at Kyoto Station, Thu 22, 20 min walk"] },
          { place: "nijo-castle", near: ["About 2 km from Shijo, by taxi"] },
          { place: "kinkakuji", near: ["About 7 km from Shijo, by taxi"] },
          { place: "nintendo-museum", text: "Entry only with a ticket from a lottery that opens three months ahead. You need a free Nintendo Account." }
      ],
      foot: "Also possible on any evening: the hotel bath."
    },
    {
      id: "food", tab: "Food", title: "Kyoto Food", hero: "nishiki", food: true,
      items: [
          { place: "nishiki", near: ["Near Shijo, Thu 22, 8 min walk", "Near check-out at Shijo, Sat 24, 8 min walk"] },
          { place: "daimaru", near: ["Near Shijo, Thu 22, 4 min walk", "Any evening before 8:00 PM, 4 min walk from Shijo Karasuma"] },
          { place: "pontocho", near: ["Near Gion Shirakawa, Fri 23, 9 min walk", "Near Kiyamachi, Fri 23, 1 min walk", "Any evening after 8:00 PM, 16 min walk from Shijo Karasuma"] },
          { place: "kiyamachi", near: ["Near Pontocho, Thu 22, 1 min walk", "Any evening after 8:00 PM, 16 min walk from Shijo Karasuma"] },
          { place: "gokago", near: ["Near Kiyomizu-dera, Fri 23, 9 min walk"] },
          { place: "sbux-ninenzaka", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "inari-stalls", near: ["Beside Fushimi Inari, Sat 24"] },
          { place: "motomura-kyoto" },
          { place: "katsugyu-kyoto" }
      ]
    }
  ]
});
