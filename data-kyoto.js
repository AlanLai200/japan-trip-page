// The Kyoto plan. Edit this file to change the trip; the design lives in style.css and app.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
//
// order: position in the trip. color: the color of this stay. hero: the place whose photo tops the day.
// alert: one line shown at the top of a day. travel: [from, to] city ids on a day with two cities. A day can use places from any city.
// places: every spot once, with its real position [latitude, longitude]. "ja" is the name in Japanese.
//   about: one short line. story: the longer description shown when a stop is open.
// days > stops: what happens, in order. "place" points to a key in places.
//   next: how to get to the following stop. mode is "walk", "train", "bus" or "taxi".
//   nearby, shown as "Alternatives": [place, walking minutes, optional note]
//   undecided: true marks the stop and gives it a dashed pin.
(window.TRIP_CITIES = window.TRIP_CITIES || []).push({
  id: "kyoto",
  name: "Kyoto",
  dates: "Apr 22 to 24",
  nights: 2,
  order: 2,
  color: "#1b7f45",
  at: [35.0037, 135.7605],

  places: {
    "kyoto-station": { name: "Kyoto Station", ja: "京都駅", at: [34.98586, 135.75877], about: "Arrival by bullet train.",
      story: "A huge modern station that opened in 1997, with a tall steel and glass hall, a very long open staircase and a free roof garden at the top." },
    "shijo": { name: "Shijo Karasuma", ja: "四条烏丸", at: [35.00369, 135.76045], about: "Home base area, with subway and Hankyu trains.",
      story: "The busiest crossing in downtown Kyoto, with department stores, restaurants and two train lines. Nishiki Market and the covered arcades are a short walk east." },
    "monkey-park": { name: "Arashiyama Monkey Park Iwatayama", ja: "嵐山モンキーパークいわたやま", at: [35.00909, 135.67497], about: "Monkeys roam free at the top of a hill, with a view over the city.",
      story: "More than 100 wild Japanese macaques live on this hill. It is a steep walk of about 20 minutes to the top. There you can feed them from inside a hut and look out over the whole city." },
    "bamboo": { name: "Chikurin no Komichi", ja: "竹林の小径", at: [35.01682, 135.67229], about: "The Arashiyama bamboo path. Short, and goes fast.",
      story: "The famous Arashiyama bamboo path. It winds between stalks so tall that the light turns green. It is free, always open, and only takes about 10 minutes to walk through." },
    "tenryuji": { name: "Tenryu-ji", ja: "天龍寺", at: [35.01622, 135.67294], about: "Zen temple with a pond garden, next to the bamboo grove.",
      story: "A large Zen temple from 1339 and a World Heritage Site. The main sight is the pond garden, which uses the hills behind it as a backdrop. The north gate opens right onto the bamboo path." },
    "togetsukyo": { name: "Togetsukyo Bridge", ja: "渡月橋", at: [35.01287, 135.67776], about: "Wide river, long bridge, hills behind it.",
      story: "The long wooden-railed bridge that Arashiyama is known for. The name means \"moon crossing bridge\". The riverbank is a good place to sit down after the temples." },
    "pontocho": { name: "Pontocho", ja: "先斗町", at: [35.00598, 135.77107], about: "Narrow lantern-lit alley full of restaurants.",
      story: "A lantern-lit alley only a few steps wide, next to the Kamo River. It is packed with restaurants, from simple grilled chicken to formal multi-course dinners." },
    "inari": { name: "Fushimi Inari Taisha", ja: "伏見稲荷大社", at: [34.96717, 135.77335], about: "Thousands of red gates up a mountain. Open 24 hours.",
      story: "The main shrine of Inari, the god of rice and business. Thousands of red gates, each donated by a person or company, cover the path up the mountain. Fox statues stand guard. You can turn back at any point." },
    "kimono": { name: "Kimono shops by the shrine", at: [34.96862, 135.76973], about: "Rental shops near Fushimi Inari.",
      story: "Shops that rent you a full outfit for a few hours and dress you in it. You walk around in it and bring it back." },
    "nishiki": { name: "Nishiki Market", ja: "錦市場", at: [35.00502, 135.76557], about: "Covered food street with snacks and small restaurants.",
      story: "A narrow covered market about five blocks long, called \"Kyoto's kitchen\". More than 100 shops sell skewers, pickles, sweets, seafood and knives. Eat at the stall, not while walking." },
    "kiyomizu": { name: "Kiyomizu-dera", ja: "清水寺", at: [34.9943, 135.78444], about: "Hillside temple with a huge wooden stage.",
      story: "A hillside temple founded in 778 and a World Heritage Site. Its wooden stage stands 13 meters above the slope on giant pillars, with a view over Kyoto. Below it is a small waterfall people drink from for luck." },
    "sannenzaka": { name: "Sannenzaka and Ninenzaka", ja: "三年坂・二年坂", at: [34.99634, 135.78088], about: "Old stone lanes with shops and cafes.",
      story: "Two sloping stone lanes below Kiyomizu-dera, lined with old wooden houses. They now hold tea houses, sweet shops and pottery shops. The Yasaka Pagoda is just around the corner." },
    "ninenzaka": { name: "Ninenzaka", ja: "二年坂", at: [34.99845, 135.78084], about: "The lower of the two old lanes." },
    "hanamikoji": { name: "Hanamikoji, Gion", ja: "花見小路", at: [35.00162, 135.77513], about: "Wooden teahouses along the main Gion street. No photos on the private side alleys.",
      story: "The main street of Gion, the old geisha district, lined with dark wooden teahouses. Around dusk you may see a geiko or maiko on the way to work. Photos are not allowed on the private side alleys." },
    "shirakawa": { name: "Gion Shirakawa", ja: "祇園白川", at: [35.00558, 135.7745], about: "Willows, a small bridge and old houses on the water.",
      story: "A quiet canal in the north of Gion with willow trees, stone paving and old teahouses right on the water. Many people find it the prettiest corner of Gion, above all after dark." },
    "kiyamachi": { name: "Kiyamachi", ja: "木屋町", at: [35.00636, 135.77052], about: "Bars and izakaya along a small canal.",
      story: "A street along the narrow Takase canal, one block from Pontocho. It is livelier and more casual, with izakaya, bars and late-night food." },
    "gion-area": { name: "Gion area", at: [35.0036, 135.7752], photo: "tea", about: "Area guess only.",
      story: "A host prepares matcha in front of you, explains each step and serves it with a small sweet. At most places you then whisk your own bowl." },
    "lunch-area": { name: "Teramachi area", at: [35.0052, 135.7669], photo: "lunch", about: "Area guess only." },
    "yotsutsuji": { name: "Yotsutsuji viewpoint", ja: "四ツ辻", at: [34.96909, 135.78142], about: "City view partway up the Inari mountain." },
    "tofukuji": { name: "Tofuku-ji", ja: "東福寺", at: [34.97717, 135.77458], about: "Large Zen temple with a wooden bridge over a valley." },
    "sekihoji": { name: "Sekiho-ji", ja: "石峰寺", at: [34.96472, 135.77486], about: "Small quiet temple with a red gate." },
    "okochi": { name: "Okochi Sanso villa", ja: "大河内山荘", at: [35.01663, 135.66959], about: "Film star's hillside garden at the end of the bamboo grove.",
      story: "The hillside villa of a silent-film star, with gardens and views over Kyoto and the river gorge. The ticket includes a cup of matcha." },
    "nonomiya": { name: "Nonomiya Shrine", ja: "野宮神社", at: [35.01776, 135.67417], about: "Tiny shrine inside the bamboo." },
    "jojakkoji": { name: "Jojakko-ji", ja: "常寂光寺", at: [35.01969, 135.66865], about: "Hillside temple with a pagoda and fewer people." },
    "horinji": { name: "Horin-ji", ja: "法輪寺", at: [35.01, 135.67721], about: "Temple terrace above the river." },
    "kimono-forest": { name: "Kimono Forest", ja: "キモノフォレスト", at: [35.01529, 135.67845], about: "Pillars of kimono fabric at the tram station, lit after dark." },
    "kameyama": { name: "Arashiyama Park, Kameyama", ja: "嵐山公園 亀山地区", at: [35.01487, 135.6711], about: "Free park with a view into the river gorge." },
    "kyoto-tower": { name: "Kyoto Tower", ja: "京都タワー", at: [34.98755, 135.75933], about: "Viewing deck across from the station." },
    "higashi-honganji": { name: "Higashi Hongan-ji", ja: "東本願寺", at: [34.99123, 135.75839], about: "One of the largest wooden halls in Japan." },
    "shoseien": { name: "Shosei-en garden", ja: "渉成園", at: [34.99135, 135.763], about: "Quiet pond garden near the station." },
    "rokkakudo": { name: "Rokkaku-do", ja: "六角堂", at: [35.00763, 135.76035], about: "Six-sided temple hidden between office buildings." },
    "bukkoji": { name: "Bukko-ji", ja: "佛光寺", at: [35.00091, 135.76227], about: "Calm temple yard close to Shijo." },
    "daimaru": { name: "Daimaru food hall", ja: "大丸京都店", at: [35.00437, 135.7619], about: "Department store basement full of food.",
      story: "The basement is a whole floor of bento, sushi, sweets and pastries. Ready-made food is often marked down near closing time." },
    "takashimaya": { name: "Takashimaya food hall", ja: "京都髙島屋", at: [35.00307, 135.76843], about: "Department store basement full of food.",
      story: "A department store at Shijo Kawaramachi with a big basement food floor. Nintendo Kyoto is in the same complex." },
    "pokemon": { name: "Pokemon Center Kyoto", ja: "ポケモンセンターキョウト", at: [35.00337, 135.75837], about: "In SUINA Muromachi, 2nd floor. 10:00 AM to 8:00 PM.",
      story: "Official Pokemon store with Kyoto-only goods. In SUINA Muromachi, 2nd floor. 10:00 AM to 8:00 PM." },
    "nintendo": { name: "Nintendo Kyoto", at: [35.00341, 135.76804], about: "At Takashimaya. 10:00 AM to 8:00 PM.",
      story: "Nintendo's own store, with Mario, Zelda, Animal Crossing and Splatoon goods, and games to try. At Takashimaya. 10:00 AM to 8:00 PM." },
    "teramachi": { name: "Teramachi arcade", ja: "寺町通", at: [35.00616, 135.76694], about: "Covered shopping street.",
      story: "A long covered shopping street with clothes, tea, incense, books and snacks. It runs side by side with Shinkyogoku." },
    "shinkyogoku": { name: "Shinkyogoku arcade", ja: "新京極通", at: [35.00621, 135.76732], about: "Covered shopping street next to Teramachi.",
      story: "A covered arcade with souvenirs, game centers, cheap food and a few tiny temples squeezed between the shops." },
    "nishiki-tenmangu": { name: "Nishiki Tenmangu", ja: "錦天満宮", at: [35.00506, 135.76742], about: "Small lantern-lit shrine at the end of Nishiki Market." },
    "yasaka": { name: "Yasaka Shrine", ja: "八坂神社", at: [35.0036, 135.77826], about: "Rows of lanterns. Grounds open 24 hours.",
      story: "The big red shrine at the east end of Shijo street. Rows of paper lanterns on its stage light up at night. Free, and the grounds are open 24 hours." },
    "maruyama": { name: "Maruyama Park", ja: "円山公園", at: [35.00376, 135.78148], about: "Park with ponds, right behind Yasaka Shrine." },
    "kenninji": { name: "Kennin-ji", ja: "建仁寺", at: [35.00026, 135.77374], about: "Old Zen temple at the end of Hanamikoji." },
    "kodaiji": { name: "Kodai-ji", ja: "高台寺", at: [35.0003, 135.7806], about: "Temple with gardens just off Ninenzaka." },
    "yasaka-pagoda": { name: "Yasaka no To", ja: "八坂の塔", at: [34.99849, 135.77932], about: "The five-story pagoda from the postcards." },
    "koshindo": { name: "Yasaka Koshin-do", ja: "八坂庚申堂", at: [34.99837, 135.77876], about: "Little temple covered in colorful cloth balls." },
    "kamo-river": { name: "Kamo River bank", ja: "鴨川", at: [35.00382, 135.7715], about: "Where people sit by the water in the evening.",
      story: "The wide river through the middle of Kyoto, with paths on both banks. In the evening people sit along the water with drinks and food." },
    "arcade": { name: "Game centers", at: [35.00716, 135.76739], about: "GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi.",
      story: "Claw machines, rhythm games and photo booths over several floors. GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi." },
    "miyako-odori": { name: "Gion Kobu Kaburenjo", ja: "祇園甲部歌舞練場", at: [35.00162, 135.77557], about: "The theater for Miyako Odori.",
      story: "Gion's geiko and maiko perform this spring dance show every April, with live music and bright stage sets. It has run since 1872." },
    "philosophers-path": { name: "Philosopher's Path", ja: "哲学の道", at: [35.02158, 135.79468], about: "Canal-side walk under trees.",
      story: "A stone path of about 2 km along a small canal, lined with cherry trees. It is named after a philosopher who walked it every day. Small cafes and temples sit along the way." },
    "ginkakuji": { name: "Ginkaku-ji", ja: "銀閣寺", at: [35.0269, 135.79837], about: "Silver Pavilion with a raked sand garden.",
      story: "The \"Silver Pavilion\", which was never covered in silver. It has a raked sand garden with a tall sand cone, and a mossy path up the hill with a view." },
    "nanzenji": { name: "Nanzen-ji", ja: "南禅寺", at: [35.01153, 135.79272], about: "Large temple with a huge gate.",
      story: "One of Kyoto's most important Zen temples, below the eastern hills. You can climb its giant wooden gate for a view of the city." },
    "suirokaku": { name: "Suirokaku", ja: "水路閣", at: [35.01059, 135.79363], about: "Old brick aqueduct inside the Nanzen-ji grounds.",
      story: "A red brick aqueduct from the 1880s that crosses the Nanzen-ji grounds. Water still runs along the top, and the arches are a favorite photo spot." }
  },

  days: [
    {
      id: "thu22", tab: "Thu 22", title: "Thursday, April 22", theme: "Bullet train, then Arashiyama", hero: "bamboo", travel: ["tokyo", "kyoto"],
      stops: [
        { time: "7:45 AM", place: "shinjuku", title: "Leave Shinjuku", detail: "Wake up at about 7:00 AM.",
          next: { mode: "train", min: "20 min", how: "Yamanote line to Shinagawa, no change", walk: "Not walkable" } },
        { time: "8:30 AM", place: "shinagawa", title: "Bullet train to Kyoto", detail: "Train not picked yet. Sit on the right side for Mt Fuji, seat E.",
          next: { mode: "train", min: "2 h 15 min", how: "Nozomi to Kyoto, no change", walk: "Not walkable" } },
        { time: "10:45 AM", place: "kyoto-station", title: "Arrive in Kyoto",
          next: { mode: "train", min: "15 min", how: "Subway Karasuma line to Shijo", walk: "Walkable, but 30 min with bags" },
          nearby: [["kyoto-tower", 2], ["higashi-honganji", 11], ["shoseien", 13]] },
        { time: "11:15 AM", place: "shijo", title: "Drop bags, then lunch around Shijo", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "train", min: "45 min", leave: "12:30 PM", how: "Hankyu from Karasuma, change at Katsura, then walk from Arashiyama Station", walk: "Not walkable, over 2 hours" },
          nearby: [["pokemon", 3], ["daimaru", 4], ["rokkakudo", 7], ["nishiki", 8]] },
        { time: "1:15 PM", place: "monkey-park", title: "Arashiyama Monkey Park Iwatayama", detail: "Includes the climb up. Last entry is about 4:00 PM.",
          next: { mode: "walk", min: "15 to 20 min", leave: "2:45 PM", how: "From the park gate at the bottom of the hill, over the bridge. From the top, 27 min", walk: "Walkable" },
          nearby: [["horinji", 17], ["kimono-forest", 19]] },
        { time: "3:05 PM", place: "bamboo", title: "Chikurin no Komichi", detail: "30 to 40 minutes.",
          next: { mode: "walk", min: "5 min", how: "Tenryu-ji is right beside the bamboo", walk: "Walkable" },
          nearby: [["nonomiya", 3], ["okochi", 5], ["kameyama", 6], ["jojakkoji", 10]] },
        { time: "3:45 PM", place: "tenryuji", title: "Tenryu-ji or other temples", detail: "Last entry at Tenryu-ji is 4:50 PM.",
          next: { mode: "walk", min: "11 min", how: "Down the main street to the river", walk: "Walkable" },
          nearby: [["nonomiya", 5], ["okochi", 6], ["kameyama", 8], ["kimono-forest", 9]] },
        { time: "After that", place: "togetsukyo", title: "Togetsukyo Bridge",
          next: { mode: "train", min: "30 min", leave: "5:00 PM", how: "Hankyu from Arashiyama, change at Katsura, to Karasuma", walk: "Not walkable, almost 2 hours" },
          nearby: [["kimono-forest", 5], ["horinji", 7], ["kameyama", 11]] },
        { time: "5:30 PM", place: "shijo", title: "Back at Shijo",
          next: { mode: "walk", min: "16 min", how: "East along Shijo street", walk: "Walkable" },
          nearby: [["pokemon", 3], ["daimaru", 4], ["nintendo", 9], ["teramachi", 12]] },
        { time: "6:30 PM", place: "pontocho", title: "Dinner in Pontocho",
          nearby: [["kiyamachi", 1], ["kamo-river", 5], ["shirakawa", 9], ["yasaka", 13]] }
      ]
    },
    {
      id: "fri23", tab: "Fri 23", title: "Friday, April 23", theme: "Red gates, market, old streets", hero: "inari",
      stops: [
        { time: "6:20 AM", place: "shijo", title: "Leave the hotel", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "train", min: "40 min", how: "Walk or ride to Gion-Shijo, then Keihan local train to Fushimi-Inari, 10 min on the train", walk: "Not walkable, 1 h 10 min" } },
        { time: "7:00 AM", place: "inari", title: "Fushimi Inari Taisha", detail: "In normal clothes. Quietest before 8:00 AM.",
          next: { mode: "walk", min: "6 min", how: "Back toward the train stations", walk: "Walkable" },
          nearby: [["sekihoji", 6], ["tofukuji", 18], ["yotsutsuji", 35, "uphill, 30 to 40 min"]] },
        { time: "9:00 AM", place: "kimono", title: "Kimono, or a slow breakfast", undecided: "Kimono not decided. The group still has to choose.",
          detail: "Kimono here: fitting at 9:00 AM, walk the lower gates, return it by 11:15 AM. Shops: MOCOMOCO (pinned), First and Ookini. Other choice: rent in Higashiyama at 10:00 AM and wear it around Kiyomizu-dera.",
          next: { mode: "train", min: "30 min", how: "Keihan from Fushimi-Inari to Gion-Shijo, then walk west", walk: "Not walkable, 1 hour" },
          nearby: [["sekihoji", 12], ["tofukuji", 19]] },
        { time: "12:00 PM", place: "nishiki", title: "Nishiki Market for lunch", detail: "Many stalls close at 5:00 to 6:00 PM.",
          next: { mode: "taxi", min: "10 to 15 min", how: "Taxi, then a short uphill walk. More in traffic", walk: "Walkable, but 37 min and uphill" },
          nearby: [["nishiki-tenmangu", 2], ["teramachi", 3], ["nintendo", 5], ["rokkakudo", 10]] },
        { time: "2:00 PM", place: "kiyomizu", title: "Kiyomizu-dera", detail: "Open 6:00 AM to about 6:00 PM.",
          next: { mode: "walk", min: "9 min", how: "Downhill on stone lanes and steps", walk: "Walkable" },
          nearby: [["yasaka-pagoda", 14], ["koshindo", 15], ["kodaiji", 17]] },
        { time: "After that", place: "sannenzaka", title: "Sannenzaka and Ninenzaka",
          next: { mode: "walk", min: "15 min", how: "Through Ninenzaka, then west into Gion", walk: "Walkable" },
          nearby: [["ninenzaka", 3], ["yasaka-pagoda", 5], ["koshindo", 6], ["kodaiji", 8]] },
        { time: "5:30 PM", place: "hanamikoji", title: "Hanamikoji, Gion",
          next: { mode: "walk", min: "7 min", how: "North across Shijo street", walk: "Walkable" },
          nearby: [["kenninji", 4], ["yasaka", 8], ["kamo-river", 8], ["maruyama", 12]] },
        { time: "After that", place: "shirakawa", title: "Gion Shirakawa",
          next: { mode: "walk", min: "11 min", how: "Over the river to Kiyamachi. No walk needed if you eat in Gion", walk: "Walkable" },
          nearby: [["kamo-river", 6], ["yasaka", 7], ["pontocho", 9]] },
        { time: "7:00 PM", place: "kiyamachi", title: "Dinner in Gion or Kiyamachi", detail: "The pin shows Kiyamachi.",
          nearby: [["pontocho", 1], ["kamo-river", 5], ["shinkyogoku", 6]] }
      ]
    },
    {
      id: "sat24", tab: "Sat 24", title: "Saturday, April 24", theme: "Tea and lunch, then a night out", hero: "shirakawa", travel: ["kyoto", "osaka"],
      stops: [
        { time: "9:30 AM", place: "shijo", title: "Check out, leave bags", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "walk", min: "20 min", how: "Only if the tea ceremony is in Gion. Depends on the place you pick", walk: "Walkable" },
          nearby: [["daimaru", 4], ["rokkakudo", 7], ["bukkoji", 8], ["nishiki", 8]] },
        { time: "10:30 AM", place: "gion-area", title: "Tea ceremony", detail: "45 to 90 minutes.", undecided: "Place not chosen yet. The pin is only a guess at the area.",
          next: { mode: "walk", min: "13 min", how: "West over the river. Depends on the places you pick", walk: "Walkable" },
          nearby: [["yasaka", 5], ["shirakawa", 3], ["kenninji", 6]] },
        { time: "12:30 PM", place: "lunch-area", title: "Lunch", detail: "The pin is only a guess at the area.",
          next: { mode: "walk", min: "10 min", how: "West along Shijo street", walk: "Walkable" },
          nearby: [["nishiki-tenmangu", 1], ["teramachi", 2], ["nintendo", 4], ["takashimaya", 4]] },
        { time: "1:30 PM", place: "shijo", title: "Pick up bags and leave for Osaka", detail: "Any time after lunch works. Leaving early means a rest before Saturday night in Osaka. If you want more Kyoto first, see the ideas tab for Nanzen-ji and the Philosopher's Path.",
          next: { mode: "train", min: "1 h 10 min", how: "Hankyu from Karasuma to Osaka-Umeda, 40 to 45 min, then the Midosuji subway to Namba", walk: "Not walkable" },
          nearby: [["pokemon", 3], ["daimaru", 4], ["nishiki", 8], ["teramachi", 12]] },
        { time: "3:00 PM", place: "namba", title: "Check in, rest", undecided: "Hotel not booked yet. The pin is between Namba Station and Dotonbori.",
          next: { mode: "walk", min: "4 min", how: "North to the canal", walk: "Walkable" }, nearby: [["doguyasuji", 5], ["kuromon", 8]] },
        { time: "6:30 PM", place: "dotonbori", title: "Dinner in Dotonbori", detail: "Street food also works.",
          next: { mode: "walk", min: "3 min", how: "One block south, behind the neon", walk: "Walkable" }, nearby: [["shinsaibashi", 6]] },
        { time: "8:00 PM", place: "hozenji", title: "Hozenji Yokocho",
          next: { mode: "walk", min: "11 min", how: "Over the canal and west", walk: "Walkable" }, nearby: [["round1", 3]] },
        { time: "9:30 PM", place: "amerikamura", title: "Saturday night out", detail: "Bring your passport as ID.", nearby: [["round1", 14]] }
      ]
    }
  ],

  lists: [
    {
      id: "evenings", tab: "Evenings", title: "Evenings around Shijo", theme: "Walking times start from Shijo Karasuma", hero: "pontocho",
      groups: [
        { title: "Before 8:00 PM", items: [
          { place: "teramachi", min: 12 }, { place: "shinkyogoku", min: 12 }, { place: "daimaru", min: 4 },
          { place: "takashimaya", min: 10 }, { place: "nintendo", min: 9 }, { place: "pokemon", min: 3 } ] },
        { title: "After 8:00 PM", items: [
          { place: "yasaka", min: 23 }, { place: "kamo-river", min: 14 }, { place: "kiyamachi", min: 16 },
          { place: "pontocho", min: 16 }, { place: "arcade", min: 14 } ] }
      ],
      foot: "Also possible: the hotel bath, if the hotel you choose has one."
    },
    {
      id: "ideas", tab: "Ideas", title: "Ideas to look at", theme: "Not added to the plan. Pick what you like", hero: "nanzenji",
      groups: [
        { title: "Still deciding", items: [
          { place: "hanamikoji", title: "Hanamikoji at dusk", text: "Already penciled in for Friday at 5:30 PM." },
          { place: "miyako-odori", title: "Miyako Odori, the Gion geiko dance", text: "April 1 to 30, at 12:30, 2:30 and 4:30 PM. 1 hour. Tickets go on sale January 6, 2027 at 10:00 AM Japan time (January 5, 8:00 PM Eastern). No refunds." },
          { place: "philosophers-path", title: "Philosopher's Path", text: "Fits Saturday after lunch. 17 min on foot from Nanzen-ji." },
          { place: "ginkakuji", title: "Ginkaku-ji", text: "At the north end of the Philosopher's Path, 11 min from the middle of it." },
          { place: "nanzenji", title: "Nanzen-ji", text: "Fits Saturday after lunch. 50 min on foot from Shijo, so take a train or taxi." },
          { place: "suirokaku", title: "Suirokaku, the brick aqueduct", text: "Inside Nanzen-ji, 3 min from the main gate." },
          { place: "okochi", title: "Okochi Sanso villa", text: "Fits Thursday. 5 min from Chikurin no Komichi." } ] }
      ]
    }
  ]
});
