// The Kyoto plan. Edit this file to change the trip; the design lives in style.css and app.js.
// Public page rule: no hotel names, flight details, prices, points or last names in here.
//
// places: every spot once, with its real position [latitude, longitude].
// days > stops: what happens, in order. "place" points to a key in places.
//   next: how to get to the following stop. mode is "walk", "train" or "taxi".
//   nearby: [place, walking minutes, optional note]
//   undecided: true marks the stop and gives it a dashed pin.
(window.TRIP_CITIES = window.TRIP_CITIES || []).push({
  id: "kyoto",
  name: "Kyoto",
  dates: "Apr 21 to 23, 2027",
  note: "Draft plan. All times are Japan time and all travel times are estimates.",

  places: {
    "kyoto-station": { name: "Kyoto Station", at: [34.98586, 135.75877], about: "Arrival by bullet train." },
    "shijo": { name: "Shijo Karasuma", at: [35.00369, 135.76045], about: "Home base area, with subway and Hankyu trains." },
    "monkey-park": { name: "Arashiyama Monkey Park", at: [35.00909, 135.67497], about: "Monkeys roam free at the top of a hill, with a view over the city." },
    "bamboo": { name: "Bamboo grove", at: [35.01682, 135.67229], about: "Short path between tall bamboo. Goes fast." },
    "tenryuji": { name: "Tenryu-ji", at: [35.01622, 135.67294], about: "Zen temple with a pond garden, next to the bamboo grove." },
    "togetsukyo": { name: "Togetsukyo Bridge", at: [35.01287, 135.67776], about: "Wide river, long bridge, hills behind it." },
    "pontocho": { name: "Pontocho", at: [35.00598, 135.77107], about: "Narrow lantern-lit alley full of restaurants." },
    "inari": { name: "Fushimi Inari", at: [34.96717, 135.77335], about: "Thousands of red gates up a mountain. Open 24 hours." },
    "kimono": { name: "Kimono shops by the shrine", at: [34.96862, 135.76973], about: "Rental shops near Fushimi Inari." },
    "nishiki": { name: "Nishiki Market", at: [35.00502, 135.76557], about: "Covered food street with snacks and small restaurants." },
    "kiyomizu": { name: "Kiyomizu-dera", at: [34.9943, 135.78444], about: "Hillside temple with a huge wooden stage." },
    "sannenzaka": { name: "Sannenzaka and Ninenzaka", at: [34.99634, 135.78088], about: "Old stone lanes with shops and cafes." },
    "ninenzaka": { name: "Ninenzaka", at: [34.99845, 135.78084], about: "The lower of the two old lanes." },
    "hanamikoji": { name: "Hanamikoji, Gion", at: [35.00162, 135.77513], about: "Wooden teahouses along the main Gion street. No photos on the private side alleys." },
    "shirakawa": { name: "Shirakawa canal", at: [35.00558, 135.7745], about: "Willows, a small bridge and old houses on the water." },
    "kiyamachi": { name: "Kiyamachi", at: [35.00636, 135.77052], about: "Bars and izakaya along a small canal." },
    "gion-area": { name: "Gion area", at: [35.0036, 135.7752], photo: "tea", about: "Area guess only." },
    "lunch-area": { name: "Teramachi area", at: [35.0052, 135.7669], photo: "lunch", about: "Area guess only." },
    "yotsutsuji": { name: "Yotsutsuji viewpoint", at: [34.96909, 135.78142], about: "City view partway up the Inari mountain." },
    "tofukuji": { name: "Tofuku-ji", at: [34.97717, 135.77458], about: "Large Zen temple with a wooden bridge over a valley." },
    "sekihoji": { name: "Sekiho-ji", at: [34.96472, 135.77486], about: "Small quiet temple with a red gate." },
    "okochi": { name: "Okochi Sanso villa", at: [35.01663, 135.66959], about: "Film star's hillside garden at the end of the bamboo grove." },
    "nonomiya": { name: "Nonomiya Shrine", at: [35.01776, 135.67417], about: "Tiny shrine inside the bamboo." },
    "jojakkoji": { name: "Jojakko-ji", at: [35.01969, 135.66865], about: "Hillside temple with a pagoda and fewer people." },
    "horinji": { name: "Horin-ji", at: [35.01, 135.67721], about: "Temple terrace above the river." },
    "kimono-forest": { name: "Kimono Forest", at: [35.01529, 135.67845], about: "Pillars of kimono fabric at the tram station, lit after dark." },
    "kameyama": { name: "Arashiyama Park lookout", at: [35.01487, 135.6711], about: "Free park with a view into the river gorge." },
    "kyoto-tower": { name: "Kyoto Tower", at: [34.98755, 135.75933], about: "Viewing deck across from the station." },
    "higashi-honganji": { name: "Higashi Hongan-ji", at: [34.99123, 135.75839], about: "One of the largest wooden halls in Japan." },
    "shoseien": { name: "Shosei-en garden", at: [34.99135, 135.763], about: "Quiet pond garden near the station." },
    "rokkakudo": { name: "Rokkaku-do", at: [35.00763, 135.76035], about: "Six-sided temple hidden between office buildings." },
    "bukkoji": { name: "Bukko-ji", at: [35.00091, 135.76227], about: "Calm temple yard close to Shijo." },
    "daimaru": { name: "Daimaru food hall", at: [35.00437, 135.7619], about: "Department store basement full of food." },
    "takashimaya": { name: "Takashimaya food hall", at: [35.00307, 135.76843], about: "Department store basement full of food." },
    "pokemon": { name: "Pokemon Center Kyoto", at: [35.00337, 135.75837], about: "In SUINA Muromachi, 2nd floor. 10:00 AM to 8:00 PM." },
    "nintendo": { name: "Nintendo Kyoto", at: [35.00341, 135.76804], about: "At Takashimaya. 10:00 AM to 8:00 PM." },
    "teramachi": { name: "Teramachi arcade", at: [35.00616, 135.76694], about: "Covered shopping street." },
    "shinkyogoku": { name: "Shinkyogoku arcade", at: [35.00621, 135.76732], about: "Covered shopping street next to Teramachi." },
    "nishiki-tenmangu": { name: "Nishiki Tenmangu", at: [35.00506, 135.76742], about: "Small lantern-lit shrine at the end of Nishiki Market." },
    "yasaka": { name: "Yasaka Shrine", at: [35.0036, 135.77826], about: "Rows of lanterns. Grounds open 24 hours." },
    "maruyama": { name: "Maruyama Park", at: [35.00376, 135.78148], about: "Park with ponds, right behind Yasaka Shrine." },
    "kenninji": { name: "Kennin-ji", at: [35.00026, 135.77374], about: "Old Zen temple at the end of Hanamikoji." },
    "kodaiji": { name: "Kodai-ji", at: [35.0003, 135.7806], about: "Temple with gardens just off Ninenzaka." },
    "yasaka-pagoda": { name: "Yasaka Pagoda", at: [34.99849, 135.77932], about: "The five-story pagoda from the postcards." },
    "koshindo": { name: "Yasaka Koshin-do", at: [34.99837, 135.77876], about: "Little temple covered in colorful cloth balls." },
    "kamo-river": { name: "Kamo River bank", at: [35.00382, 135.7715], about: "Where people sit by the water in the evening." },
    "arcade": { name: "Game centers", at: [35.00716, 135.76739], about: "GiGO in Shinkyogoku is the pinned one. There are more around Kawaramachi." },
    "miyako-odori": { name: "Miyako Odori theater", at: [35.00162, 135.77557], about: "Gion Kobu Kaburenjo." },
    "philosophers-path": { name: "Philosopher's Path", at: [35.02158, 135.79468], about: "Canal-side walk under trees." },
    "ginkakuji": { name: "Ginkaku-ji", at: [35.0269, 135.79837], about: "Silver Pavilion with a raked sand garden." },
    "nanzenji": { name: "Nanzen-ji", at: [35.01153, 135.79272], about: "Large temple with a huge gate." },
    "suirokaku": { name: "Nanzen-ji brick aqueduct", at: [35.01059, 135.79363], about: "Old brick arches inside the temple grounds." }
  },

  days: [
    {
      id: "wed", tab: "Wed 21", title: "Wednesday, April 21", theme: "Arrive, then Arashiyama",
      before: ["7:45 AM  Leave for the bullet train station", "8:30 AM  Bullet train to Kyoto. Exact train not picked yet"],
      stops: [
        { time: "10:45 AM", place: "kyoto-station", title: "Arrive in Kyoto",
          next: { mode: "train", min: "about 15 min", how: "Subway Karasuma line to Shijo", walk: "Walkable, but about 30 min with bags" },
          nearby: [["kyoto-tower", 2], ["higashi-honganji", 11], ["shoseien", 13]] },
        { time: "11:15 AM", place: "shijo", title: "Drop bags, then lunch around Shijo", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "train", min: "about 45 min", leave: "12:30 PM", how: "Hankyu from Karasuma, change at Katsura, then walk from Arashiyama Station", walk: "Not walkable, over 2 hours" },
          nearby: [["pokemon", 3], ["daimaru", 4], ["rokkakudo", 7], ["nishiki", 8]] },
        { time: "1:15 PM", place: "monkey-park", title: "Monkey park", detail: "Includes the climb up. Last entry is about 4:00 PM.",
          next: { mode: "walk", min: "15 to 20 min", leave: "2:45 PM", how: "From the park gate at the bottom of the hill, over the bridge. From the top, about 27 min", walk: "Walkable" },
          nearby: [["togetsukyo", 14], ["horinji", 17], ["kimono-forest", 19]] },
        { time: "3:05 PM", place: "bamboo", title: "Bamboo grove and pictures", detail: "30 to 40 minutes.",
          next: { mode: "walk", min: "about 5 min", how: "Tenryu-ji is right beside the grove", walk: "Walkable" },
          nearby: [["nonomiya", 3], ["okochi", 5], ["kameyama", 6], ["jojakkoji", 10]] },
        { time: "3:45 PM", place: "tenryuji", title: "Open time: Tenryu-ji or other temples", detail: "Last entry at Tenryu-ji is 4:50 PM.",
          next: { mode: "walk", min: "about 11 min", how: "Down the main street to the river", walk: "Walkable" },
          nearby: [["nonomiya", 5], ["okochi", 6], ["kameyama", 8], ["kimono-forest", 9]] },
        { time: "After that", place: "togetsukyo", title: "River by Togetsukyo Bridge",
          next: { mode: "train", min: "about 30 min", leave: "5:00 PM", how: "Hankyu from Arashiyama, change at Katsura, to Karasuma", walk: "Not walkable, almost 2 hours" },
          nearby: [["kimono-forest", 5], ["horinji", 7], ["kameyama", 11]] },
        { time: "5:30 PM", place: "shijo", title: "Back at Shijo",
          next: { mode: "walk", min: "about 16 min", how: "East along Shijo street", walk: "Walkable" },
          nearby: [["pokemon", 3], ["daimaru", 4], ["nintendo", 9], ["teramachi", 12]] },
        { time: "6:30 PM", place: "pontocho", title: "Dinner in Pontocho", undecided: "Restaurant not chosen yet.",
          nearby: [["kiyamachi", 1], ["kamo-river", 5], ["shirakawa", 9], ["yasaka", 13]] }
      ]
    },
    {
      id: "thu", tab: "Thu 22", title: "Thursday, April 22", theme: "Red gates, market, old streets",
      stops: [
        { time: "6:20 AM", place: "shijo", title: "Leave the hotel", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "train", min: "about 40 min", how: "Walk or ride to Gion-Shijo, then Keihan local train to Fushimi-Inari, about 10 min on the train", walk: "Not walkable, about 1 h 10 min" }, nearby: [] },
        { time: "7:00 AM", place: "inari", title: "Fushimi Inari", detail: "In normal clothes. Quietest before 8:00 AM.",
          next: { mode: "walk", min: "about 6 min", how: "Back toward the train stations", walk: "Walkable" },
          nearby: [["sekihoji", 6], ["tofukuji", 18], ["yotsutsuji", 35, "uphill, 30 to 40 min"]] },
        { time: "9:00 AM", place: "kimono", title: "Kimono pictures, or a slow breakfast", undecided: "Kimono not decided. The group still has to choose.",
          detail: "Kimono here: fitting at 9:00 AM, pictures at the lower gates, return it by about 11:15 AM. Shops: MOCOMOCO (pinned), First and Ookini. Other choice: rent in Higashiyama at 10:00 AM and wear it around Kiyomizu-dera.",
          next: { mode: "train", min: "about 30 min", how: "Keihan from Fushimi-Inari to Gion-Shijo, then walk west", walk: "Not walkable, about 1 hour" },
          nearby: [["sekihoji", 12], ["tofukuji", 19]] },
        { time: "12:00 PM", place: "nishiki", title: "Nishiki Market for lunch", detail: "Many stalls close at 5:00 to 6:00 PM.",
          next: { mode: "taxi", min: "10 to 15 min", how: "Taxi, then a short uphill walk. More in traffic", walk: "Walkable, but about 37 min and uphill" },
          nearby: [["nishiki-tenmangu", 2], ["teramachi", 3], ["nintendo", 5], ["rokkakudo", 10]] },
        { time: "2:00 PM", place: "kiyomizu", title: "Kiyomizu-dera", detail: "Open 6:00 AM to about 6:00 PM.",
          next: { mode: "walk", min: "about 9 min", how: "Downhill on stone lanes and steps", walk: "Walkable" },
          nearby: [["yasaka-pagoda", 14], ["koshindo", 15], ["kodaiji", 17]] },
        { time: "After that", place: "sannenzaka", title: "Sannenzaka and Ninenzaka",
          next: { mode: "walk", min: "about 15 min", how: "Through Ninenzaka, then west into Gion", walk: "Walkable" },
          nearby: [["ninenzaka", 3], ["yasaka-pagoda", 5], ["koshindo", 6], ["kodaiji", 8]] },
        { time: "5:30 PM", place: "hanamikoji", title: "Gion at dusk: Hanamikoji",
          next: { mode: "walk", min: "about 7 min", how: "North across Shijo street", walk: "Walkable" },
          nearby: [["kenninji", 4], ["yasaka", 8], ["kamo-river", 8], ["maruyama", 12]] },
        { time: "After that", place: "shirakawa", title: "Shirakawa canal",
          next: { mode: "walk", min: "about 11 min", how: "Over the river to Kiyamachi. No walk needed if you eat in Gion", walk: "Walkable" },
          nearby: [["kamo-river", 6], ["yasaka", 7], ["pontocho", 9]] },
        { time: "7:00 PM", place: "kiyamachi", title: "Dinner in Gion or Kiyamachi", undecided: "Area and restaurant not chosen yet. The pin shows Kiyamachi.",
          nearby: [["pontocho", 1], ["kamo-river", 5], ["shinkyogoku", 6], ["shirakawa", 11]] }
      ]
    },
    {
      id: "fri", tab: "Fri 23", title: "Friday, April 23", theme: "Tea, lunch, then Osaka",
      stops: [
        { time: "9:30 AM", place: "shijo", title: "Check out, leave bags", undecided: "Hotel not chosen yet. The pin is the Shijo Karasuma crossing.",
          next: { mode: "walk", min: "about 20 min", how: "Only if the tea ceremony is in Gion. Depends on the place you pick", walk: "Walkable" },
          nearby: [["daimaru", 4], ["rokkakudo", 7], ["bukkoji", 8], ["nishiki", 8]] },
        { time: "10:30 AM", place: "gion-area", title: "Tea ceremony", detail: "About 45 to 90 minutes.", undecided: "Place not chosen yet. The pin is only a guess at the area.",
          next: { mode: "walk", min: "about 13 min", how: "West over the river. Depends on the places you pick", walk: "Walkable" },
          nearby: [["yasaka", 5], ["shirakawa", 3], ["kenninji", 6]] },
        { time: "12:30 PM", place: "lunch-area", title: "Lunch", undecided: "Restaurant not chosen yet. The pin is only a guess at the area.",
          next: { mode: "walk", min: "about 10 min", how: "West along Shijo street", walk: "Walkable" },
          nearby: [["nishiki-tenmangu", 1], ["teramachi", 2], ["nintendo", 4], ["takashimaya", 4]] },
        { time: "1:30 PM", place: "shijo", title: "Pick up bags and leave for Osaka", detail: "Any time after lunch works. Leaving early means a rest before Friday night in Osaka. If you want more Kyoto first, see the ideas tab for Nanzen-ji and the Philosopher's Path.",
          next: { mode: "train", min: "40 to 45 min", how: "Hankyu from Karasuma to Osaka-Umeda, then subway to Namba", walk: "Not walkable", to: { name: "Osaka-Umeda Station", query: "Hankyu Osaka-umeda Station" } },
          nearby: [["pokemon", 3], ["daimaru", 4], ["nishiki", 8], ["teramachi", 12]] }
      ],
      after: ["Arrive in Osaka, rest", "Dinner around Dotonbori, then nightlife"]
    }
  ],

  lists: [
    {
      id: "evenings", tab: "Evenings", title: "Evenings around Shijo", theme: "Walking times start from Shijo Karasuma",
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
      id: "ideas", tab: "Ideas", title: "Ideas to look at", theme: "Not added to the plan. Pick what you like",
      groups: [
        { title: "Still deciding", items: [
          { place: "hanamikoji", title: "Gion at dusk", text: "Already penciled in for Thursday at 5:30 PM." },
          { place: "miyako-odori", title: "Miyako Odori, the Gion geiko dance", text: "April 1 to 30, at 12:30, 2:30 and 4:30 PM. About 1 hour. Tickets go on sale January 6, 2027 at 10:00 AM Japan time (January 5, 8:00 PM Eastern). No refunds." },
          { place: "philosophers-path", title: "Philosopher's Path", text: "Fits Friday after lunch. About 17 min on foot from Nanzen-ji." },
          { place: "ginkakuji", title: "Ginkaku-ji", text: "At the north end of the Philosopher's Path, about 11 min from the middle of it." },
          { place: "nanzenji", title: "Nanzen-ji", text: "Fits Friday after lunch. About 50 min on foot from Shijo, so take a train or taxi." },
          { place: "suirokaku", title: "The brick aqueduct", text: "Inside Nanzen-ji, about 3 min from the main gate." },
          { place: "okochi", title: "Okochi Sanso villa", text: "Fits Wednesday. About 5 min from the bamboo grove." } ] }
      ]
    }
  ]
});
