// The Kyoto plan. Edit this file to change the trip; the design lives in style.css and app.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
//
// order: position in the trip. color: the color of this stay. hero: the place whose photo tops the day.
// theme: the title of a day, short, with " | " between two or three things. brief: the same in two or three words, for the calendar. route: replaces the city names of a day, in the browser tab and for screen readers. cell: replaces the city name in the calendar. sun: [{ name, at, zone }] replaces the city for sunrise and sunset.
// focus: false keeps the map on the whole day. Without it, a day with a long trip zooms in to the part around its hero place. focus: 3 zooms in to its first three stops.
// town: the city id of a day trip. The day is in the file of the city with the hotel, but has the color and the name of the town.
// alert: one line shown at the top of a day. travel: [from, to] city ids on a day with two cities. A day can use places from any city.
// places: every spot once, with its real position [latitude, longitude]. "ja" is the name in Japanese.
//   about: one short line. story: the longer description.
//   area: the part of the city it is in. It files the place under an area on the Activities page. One area is one neighborhood you can see in one go, so two that are far apart are never joined.
//   hours: opening hours from the official site or a dated source, such as "11:00 AM to 9:00 PM". Leave it out when unsure. flagship: true only when the brand itself says so.
//   errand: true on a place that is only a step of a stop, so Activities does not list it.
//   card: { color, logo?, text?, sub? } a logo or a name on its own color, for a place without a free photo of its own. It links to the site.
// days > stops: what happens, in order. "place" points to a key in places.
//   start: on a day, the way out of the hotel in the morning, with place, time, departs: true and next. It has no row of its own: its way is the first line, marked "Leave", and the hotel is a small house on the map.
//   finish: on a day, the hotel at night, with time, place, title and short. It has no row either: the way of the last stop leads to it. air: true is where a flight lands: a plane on the map and a pale end of the timeline.
//   find: more words for the search.
//   set: "5:20 PM" on a stop shows that time beside its ticket on the closed row.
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
//   skip: [place key, ...] on a day: places its stops do not suggest nearby, such as a market that is mostly closed that day.
//   tip: a few words under the title on the table of the day. Only when the time looks wrong or is easy to miss without them.
//   more: more text for the card of a stop. Only with a reason, such as a second choice. site: the website, on a place; it becomes a button.
//   story: "" on a stop hides the text of its place in the card.
//   todo: [[place key, one line, optional website, true for optional], ...] things to do inside a stop, in tiles of three to a row. Give 2, 3, 5 or 6. With 2 or 5, a last tile of the same size opens the rest of the area. Only real choices, nothing to fill a row.
//     A place more than 25 meters from the stop gets a dot on the map: blue for must do, violet for the rest.
//   groups: [["Go up the tower", 2, "One line"], ...] splits the things to do under headings: the heading, how many of them in order, and a line if it needs one. all: true shows six things to do without the "See all" tile.
//   extra: [[place key, "40 min", one line], ...] shown under "If there is time", or under "Pick one" with pick: true.  free: true marks the stop of a free day: its ideas are listed on the page and pinned on the whole map.
//   note: what must not be missed at a stop, such as closing times. Each one is a callout. detail: everything else, in one or two sentences.
//   cost: on a stop, its line in the card instead of the prices of its places (prices.js). false for none.
//   vital: one line that must not be forgotten, such as the seat with the view. Shown in amber at the top.
// lists: one Activities page and one Food page per city. They gather every place of the days by themselves; items adds the places that are in no day.
//   A place with food: ["Katsu", ...] is on the Food page, every other one on the Activities page, never on both. The types are listed in app.js.
//   reserve and seats: on a restaurant, the Booking and Seats rows of its card. reserve is a line, or [line, name of the booking page, its address]. With reserve, the card shows the note of each photo as a caption.
//   branches: [[name, [latitude, longitude], hours, near], ...] on a place that is a chain: one entry per city, only the shops near the plan.
//   An item has place, optional text, near (lines saying which day it fits, with the walk or ride from there) and top: true for a must do.
//   areas: the order of the areas. Every place's area must be in it.
(window.TRIP_CITIES = window.TRIP_CITIES || []).push({
  id: "kyoto",
  name: "Kyoto",
  dates: "Apr 23 and 27",
  nights: 0,
  order: 2,
  color: "#17703d",
  at: [35.0037, 135.7605],

  places: {
    "kyoto-station": { name: "Kyoto Station", ja: "京都駅", area: "Kyoto Station", at: [34.98586, 135.75877], about: "The main station, for trains to every side of the city.",
      story: "A huge modern station that opened in 1997, with a tall steel and glass hall, a very long open staircase and a free roof garden at the top." },
    "shijo": { name: "Shijo Karasuma", ja: "四条烏丸", area: "Downtown", at: [35.00369, 135.76045], about: "The main crossing downtown, with subway and Hankyu trains.",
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
    "inoichi": { name: "Menya Inoichi", ja: "麺屋 猪一", area: "Downtown", at: [35.00132, 135.76695], food: ["Ramen"], find: "noodles wagyu", card: { color: "#4a3a2c", text: "Menya Inoichi", sub: "Ramen" }, site: "https://tabelog.com/en/kyoto/A2601/A260201/26032368/", hours: "11:00 AM to 2:30 PM and 5:30 PM to 9:00 PM last order, closed on some days", about: "Popular ramen close to Shijo, also with wagyu beef. English menu.", reserve: "None. Take a numbered ticket at the shop", seats: "16, so four may sit apart" },
    "hikiniku-kyoto": { name: "Hikiniku to Come Kyoto", ja: "挽肉と米 京都", area: "Gion", at: [35.0051, 135.77457], food: ["Hamburg steak"], find: "hamburger beef patties rice", photo: "hikiniku", site: "https://hikinikutocome.com/en/visit/kyoto", hours: "11:00 AM to 3:00 PM and 5:00 PM to 9:00 PM, closed Wednesdays. Weekends also from 8:00 AM", about: "The Kyoto branch, with the same set meal: ground beef patties with rice.", reserve: ["Book ahead online. Priority tickets add ¥1,000 and open on the 1st of the month before. Regular seats open 7 days ahead.", "TableCheck", "https://www.tablecheck.com/en/shops/hikinikutocome-kyoto/reserve"], seats: "Four may sit apart" },
    "izuu": { name: "Izuu", ja: "いづう", area: "Gion", at: [35.00485, 135.77451], food: ["Sushi"], find: "mackerel sabazushi pressed sushi", site: "https://www.izuu.jp/", hours: "11:00 AM to 10:00 PM, Sundays to 9:00 PM, closed Tuesdays", about: "Pressed mackerel sushi, a Kyoto specialty, from a shop open since 1781.", reserve: "None, join the line. Takeout is quick", seats: "16, so four can fit when it is quiet" },
    "hirokawa": { name: "Unagiya Hirokawa", ja: "うなぎ屋 廣川", area: "Arashiyama", at: [35.01697, 135.67725], food: ["Unagi"], find: "eel rice", site: "https://unagi-hirokawa.jp/en/", hours: "11:00 AM to 3:00 PM, last order 2:30 PM, and 5:00 PM to 9:00 PM, last order 8:00 PM. Closed Mondays", about: "Grilled eel over rice, in Arashiyama. English menu.", reserve: ["Reservation only. It opens Sat Mar 27, 2027 for Apr 27. Canceling late costs ¥3,000 per person.", "Hirokawa's booking page", "https://unagi-hirokawa.jp/reservation.html"], seats: "Tables for up to five" },
    "mishimatei": { name: "Mishima-tei", ja: "三嶋亭 本店", area: "Downtown", at: [35.00855, 135.76706], food: ["Sukiyaki"], find: "mishimatei beef hot pot wagyu", site: "https://www.mishima-tei.co.jp/", hours: "11:00 AM to 9:00 PM, closed Wednesdays", about: "Sukiyaki beef cooked at your table, on Teramachi close to Nishiki Market. English menu. The stairs are steep.", reserve: "Call 075-221-0003 for lunch. The website takes dinner only", seats: "Fine for four" },
    "onikai": { name: "Onikai", ja: "煮野菜 おにかい", area: "Downtown", at: [35.0042, 135.76976], food: ["Izakaya"], find: "vegetables obanzai small plates", site: "https://isozumi.jp/en/onikai/", hours: "5:00 PM to 11:00 PM, last order 10:30 PM", about: "Simmered Kyoto vegetables and small plates to share, by Kiyamachi. 2nd floor.", reserve: ["Online or by phone, 075-223-5052. Tables are for 2.5 hours.", "Onikai's booking page", "https://yoyaku.toreta.in/onikai0615/"], seats: "55, easy for four" },
    "motomura-kyoto": { name: "Gyukatsu Motomura", ja: "牛かつもと村 京都", area: "Downtown", at: [35.00799, 135.7672], food: ["Katsu"], find: "beef cutlet", card: { color: "#7a1f1c", text: "Motomura", sub: "Gyukatsu" }, site: "https://www.gyukatsu-motomura.com/store", hours: "11:00 AM to 10:00 PM, last order 9:30 PM", about: "Beef cutlet, crisp outside and rare inside. You finish each slice on a small hot stone.",
      branches: [["Kyoto Shinkyogoku", [35.00799, 135.7672], "", "Near Shijo Kawaramachi, Tue 27, 8 min walk"], ["Sanjo Kawaramachi", [35.00885, 135.77086], "", "Near Kiyamachi, Fri 23, 4 min walk"]] },
    "katsugyu-kyoto": { name: "Gyukatsu Kyoto Katsugyu", ja: "牛カツ京都勝牛 京都", area: "Downtown", at: [35.00699, 135.771], food: ["Katsu"], find: "beef cutlet", photo: "katsugyu", site: "https://gyukatsu-kyotokatsugyu.com/store", about: "Beef cutlet with rice, soup and several dips.",
      branches: [["Pontocho", [35.00699, 135.771], "11:00 AM to 10:30 PM, last order 10:00 PM", "Near Kiyamachi, Fri 23, 2 min walk"], ["Teramachi Kyogoku", [35.00544, 135.76693], "10:00 AM to 10:30 PM, last order 10:00 PM", "Near Shijo Kawaramachi, Tue 27, 5 min walk"], ["Gion Yasaka", [35.00227, 135.7776], "10:30 AM to 10:00 PM, last order 9:30 PM", "Near Yasaka Shrine, Fri 23, 3 min walk"]] },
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
    "maikoya": { name: "MAIKOYA Gion Kiyomizu", ja: "京都市東山区轆轤町100", area: "Gion", at: [34.99763, 135.7741], card: { color: "#6b2f4a", text: "MAIKOYA", sub: "Kimono & tea" }, find: "tea ceremony kimono matcha", site: "https://mai-ko.com/tour/kimono-tea-ceremony-gion-kiyomizu-at-the-registered-cultural-property/", about: "Kimono and tea ceremony in a historic wooden townhouse, about 90 minutes. ¥7,700.",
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
    "kameyama": { line: "Park with a view into the river gorge.", name: "Arashiyama Park, Kameyama", ja: "嵐山公園 亀山地区", area: "Arashiyama", at: [35.01487, 135.6711], about: "Free park with a view into the river gorge." },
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
    "kenninji": { name: "Kennin-ji", ja: "建仁寺", area: "Gion", at: [35.00026, 135.77374], site: "https://www.kenninji.jp/", hours: "10:00 AM to 5:00 PM, last entry 4:30 PM", about: "Old Zen temple at the end of Hanamikoji." },
    "kodaiji": { name: "Kodai-ji", ja: "高台寺", area: "Higashiyama", at: [35.0003, 135.7806], site: "https://www.kodaiji.com/e_index.html", hours: "9:00 AM to 5:30 PM, last entry 5:00 PM", about: "Temple with gardens just off Ninenzaka. ¥800." },
    "yasaka-pagoda": { name: "Yasaka no To", ja: "八坂の塔", area: "Higashiyama", at: [34.99849, 135.77932], about: "The five-story pagoda from the postcards." },
    "koshindo": { name: "Yasaka Koshin-do", ja: "八坂庚申堂", area: "Higashiyama", at: [34.99837, 135.77876], about: "Little temple covered in colorful cloth balls." },
    "kamo-river": { name: "Kamo River bank", ja: "鴨川", area: "Downtown", at: [35.00382, 135.7715], about: "Where people sit by the water in the evening.",
      story: "The wide river through the middle of Kyoto, with paths on both banks. In the evening people sit along the water with drinks and food." },
    "arcade": { name: "Game centers", area: "Downtown", at: [35.00716, 135.76739], about: "GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi.",
      story: "Claw machines, rhythm games and photo booths over several floors. GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi." },
    "miyako-odori": { line: "The spring dances of Gion, all of April.", name: "Gion Kobu Kaburenjo", ja: "祇園甲部歌舞練場", area: "Gion", at: [35.00162, 135.77557], about: "The theater for Miyako Odori.",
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

  days: [], // Both day trips are in data-osaka.js, marked town: "kyoto".
  lists: [
    {
      id: "activities", tab: "Activities", title: "Kyoto Activities", hero: "nanzenji",
      areas: ["Kyoto Station", "Downtown", "Gion", "Higashiyama", "Nanzen-ji", "Ginkaku-ji", "Fushimi Inari", "Tofuku-ji", "Arashiyama", "Nijo", "Farther out"],
      items: [
          { place: "mugi-kyoto", near: ["Near Shijo Kawaramachi, Tue 27, 3 min walk", "Near Nishiki Market, Tue 27, 6 min walk"] },
          { place: "kyoto-tower" },
          { place: "higashi-honganji" },
          { place: "shoseien" },
          { place: "nishiki-tenmangu", near: ["Near Shijo Kawaramachi, Tue 27, 4 min walk", "Near Nishiki Market, Tue 27, 2 min walk"] },
          { place: "rokkakudo", near: ["Near Nishiki Market, Tue 27, 10 min walk"] },
          { place: "bukkoji" },
          { place: "horinji", near: ["Near the Monkey Park, Tue 27, 17 min walk", "Near Togetsukyo Bridge, Tue 27, 7 min walk"] },
          { place: "nonomiya", near: ["Near Chikurin no Komichi, Tue 27, 3 min walk", "Near Tenryu-ji, Tue 27, 5 min walk"] },
          { place: "okochi", text: "5 min from Chikurin no Komichi.", near: ["Near Chikurin no Komichi, Tue 27, 5 min walk", "Near Tenryu-ji, Tue 27, 6 min walk"] },
          { place: "kameyama", near: ["Near Chikurin no Komichi, Tue 27, 6 min walk", "Near Tenryu-ji, Tue 27, 8 min walk", "Near Togetsukyo Bridge, Tue 27, 11 min walk"] },
          { place: "jojakkoji", near: ["Near Chikurin no Komichi, Tue 27, 10 min walk"] },
          { place: "sekihoji", near: ["Near Fushimi Inari, Fri 23, 6 min walk"] },
          { place: "tofukuji", near: ["Near Fushimi Inari, Fri 23, 18 min walk"] },
          { place: "yotsutsuji", near: ["Near Fushimi Inari, Fri 23, 30 to 40 min walk uphill"] },
          { place: "yasaka-pagoda", near: ["Near Kiyomizu-dera, Fri 23, 14 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 5 min walk"] },
          { place: "koshindo", near: ["Near Kiyomizu-dera, Fri 23, 15 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 6 min walk"] },
          { place: "kodaiji", near: ["Near Kiyomizu-dera, Fri 23, 17 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 8 min walk"] },
          { place: "ninenzaka", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "kenninji", near: ["Near Hanamikoji, Fri 23, 4 min walk", "Near MAIKOYA, Fri 23, 5 min walk"] },
          { place: "maruyama", near: ["Near Yasaka Shrine, Fri 23, 5 min walk"] },
          { place: "nanzenji", text: "50 min on foot from Shijo Karasuma, so take a train or taxi." },
          { place: "suirokaku", text: "Inside Nanzen-ji, 3 min from the main gate." },
          { place: "philosophers-path", text: "17 min on foot from Nanzen-ji." },
          { place: "ginkakuji", text: "At the north end of the Philosopher's Path, 11 min from the middle of it." },
          { place: "miyako-odori", text: "April 1 to 30, at 12:30 PM, 2:30 PM and 4:30 PM. 1 hour. Tickets go on sale January 6, 2027 at 10:00 AM Japan time (January 5, 8:00 PM Eastern). No refunds." },
          { place: "pokemon", near: ["Near Nishiki Market, Tue 27, 12 min walk"] },
          { place: "nintendo", near: ["Near Shijo Kawaramachi, Tue 27, 1 min walk", "Near Nishiki Market, Tue 27, 5 min walk"] },
          { place: "takashimaya", near: ["Near Shijo Kawaramachi, Tue 27, 4 min walk"] },
          { place: "teramachi", near: ["Near Shijo Kawaramachi, Tue 27, 6 min walk", "Near Nishiki Market, Tue 27, 3 min walk"] },
          { place: "shinkyogoku", near: ["Near Shijo Kawaramachi, Tue 27, 5 min walk", "Near Kiyamachi, Fri 23, 6 min walk"] },
          { place: "hanamikoji" },
          { place: "shirakawa" },
          { place: "kimono-forest", near: ["Near the Monkey Park, Tue 27, 19 min walk", "Near Tenryu-ji, Tue 27, 9 min walk", "Near Togetsukyo Bridge, Tue 27, 5 min walk"] },
          { place: "kamo-river", near: ["Near Shijo Kawaramachi, Tue 27", "Near Hanamikoji, Fri 23, 8 min walk", "Near Gion Shirakawa, Fri 23, 6 min walk", "Near Kiyamachi, Fri 23, 5 min walk"] },
          { place: "yasaka" },
          { place: "arcade", near: ["Near Kiyamachi, Fri 23, 7 min walk"] },
          { place: "bal", near: ["Near Shijo Kawaramachi, Tue 27, 5 min walk"] },
          { place: "opa", near: ["Near Shijo Kawaramachi, Tue 27, 1 min walk"] },
          { place: "onitsuka-kyoto", near: ["Near Shijo Kawaramachi, Tue 27, 1 min walk"] },
          { place: "kuoe-kyoto" },
          { place: "kuoe-sanjo", near: ["Near Shijo Kawaramachi, Tue 27, 10 min walk"] },
          { place: "knis", near: ["Near Shijo Kawaramachi, Tue 27, 10 min walk"] },
          { place: "donguri", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "kimono-inari", near: ["Near Fushimi Inari, Fri 23, 6 min walk"] },
          { place: "kimono", near: ["Near Kiyomizu-dera, Fri 23, 9 min walk"] },
          { place: "sanjusangendo" },
          { place: "nijo-castle", near: ["About 2 km from Shijo Karasuma, by taxi"] },
          { place: "kinkakuji", near: ["About 7 km from Shijo Karasuma, by taxi"] },
          { place: "nintendo-museum", text: "Entry only with a ticket from a lottery that opens three months ahead. You need a free Nintendo Account." }
      ],
    },
    {
      id: "food", tab: "Food", title: "Kyoto Food", hero: "nishiki", food: true,
      items: [
          { place: "nishiki" },
          { place: "daimaru", near: ["Near Nishiki Market, Tue 27, 5 min walk"] },
          { place: "pontocho", near: ["Near Shijo Kawaramachi, Tue 27, 6 min walk", "Near Kiyamachi, Fri 23, 1 min walk"] },
          { place: "kiyamachi" },
          { place: "gokago", near: ["Near Kiyomizu-dera, Fri 23, 9 min walk"] },
          { place: "sbux-ninenzaka", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "inari-stalls", near: ["Beside Fushimi Inari, Fri 23"] },
          { place: "inoichi", near: ["Near Kiyamachi, evening of Fri 23"] },
          { place: "izuu", near: ["Near Shirakawa Canal, Fri 23"] },
          { place: "hirokawa", near: ["Near Togetsukyo Bridge, afternoon of Tue 27"] },
          { place: "mishimatei", near: ["Near Nishiki Market, Tue 27"] },
          { place: "onikai", near: ["Near Kiyamachi, evening of Fri 23", "Near Shijo Kawaramachi, evening of Tue 27"] },
          { place: "hikiniku-kyoto", near: ["Near Gion, Fri 23"] },
          { place: "motomura-kyoto" },
          { place: "katsugyu-kyoto" }
      ]
    }
  ]
});
