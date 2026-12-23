// The Kyoto plan. Edit this file to change the trip; the design lives in style.css and app.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
//
// order: position in the trip. color: the color of this stay. hero: the place whose photo tops the day.
// route: replaces the city names of a day. cell: replaces the city name in the calendar. sun: [{ name, at, zone }] replaces the city for sunrise and sunset.
// focus: false keeps the map on the whole day. Without it, a day with a long trip zooms in to the part around its hero place.
// alert: one line shown at the top of a day. travel: [from, to] city ids on a day with two cities. A day can use places from any city.
// places: every spot once, with its real position [latitude, longitude]. "ja" is the name in Japanese.
//   about: one short line. story: the longer description.
//   area: the part of the city it is in. It files the place under an area on the Activities page. One area is one neighborhood you can see in one go, so two that are far apart are never joined.
//   hours: opening hours from the official site or a dated source, such as "11:00 AM to 9:00 PM". Leave it out when unsure. flagship: true only when the brand itself says so.
//   card: { color, logo?, text?, sub? } a logo or a name on its own color, for a place without a free photo of its own. It links to the site.
// days > stops: what happens, in order. "place" points to a key in places.
//   start: on a day, the way out of the hotel in the morning, with place, time, departs: true and next. It has no row of its own: its way is the first line, marked "Leave", and the hotel is a small house on the map.
//   finish: on a day, the hotel at night, with time, place, title and short. It has no row either: the way of the last stop leads to it.
//   kind: what you do at a stop when it is not what its place is for: "see", "do", "shop", "eat", "stay", "train", "bus" or "flight" (kinds.js).
//   next: how to get to the following stop. mode is "walk", "train", "bus", "taxi" or "plane".
//   A next leg can have leave: when to go. The page shows it as the end of the stop. Without it, the end is the next time minus the travel time.
//     how is one line behind the arrow; leave it out when there is nothing to add. walk says if you could walk it instead. way: replaces "from → to". name: replaces "Train" or "Plane".
//   title: the event in 1 to 5 words, naming the place. It must fit one line on a phone. where: the part of town, shown inside the row. short: the place name on the stop slider, 12 letters at most, also used for "from → to". end: a set end time, when leave or the next time does not give the right one.
//   zone: a note after the time, such as "Japan time". departs: true for a stop that is only a leaving time, so it gets no end. once: true for a last stop that is one moment, so it gets no dash.
//   fixed: true for a stop with a set time (timed ticket, train, flight). The stop before it shows "Leave by".
//   steps: [[from, to, what, note, place], ...] a short timeline inside a stop. Without a place key a step shows the stop's own place. A step that returns to an earlier place draws the way back.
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
// lists: one Activities page per city. It gathers every place of the days by itself; items adds the places that are in no day.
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
    "pontocho": { name: "Pontocho", ja: "先斗町", area: "Downtown", at: [35.00598, 135.77107], about: "Narrow lantern-lit alley full of restaurants.",
      story: "A lantern-lit alley only a few steps wide, next to the Kamo River. It is packed with restaurants, from simple grilled chicken to formal multi-course dinners." },
    "inari": { name: "Fushimi Inari Taisha", ja: "伏見稲荷大社", area: "Fushimi Inari", at: [34.96717, 135.77335], site: "https://inari.jp/en/", hours: "All day and night", about: "Thousands of red gates up a mountain.",
      story: "The main shrine of Inari, the god of rice and business. Thousands of red gates, each donated by a person or company, cover the path up the mountain. Fox statues stand guard. You can turn back at any point." },
    "kimono": { name: "Kimono shops by the shrine", area: "Fushimi Inari", at: [34.96862, 135.76973], about: "Rental shops near Fushimi Inari.",
      story: "Shops that rent you a full outfit for a few hours and dress you in it. You walk around in it and bring it back." },
    "nishiki": { name: "Nishiki Market", ja: "錦市場", area: "Downtown", at: [35.00502, 135.76557], about: "Covered food street with snacks and small restaurants.",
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
    "kiyamachi": { name: "Kiyamachi", ja: "木屋町", area: "Downtown", at: [35.00636, 135.77052], about: "Bars and izakaya along a small canal.",
      story: "A street along the narrow Takase canal, one block from Pontocho. It is livelier and more casual, with izakaya, bars and late-night food." },
    "gion-area": { name: "Tea Ceremony in Gion", area: "Gion", at: [35.0036, 135.7752], photo: "tea", about: "Tea ceremony near Gion.",
      story: "A host prepares matcha in front of you, explains each step and serves it with a small sweet. At most places you then whisk your own bowl." },
    "lunch-area": { name: "Teramachi area", area: "Downtown", at: [35.0052, 135.7669], photo: "lunch", about: "Lunch in the covered arcades." },
    "yotsutsuji": { name: "Yotsutsuji viewpoint", ja: "四ツ辻", area: "Fushimi Inari", at: [34.96909, 135.78142], about: "City view partway up the Inari mountain." },
    "tofukuji": { name: "Tofuku-ji", ja: "東福寺", area: "Tofuku-ji", at: [34.97717, 135.77458], about: "Large Zen temple with a wooden bridge over a valley." },
    "sekihoji": { name: "Sekiho-ji", ja: "石峰寺", area: "Fushimi Inari", at: [34.96472, 135.77486], about: "Small quiet temple with a red gate." },
    "okochi": { name: "Okochi Sanso villa", ja: "大河内山荘", area: "Arashiyama", at: [35.01663, 135.66959], about: "Film star's hillside garden at the end of the bamboo grove.",
      story: "The hillside villa of a silent-film star, with gardens and views over Kyoto and the river gorge. The ticket includes a cup of matcha." },
    "nonomiya": { name: "Nonomiya Shrine", ja: "野宮神社", area: "Arashiyama", at: [35.01776, 135.67417], about: "Tiny shrine inside the bamboo." },
    "jojakkoji": { name: "Jojakko-ji", ja: "常寂光寺", area: "Arashiyama", at: [35.01969, 135.66865], about: "Hillside temple with a pagoda and fewer people." },
    "horinji": { name: "Horin-ji", ja: "法輪寺", area: "Arashiyama", at: [35.01, 135.67721], about: "Temple terrace above the river." },
    "kimono-forest": { name: "Kimono Forest", ja: "キモノフォレスト", area: "Arashiyama", at: [35.01529, 135.67845], about: "Pillars of kimono fabric at the tram station, lit after dark." },
    "kameyama": { name: "Arashiyama Park, Kameyama", ja: "嵐山公園 亀山地区", area: "Arashiyama", at: [35.01487, 135.6711], about: "Free park with a view into the river gorge." },
    "kyoto-tower": { name: "Kyoto Tower", ja: "京都タワー", area: "Kyoto Station", at: [34.98755, 135.75933], about: "Viewing deck across from the station." },
    "higashi-honganji": { name: "Higashi Hongan-ji", ja: "東本願寺", area: "Kyoto Station", at: [34.99123, 135.75839], about: "One of the largest wooden halls in Japan." },
    "shoseien": { name: "Shosei-en garden", ja: "渉成園", area: "Kyoto Station", at: [34.99135, 135.763], about: "Quiet pond garden near the station." },
    "rokkakudo": { name: "Rokkaku-do", ja: "六角堂", area: "Downtown", at: [35.00763, 135.76035], about: "Six-sided temple hidden between office buildings." },
    "bukkoji": { name: "Bukko-ji", ja: "佛光寺", area: "Downtown", at: [35.00091, 135.76227], about: "Calm temple yard close to Shijo." },
    "daimaru": { name: "Daimaru food hall", ja: "大丸京都店", area: "Downtown", at: [35.00437, 135.7619], about: "Department store basement full of food.",
      story: "The basement is a whole floor of bento, sushi, sweets and pastries. Ready-made food is often marked down near closing time." },
    "takashimaya": { name: "Takashimaya food hall", ja: "京都髙島屋", area: "Downtown", at: [35.00307, 135.76843], about: "Department store basement full of food.",
      story: "A department store at Shijo Kawaramachi with a big basement food floor. Nintendo Kyoto is in the same complex." },
    "pokemon": { name: "Pokémon Center Kyoto", ja: "ポケモンセンターキョウト", area: "Downtown", at: [35.00337, 135.75837], hours: "10:00 AM to 8:00 PM", about: "In SUINA Muromachi, 2nd floor.",
      story: "Official Pokémon store with Kyoto-only goods. In SUINA Muromachi, 2nd floor. 10:00 AM to 8:00 PM." },
    "nintendo": { name: "Nintendo Kyoto", area: "Downtown", at: [35.00341, 135.76804], hours: "10:00 AM to 8:00 PM", about: "At Takashimaya.",
      story: "Nintendo's own store, with Mario, Zelda, Animal Crossing and Splatoon goods, and games to try. At Takashimaya. 10:00 AM to 8:00 PM." },
    "mugi-kyoto": { name: "Mugiwara Store Kyoto", ja: "麦わらストア MINI 京都", area: "Downtown", at: [35.00531, 135.76901], find: "one piece straw hat luffy kiddy land", card: { color: "#a8431f", text: "Mugiwara Store", sub: "Kyoto" }, hours: "11:00 AM to 9:00 PM", about: "Small One Piece store in Kiddy Land, 1st floor.", site: "https://www.mugiwara-store.com/store/626/" },
    "teramachi": { name: "Teramachi arcade", ja: "寺町通", area: "Downtown", at: [35.00616, 135.76694], about: "Covered shopping street.",
      story: "A long covered shopping street with clothes, tea, incense, books and snacks. It runs side by side with Shinkyogoku." },
    "shinkyogoku": { name: "Shinkyogoku arcade", ja: "新京極通", area: "Downtown", at: [35.00621, 135.76732], about: "Covered shopping street next to Teramachi.",
      story: "A covered arcade with souvenirs, game centers, cheap food and a few tiny temples squeezed between the shops." },
    "nishiki-tenmangu": { name: "Nishiki Tenmangu", ja: "錦天満宮", area: "Downtown", at: [35.00506, 135.76742], about: "Small lantern-lit shrine at the end of Nishiki Market." },
    "yasaka": { name: "Yasaka Shrine", ja: "八坂神社", area: "Gion", at: [35.0036, 135.77826], about: "Rows of lanterns. Grounds open 24 hours.",
      story: "The big red shrine at the east end of Shijo street. Rows of paper lanterns on its stage light up at night. Free, and the grounds are open 24 hours." },
    "maruyama": { name: "Maruyama Park", ja: "円山公園", area: "Gion", at: [35.00376, 135.78148], about: "Park with ponds, right behind Yasaka Shrine." },
    "kenninji": { name: "Kennin-ji", ja: "建仁寺", area: "Gion", at: [35.00026, 135.77374], about: "Old Zen temple at the end of Hanamikoji." },
    "kodaiji": { name: "Kodai-ji", ja: "高台寺", area: "Higashiyama", at: [35.0003, 135.7806], about: "Temple with gardens just off Ninenzaka." },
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
      id: "thu22", tab: "Thu 22", title: "Thursday, April 22", theme: "Bullet Train & Arashiyama", hero: "bamboo", travel: ["tokyo", "kyoto"],
      start: { time: "7:45 AM", place: "shinjuku", title: "Leave Shinjuku Hotel", where: "Shinjuku", short: "Hotel", photos: [], departs: true, detail: "Wake up at about 7:00 AM.",
          next: { mode: "train", min: "20 min", how: "Yamanote line to Shinagawa" } },
      stops: [
        { time: "8:30 AM", place: "shinagawa", title: "Bullet Train at Shinagawa", where: "Shinagawa", short: "Shinagawa", departs: true, fixed: true, detail: "Sit on the right side for Mt Fuji, seat E.",
          next: { mode: "train", min: "2 h 15 min", how: "Nozomi to Kyoto" } },
        { time: "10:45 AM", place: "kyoto-station", title: "Arrive in Kyoto", where: "Kyoto Station", short: "Kyoto",
          next: { mode: "train", min: "15 min", how: "Subway Karasuma line to Shijo", walk: "Walkable, but 30 min with bags" } },
        { time: "11:15 AM", place: "shijo", title: "Drop Bags in Shijo", where: "Shijo", short: "Shijo", photos: [],
          next: { mode: "train", min: "45 min", leave: "12:30 PM", how: "Hankyu from Karasuma, change at Katsura, then walk from Arashiyama Station", walk: "Not walkable, over 2 hours" } },
        { time: "1:15 PM", place: "monkey-park", title: "Iwatayama Monkey Park", where: "Arashiyama", short: "Monkey Park", detail: "Includes the climb up. Last entry is about 4:00 PM.",
          next: { mode: "walk", min: "15 to 20 min", leave: "2:45 PM", how: "From the park gate at the bottom of the hill, over the bridge. From the top, 27 min", walk: "Walkable" } },
        { time: "3:05 PM", place: "bamboo", title: "Arashiyama Bamboo", where: "Arashiyama", short: "Bamboo",
          next: { mode: "walk", min: "5 min" } },
        { time: "3:45 PM", place: "tenryuji", title: "Tenryu-ji Temple", where: "Arashiyama", short: "Tenryu-ji",
          next: { mode: "walk", min: "11 min", how: "Down the main street to the river", walk: "Walkable" } },
        { time: "4:35 PM", place: "togetsukyo", title: "Togetsukyo Bridge", where: "Arashiyama", short: "Togetsukyo",
          next: { mode: "train", min: "30 min", leave: "5:00 PM", how: "Hankyu from Arashiyama, change at Katsura, to Karasuma", walk: "Not walkable, almost 2 hours" } },
        { time: "5:30 PM", place: "shijo", title: "Back at Shijo Hotel", where: "Shijo", short: "Hotel",
          next: { mode: "walk", min: "16 min", how: "East along Shijo street", walk: "Walkable" } },
        { time: "6:30 PM", place: "pontocho", title: "Pontocho Alley", where: "Downtown", short: "Pontocho" }
      ]
    },
    {
      id: "fri23", tab: "Fri 23", title: "Friday, April 23", theme: "Fushimi Inari & Old Kyoto", hero: "inari",
      start: { time: "6:20 AM", place: "shijo", title: "Leave Shijo Hotel", where: "Shijo", short: "Hotel", photos: [], departs: true, eat: ["Before 6:20 AM", "Eat a snack, bought Thursday"], detail: "Little is open this early.",
          next: { mode: "train", min: "40 min", how: "Walk or ride to Gion-Shijo, then Keihan local train to Fushimi-Inari, 10 min on the train", walk: "Not walkable, 1 h 10 min" } },
      stops: [
        { time: "7:00 AM", place: "inari", title: "Fushimi Inari Gates", where: "Fushimi", short: "Inari", detail: "In normal clothes. Quietest before 8:00 AM.",
          next: { mode: "walk", min: "6 min", how: "Back toward the train stations", walk: "Walkable" } },
        { time: "9:00 AM", place: "kimono", title: "Fushimi Kimono Rental", where: "Fushimi", short: "Kimono",
          detail: "Kimono here: fitting at 9:00 AM, walk the lower gates, return it by 11:15 AM. Shops: MOCOMOCO (pinned), First and Ookini.", more: "Other choice: rent in Higashiyama at 10:00 AM and wear it around Kiyomizu-dera.",
          next: { mode: "train", min: "30 min", how: "Keihan from Fushimi-Inari to Gion-Shijo, then walk west", walk: "Not walkable, 1 hour" } },
        { time: "12:00 PM", place: "nishiki", title: "Nishiki Market", where: "Downtown", short: "Nishiki", detail: "Many stalls close at 5:00 to 6:00 PM.",
          next: { mode: "taxi", min: "10 to 15 min", how: "Taxi, then a short uphill walk. More in traffic", walk: "Walkable, but 37 min and uphill" } },
        { time: "2:00 PM", place: "kiyomizu", title: "Kiyomizu Temple", where: "Higashiyama", short: "Kiyomizu",
          next: { mode: "walk", min: "9 min", how: "Downhill on stone lanes and steps", walk: "Walkable" } },
        { time: "3:45 PM", place: "sannenzaka", title: "Sannenzaka Streets", where: "Higashiyama", short: "Sannenzaka",
          next: { mode: "walk", min: "15 min", how: "Through Ninenzaka, then west into Gion", walk: "Walkable" } },
        { time: "5:30 PM", place: "hanamikoji", title: "Hanamikoji Street", where: "Gion", short: "Hanamikoji",
          next: { mode: "walk", min: "7 min", how: "North across Shijo street", walk: "Walkable" } },
        { time: "6:15 PM", place: "shirakawa", title: "Shirakawa Canal", where: "Gion", short: "Shirakawa",
          next: { mode: "walk", min: "11 min", how: "Over the river to Kiyamachi. No walk needed if you eat in Gion", walk: "Walkable" } },
        { time: "7:00 PM", place: "kiyamachi", title: "Kiyamachi Street", where: "Downtown", short: "Kiyamachi" }
      ]
    },
    {
      id: "sat24", tab: "Sat 24", title: "Saturday, April 24", theme: "Tea Ceremony & Osaka", hero: "shirakawa", travel: ["kyoto", "osaka"],
      stops: [
        { time: "9:30 AM", place: "shijo", title: "Check Out of Shijo Hotel", where: "Shijo", short: "Hotel",
          next: { mode: "walk", min: "20 min", how: "Only if the tea ceremony is in Gion. Depends on the place you pick", walk: "Walkable" } },
        { time: "10:30 AM", place: "gion-area", title: "Tea Ceremony in Gion", kind: "do", where: "Gion", short: "Gion", detail: "45 to 90 minutes.",
          next: { mode: "walk", min: "13 min", how: "West over the river. Depends on the places you pick", walk: "Walkable" } },
        { time: "12:30 PM", place: "lunch-area", title: "Teramachi Shops & Arcades", where: "Teramachi", short: "Teramachi",
          todo: [
            ["nintendo", "Mario, Zelda and Kirby goods in Takashimaya, 7th floor.", "", true],
            ["mugi-kyoto", "Small One Piece store in Kiddy Land, 1st floor.", "", true],
            ["pokemon", "Kyoto-only Pokémon goods, on the way back to the bags.", "", true],
            ["teramachi", "Covered arcade with food and small shops.", "", true],
            ["nishiki-tenmangu", "Small lantern-lit shrine beside the arcade.", "", true]
          ],
          next: { mode: "walk", min: "10 min", how: "West along Shijo street", walk: "Walkable" } },
        { time: "1:30 PM", place: "shijo", title: "Pick Up Bags in Shijo", where: "Shijo", short: "Shijo", photos: [], detail: "Leaving early means a rest before Saturday night in Osaka.", more: "To stay longer in Kyoto, Nanzen-ji and the Philosopher's Path are in Kyoto Activities.",
          next: { mode: "train", min: "1 h 10 min", how: "Hankyu from Karasuma to Osaka-Umeda, 40 to 45 min, then the Midosuji subway to Namba" } },
        { time: "3:00 PM", place: "namba", title: "Check in & Rest in Namba", where: "Namba", short: "Hotel",
          next: { mode: "walk", min: "4 min", how: "North to the canal", walk: "Walkable" } },
        { time: "6:30 PM", place: "dotonbori", title: "Explore Dotonbori", where: "Namba", short: "Dotonbori",
          next: { mode: "walk", min: "3 min", how: "One block south, behind the neon", walk: "Walkable" } },
        { time: "8:00 PM", place: "hozenji", title: "Hozenji Alley", where: "Namba", short: "Hozenji",
          next: { mode: "walk", min: "11 min", how: "Over the canal and west", walk: "Walkable" } },
        { time: "9:30 PM", place: "amerikamura", title: "Night Out in Amerikamura", where: "Shinsaibashi", short: "Amerikamura", detail: "Bring your passport as ID." }
      ]
    }
  ],

  lists: [
    {
      id: "activities", tab: "Activities", title: "Kyoto Activities", hero: "nanzenji",
      areas: ["Kyoto Station", "Downtown", "Gion", "Higashiyama", "Nanzen-ji", "Ginkaku-ji", "Fushimi Inari", "Tofuku-ji", "Arashiyama"],
      items: [
          { place: "mugi-kyoto", near: ["Near Teramachi, Sat 24, 5 min walk", "Near Nishiki Market, Fri 23, 6 min walk"] },
          { place: "kyoto-tower", near: ["Near the arrival at Kyoto Station, Thu 22, 2 min walk"] },
          { place: "higashi-honganji", near: ["Near the arrival at Kyoto Station, Thu 22, 11 min walk"] },
          { place: "shoseien", near: ["Near the arrival at Kyoto Station, Thu 22, 13 min walk"] },
          { place: "nishiki", near: ["Near Shijo, Thu 22, 8 min walk", "Near check-out and bag pick-up at Shijo, Sat 24, 8 min walk"] },
          { place: "nishiki-tenmangu", near: ["Near Nishiki Market, Fri 23, 2 min walk", "Near Teramachi, Sat 24, 1 min walk"] },
          { place: "rokkakudo", near: ["Near Shijo, Thu 22, 7 min walk", "Near Nishiki Market, Fri 23, 10 min walk", "Near check-out at Shijo, Sat 24, 7 min walk"] },
          { place: "bukkoji", near: ["Near check-out at Shijo, Sat 24, 8 min walk"] },
          { place: "horinji", near: ["Near the Monkey Park, Thu 22, 17 min walk", "Near Togetsukyo Bridge, Thu 22, 7 min walk"] },
          { place: "nonomiya", near: ["Near Chikurin no Komichi, Thu 22, 3 min walk", "Near Tenryu-ji, Thu 22, 5 min walk"] },
          { place: "okochi", text: "5 min from Chikurin no Komichi.", near: ["Near Chikurin no Komichi, Thu 22, 5 min walk", "Near Tenryu-ji, Thu 22, 6 min walk"] },
          { place: "kameyama", near: ["Near Chikurin no Komichi, Thu 22, 6 min walk", "Near Tenryu-ji, Thu 22, 8 min walk", "Near Togetsukyo Bridge, Thu 22, 11 min walk"] },
          { place: "jojakkoji", near: ["Near Chikurin no Komichi, Thu 22, 10 min walk"] },
          { place: "sekihoji", near: ["Near Fushimi Inari, Fri 23, 6 min walk", "Near the kimono shops, Fri 23, 12 min walk"] },
          { place: "tofukuji", near: ["Near Fushimi Inari, Fri 23, 18 min walk", "Near the kimono shops, Fri 23, 19 min walk"] },
          { place: "yotsutsuji", near: ["Near Fushimi Inari, Fri 23, 30 to 40 min walk uphill"] },
          { place: "yasaka-pagoda", near: ["Near Kiyomizu-dera, Fri 23, 14 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 5 min walk"] },
          { place: "koshindo", near: ["Near Kiyomizu-dera, Fri 23, 15 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 6 min walk"] },
          { place: "kodaiji", near: ["Near Kiyomizu-dera, Fri 23, 17 min walk", "Near Sannenzaka and Ninenzaka, Fri 23, 8 min walk"] },
          { place: "ninenzaka", near: ["Near Sannenzaka, Fri 23, 3 min walk"] },
          { place: "kenninji", near: ["Near Hanamikoji, Fri 23, 4 min walk", "Near the tea ceremony, Sat 24, 6 min walk"] },
          { place: "maruyama", near: ["Near Hanamikoji, Fri 23, 12 min walk"] },
          { place: "nanzenji", text: "50 min on foot from Shijo, so take a train or taxi.", near: ["Fits Sat 24 after lunch"] },
          { place: "suirokaku", text: "Inside Nanzen-ji, 3 min from the main gate." },
          { place: "philosophers-path", text: "17 min on foot from Nanzen-ji.", near: ["Fits Sat 24 after lunch"] },
          { place: "ginkakuji", text: "At the north end of the Philosopher's Path, 11 min from the middle of it." },
          { place: "miyako-odori", text: "April 1 to 30, at 12:30, 2:30 and 4:30 PM. 1 hour. Tickets go on sale January 6, 2027 at 10:00 AM Japan time (January 5, 8:00 PM Eastern). No refunds." },
          { place: "pokemon", near: ["Near Shijo, Thu 22, 3 min walk", "Near bag pick-up at Shijo, Sat 24, 3 min walk", "Any evening before 8:00 PM, 3 min walk from Shijo Karasuma"] },
          { place: "daimaru", near: ["Near Shijo, Thu 22, 4 min walk", "Near check-out and bag pick-up at Shijo, Sat 24, 4 min walk", "Any evening before 8:00 PM, 4 min walk from Shijo Karasuma"] },
          { place: "nintendo", near: ["Near the 5:30 PM stop at Shijo, Thu 22, 9 min walk", "Near Nishiki Market, Fri 23, 5 min walk", "Near Teramachi, Sat 24, 4 min walk", "Any evening before 8:00 PM, 9 min walk from Shijo Karasuma"] },
          { place: "takashimaya", near: ["Near Teramachi, Sat 24, 4 min walk", "Any evening before 8:00 PM, 10 min walk from Shijo Karasuma"] },
          { place: "teramachi", near: ["Near the 5:30 PM stop at Shijo, Thu 22, 12 min walk", "Near Nishiki Market, Fri 23, 3 min walk", "Near Teramachi, Sat 24, 2 min walk", "Near bag pick-up at Shijo, Sat 24, 12 min walk", "Any evening before 8:00 PM, 12 min walk from Shijo Karasuma"] },
          { place: "shinkyogoku", near: ["Near Kiyamachi, Fri 23, 6 min walk", "Any evening before 8:00 PM, 12 min walk from Shijo Karasuma"] },
          { place: "hanamikoji" },
          { place: "shirakawa", near: ["Near Pontocho, Thu 22, 9 min walk", "Near the tea ceremony, Sat 24, 3 min walk"] },
          { place: "kimono-forest", near: ["Near the Monkey Park, Thu 22, 19 min walk", "Near Tenryu-ji, Thu 22, 9 min walk", "Near Togetsukyo Bridge, Thu 22, 5 min walk"] },
          { place: "kamo-river", near: ["Near Pontocho, Thu 22, 5 min walk", "Near Hanamikoji, Fri 23, 8 min walk", "Near Gion Shirakawa, Fri 23, 6 min walk", "Near Kiyamachi, Fri 23, 5 min walk", "Any evening after 8:00 PM, 14 min walk from Shijo Karasuma"] },
          { place: "yasaka", near: ["Near Pontocho, Thu 22, 13 min walk", "Near Hanamikoji, Fri 23, 8 min walk", "Near Gion Shirakawa, Fri 23, 7 min walk", "Near the tea ceremony, Sat 24, 5 min walk", "Any evening after 8:00 PM, 23 min walk from Shijo Karasuma"] },
          { place: "pontocho", near: ["Near Gion Shirakawa, Fri 23, 9 min walk", "Near Kiyamachi, Fri 23, 1 min walk", "Any evening after 8:00 PM, 16 min walk from Shijo Karasuma"] },
          { place: "kiyamachi", near: ["Near Pontocho, Thu 22, 1 min walk", "Any evening after 8:00 PM, 16 min walk from Shijo Karasuma"] },
          { place: "arcade", near: ["Any evening after 8:00 PM, 14 min walk from Shijo Karasuma"] }
      ],
      foot: "Also possible on any evening: the hotel bath, where the hotel has one."
    }
  ]
});
