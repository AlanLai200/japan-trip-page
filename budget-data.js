// The numbers on budget.html, all per person. yen: a price in yen, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked.
// This is the only page that may show first names and points (the owner asked for both on 2026-12-27). Never put last names, booking codes, ticket or seat numbers here.
// An id is the key of saved edits and shared links: never reuse or rename one.
// n: how many of it, "share" divides it by the people who split it. per: shows what one of n costs. car: that price is for the whole car. step: a - and + change n for the couple. half: these people pay half of it. tick: a checkbox turns the line on and off. info: the text behind the i button.
// cash: this line is paid in yen cash and counts for the cash line in the total. day: the page of the trip where an activity stands, about: its text in the window.
window.BUDGET = {
  rate: 161.68,
  people: { a: "Alan", m: "Melly", t: "Thomas", g: "Megan" },
  couples: [["a", "m"], ["t", "g"]],
  views: [["a"], ["m"], ["t"], ["g"], ["a", "m"], ["t", "g"]],
  // side: the column. solo: the only line stands in the header. short: a shorter name. pick: [first couple, second couple]. swap: one checkbox instead of a list, [ticked, not ticked] for each couple.
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#257de0", side: 1, rows: [
      { id: "flight", name: "IAD ⇄ HND", pick: ["points", "mix"], swap: [["points", "cash"], ["mix", "cash"]], options: [
        { id: "points", usd: 138, info: "<b>110,000 points and $138 in fees</b> per person, both ways. The same ticket costs $1,566 in cash." },
        { id: "mix", usd: 439, info: "<b>88,000 points and $439</b> per person, both ways. The same ticket costs $1,566 in cash." },
        { id: "cash", usd: 1566, info: "<b>A cash ticket is $1,566</b> per person, both ways." }] }] },
    { id: "hotels", name: "Hotels", icon: "hotel", color: "#d95d1a", side: 1, rows: [
      { id: "shinjuku", name: "Shinjuku", nights: 5, pick: ["gracery-sup", "gracery-sup"], options: [
        { id: "gracery-sup", name: "Hotel Gracery", couple: 1276, note: "Superior Double Room, 215 sq ft" },
        { id: "gracery", name: "Hotel Gracery", couple: 1067, note: "Double Room, 194 sq ft" },
        { id: "villa", name: "Villa Fontaine", couple: 1174, note: "Superior Queen Room, 194 sq ft" },
        { id: "granbell-sj", name: "Granbell Hotel", couple: 958, note: "Superior Double Room, 183 sq ft" },
        { id: "apa", name: "APA Kabukicho Chuo", couple: 956, note: "Standard Double Room, 118 sq ft" },
        { id: "via-sj", name: "Via Inn", couple: 895, note: "Room for 2, 137 sq ft" }] },
      { id: "osaka", name: "Osaka", nights: 9, pick: ["iam", "iam"], options: [
        { id: "iam", name: "IAM Hotel", couple: 993, note: "Queen Bed Room, 155 sq ft" },
        { id: "iam-sup", name: "IAM Hotel", couple: 1548, note: "Superior Double Room, 178 sq ft" },
        { id: "vista", name: "Hotel Vista Namba", couple: 623, note: "Twin Room, Two Single Beds" },
        { id: "via-os", name: "Via Inn Shinsaibashi", couple: 556, note: "Double Room, 140 sq ft" }] },
      { id: "shibuya", name: "Shibuya", nights: 3, pick: ["hyatt-points", "granbell"], options: [
        { id: "hyatt-points", name: "Hyatt House", couple: 0, note: "King Bed Room, 75K Points", brief: "75K Points" },
        { id: "hyatt-cash", name: "Hyatt House", couple: 1523, note: "King Bed Room, Cash" },
        { id: "granbell", name: "Granbell Hotel", couple: 646, note: "Premier Double Room, 258 sq ft" },
        { id: "granbell-c", name: "Granbell Hotel", couple: 591, note: "Comfort Double Room, 186 sq ft" },
        { id: "mets-sb", name: "JR-East Hotel Mets", couple: 697, note: "Superior Room for 2, 172 sq ft" },
        { id: "stream-sb", name: "Stream Hotel", couple: 1115, note: "Double Room, 215 sq ft" },
        { id: "shinmin-sb", name: "Tokyu Stay Shin-Minamiguchi", couple: 627, note: "Standard Double Room, 161 sq ft" },
        { id: "rei-sb", name: "Tokyu REI Hotel", couple: 523, note: "Double Room, 145 sq ft" },
        { id: "apa-sb", name: "APA Dogenzakaue", couple: 463, note: "Small Double Room, 118 sq ft" },
        { id: "tokyu-sb", name: "Tokyu Stay", couple: 719, note: "Standard Double Room, 215 sq ft" },
        { id: "en-sb", name: "EN Hotel", couple: 410, note: "Superior Double Room, 161 sq ft" }] }] },
    { id: "food", name: "Food and Drinks", icon: "ramen_dining", color: "#0f8f74", side: 1, rows: [
      { id: "eat", name: "Food", usd: 50, n: 18, per: "a Day", info: "<b>Based on Ichiran:</b> a bowl with egg and pork is ¥1,620 ($10).<ul><li>Convenience store breakfast: $5</li><li>Ramen lunch with extra noodles: $12</li><li>Dinner: $23</li><li>Dessert and snacks: $10</li></ul>" },
      { id: "drinks", name: "Alcohol", usd: 30, half: ["t", "g"], n: 18, per: "a Day", info: "<b>One beer</b> is about ¥650 ($4). <b>One cocktail</b> is about ¥900 ($5.50).<ul><li>Alan and Melly: 2 beers and 4 cocktails a day, $30 each</li><li>Thomas and Megan: 1 beer and 2 cocktails a day, $15 each</li></ul>" },
      { id: "nice", name: "Expensive Meals", usd: 150, n: 3, per: "a Meal", note: "3 Meals" }] },
    { id: "move", name: "Transportation", icon: "train", color: "#b97a00", side: 1, rows: [
      { id: "bullet", name: "Bullet Train", yen: 29840, note: "Apr 21 and Apr 30" },
      { id: "airport-bus", name: "Airport Bus", yen: 2700, note: "Apr 16 and May 3", info: "<b>A shared bus with a seat for everyone.</b> No booking needed when seats are free. Suitcases go under the bus.<ul><li>Apr 16, Haneda to Shinjuku: ¥1,400, 35 to 65 min. It stops at Tokyu Kabukicho Tower, about 3 min on foot from Hotel Gracery. One bus every 1 to 2 hours in the afternoon.</li><li>May 3, Shibuya to Haneda: ¥1,300, 40 to 70 min. It stops at Cerulean Tower, near Hyatt House.</li></ul>" },
      { id: "trains", name: "Trains and Subway", usd: 125, note: "Tokyo, Osaka, Kyoto, Nara", info: "<b>One Suica card on the phone works everywhere we go.</b> Tap in, tap out, and top it up with a credit card.<ul><li>City ride: ¥180 to ¥300 ($1.11 to $1.86)</li><li>Kyoto or Nara and back: about ¥1,950 ($12)</li></ul>" },
      { id: "cars", name: "Uber Taxi", yen: 2800, n: 6, share: 4, per: "a Car", car: true, note: "6 Rides", info: "<b>Only where trains do not work well.</b> One car for all four, about ¥2,800 ($17) a ride on average.<ul><li>Apr 28: to Katsuo-ji Temple and on to Minoh Falls, 2 rides, about ¥5,500 together</li><li>4 rides home after the last train, about ¥2,600 each. That is about 2.5 miles at night.</li></ul>The Tokyo meter is ¥500 for the first km, then ¥100 for each 232 m, and 20% more after 10 PM. The app adds a small fee." }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#c23b8a", side: 1, solo: true, rows: [
      { id: "shop", name: "Shopping", usd: 1000 }] },
    { id: "misc", name: "Miscellaneous", icon: "suitcase", color: "#3f7d20", side: 1, rows: [
      { id: "ship", name: "Suitcase Shipping", yen: 3160, n: 4, note: "2 Bags, 2 Moves", tick: true },
      { id: "wash", name: "Laundry at IAM Hotel", yen: 600, n: 4, step: "Loads", share: 2, tick: true, cash: true, info: "<b>One load is washed and dried:</b> ¥300 to wash and ¥300 for 90 min in the dryer, ¥600 ($3.71). Two people wash together and split it.<ul><li>2 loads after we arrive in Osaka</li><li>2 loads before we leave</li></ul>" },
      { id: "esim", name: "eSIM", pick: ["iij50", "iij50"], options: [
        { id: "iij50", name: "IIJ, 50 GB", usd: 30, note: "30 Days, Docomo", url: "https://mobimatter.com/travel-esim/iij-japan-50-gb-esim" },
        { id: "airalo", name: "Airalo, 20 GB", usd: 25, note: "30 Days", url: "https://www.airalo.com/japan-esim" },
        { id: "ubigi50", name: "Ubigi, 50 GB", usd: 55, note: "30 Days, Docomo and KDDI", url: "https://cellulardata.ubigi.com/rates-and-coverage/japan-data-plans/japan-50gb-30-days/" }] },
      { id: "extra", name: "Just in Case", usd: 300, tick: true }] },
    // In the order of the trip. photo is an id in photos-*.js. off: starts under Optional. free: sights on the plan that cost nothing.
    { id: "fun", name: "Activities", icon: "attractions", color: "#6a4ce2", side: 2, add: true, rows: [
      { id: "sky", name: "Shibuya Sky", yen: 3400, photo: "shibuya-sky", day: "tokyo-sat17", about: "An open-air roof 229 meters up, above Shibuya Crossing." },
      { id: "hakone", name: "Hakone Pass and Train", yen: 9400, photo: "romancecar", day: "tokyo-sun18", about: "The Romancecar train from Shinjuku, and a pass for the mountain train, cable car, ropeway and pirate ship." },
      { id: "bath", name: "Hakone Private Bath", yen: 5700, photo: "private-bath", day: "tokyo-sun18", about: "A hot spring bath in a private room, only for us." },
      { id: "teamlab", name: "teamLab Planets", yen: 3800, photo: "teamlab-planets", day: "tokyo-mon19", about: "Digital art you walk through barefoot, partly in water." },
      { id: "tower", name: "Tokyo Tower", yen: 1500, photo: "tokyo-tower", day: "tokyo-mon19", about: "The red and white tower from 1958. The ticket is for the Main Deck." },
      { id: "disney", name: "DisneySea", yen: 10900, photo: "disneysea", day: "tokyo-tue20", about: "The Disney park that exists only in Japan." },
      { id: "passes", name: "4 Disney Fast Passes", yen: 9000, photo: "fantasy-springs", day: "tokyo-tue20", about: "Paid passes that skip the longest lines, for four rides." },
      { id: "kimono", name: "Kimono and Tea", yen: 5000, photo: "kimono", day: "osaka-fri23", about: "Rent a kimono near Kiyomizu Temple, walk through old Kyoto, and stop for tea." },
      { id: "kiyomizu", name: "Kiyomizu Temple", yen: 500, photo: "kiyomizu", cash: true, day: "osaka-fri23", about: "A hillside temple with a huge wooden stage and a view over Kyoto." },
      { id: "umeda", name: "Umeda Sky", yen: 2000, photo: "umeda-sky", day: "osaka-sat24", about: "An open-air ring on top of two towers in Osaka." },
      { id: "todaiji", name: "Todai-ji Buddha", yen: 800, photo: "todaiji", cash: true, day: "osaka-sun25", about: "A 15-meter bronze Buddha in a vast wooden hall, next to the deer of Nara." },
      { id: "ikoma", name: "Ikoma Rides", yen: 2400, photo: "ikoma", cash: true, day: "osaka-sun25", about: "Retro rides in an amusement park on top of a mountain." },
      { id: "tsutenkaku", name: "Tsutenkaku and Slide", yen: 2700, photo: "tsutenkaku", day: "osaka-mon26", about: "The tower of Shinsekai, with a slide down from it." },
      { id: "tenryuji", name: "Tenryu-ji Garden", yen: 500, photo: "tenryuji", cash: true, day: "osaka-tue27", about: "A Zen temple with a pond garden, next to the bamboo grove." },
      { id: "monkey", name: "Monkey Park", yen: 800, photo: "monkey-park", cash: true, day: "osaka-tue27", about: "Monkeys roam free on top of a hill, with a view over Kyoto." },
      { id: "noodles", name: "Cup Noodles Museum", yen: 500, photo: "cup-noodles", cash: true, day: "osaka-wed28", about: "Design your own cup of noodles and pick what goes in it." },
      { id: "katsuoji", name: "Katsuo-ji Temple", yen: 500, photo: "katsuoji", cash: true, day: "osaka-wed28", about: "A mountain temple full of little red daruma dolls." },
      { id: "capybara", name: "Capybara Cafe", yen: 4000, photo: "capybara", about: "About 30 to 40 minutes with capybaras, drink included. There are several in Tokyo." },
      { id: "massage", name: "Head Massage", yen: 11000, off: true, photo: "head-massage", about: "A Japanese head spa: a long scalp massage and hair wash." },
      { id: "sumo", name: "Sumo Show", yen: 12000, off: true, photo: "sumo", about: "A show with former sumo wrestlers, made for visitors." },
      { id: "kart", name: "Street Go-Karts", yen: 12000, off: true, photo: "go-kart", about: "Drive a go-kart in a costume on real streets. An international driving permit is needed." },
      { id: "samurai", name: "Samurai Show", yen: 7000, off: true, photo: "samurai-drums", about: "A loud samurai and festival show in Shinjuku, with lights and drums." },
      { id: "pokepark", name: "PokéPark Kanto", yen: 4700, off: true, photo: "pokepark", about: "An outdoor Pokémon park with a forest of life-size Pokémon." },
      { id: "ghibli", name: "Ghibli Museum", yen: 1000, off: true, photo: "ghibli", about: "A small museum by the makers of Totoro." },
      { id: "more", name: "More Activities", usd: 200, last: true }],
      free: ["Senso-ji Temple", "Hakone Shrine", "Zojo-ji Temple", "Fushimi Inari", "Nara Deer Park", "Bamboo Forest", "Minoh Falls", "Meiji Shrine"] }
  ],
  // Yen cash: this much a day for places that take no cards, plus every line above with cash: true.
  yenCash: { day: 1500, days: 18, info: "For what often takes only cash: small restaurants and bars, market stalls, temple tickets and coin laundry. A credit card or Suica pays for the rest. 7-Eleven ATMs in Japan take foreign debit cards." }
};
