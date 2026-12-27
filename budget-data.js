// The numbers on budget.html, all per person. yen: a price in yen, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked. guess: no price was found.
// This is the only page that may show first names and points (the owner asked for both on 2026-12-27). Never put last names, booking codes, ticket or seat numbers here.
// An id is the key of saved edits and shared links: never reuse or rename one.
// n + unit: an amount times a count that can be changed, and "times" multiplies it once more. cash: the part of the "Yen cash" card it belongs to.
window.BUDGET = {
  rate: 161.68,
  people: { a: "Alan", m: "Melly", t: "Thomas", g: "Megan" },
  couples: [["a", "m"], ["t", "g"]],
  views: [["a"], ["m"], ["t"], ["g"], ["a", "m"], ["t", "g"], ["a", "m", "t", "g"]],
  // Each couple picks its own ticket and hotels: pick is [first couple, second couple]. cash: what "All cash" swaps an option for. room: one price for the two people in a room.
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#257de0", about: "IAD ⇄ HND, 2 checked bags included", side: 1, rows: [
      { id: "flight", split: true, pick: ["points", "mix"], cash: { points: "cash", mix: "cash" }, options: [
        { id: "points", name: "Points ticket", usd: 138, note: "110,000 points each" },
        { id: "mix", name: "Points and cash ticket", usd: 439, note: "88,000 points each" },
        { id: "cash", name: "Cash ticket", usd: 1566, note: "Expedia" }] }] },
    { id: "hotels", name: "Hotels", icon: "hotel", color: "#d95d1a", about: "17 nights, one room per couple", side: 1, rows: [
      { id: "shinjuku", name: "Shinjuku", nights: 5, room: true, pick: ["gracery-sup", "gracery-sup"], options: [
        { id: "gracery-sup", name: "Gracery, Superior Double", couple: 1276, note: "215 sq ft" },
        { id: "gracery", name: "Gracery, Double", couple: 1067, note: "194 sq ft" },
        { id: "villa", name: "Villa Fontaine, Superior Queen", couple: 1174, note: "194 sq ft" },
        { id: "granbell-sj", name: "Granbell, Superior Double", couple: 958, note: "183 sq ft" },
        { id: "apa", name: "APA Kabukicho Chuo", couple: 956, note: "118 sq ft" },
        { id: "via-sj", name: "Via Inn", couple: 895, note: "137 sq ft" }] },
      { id: "osaka", name: "Osaka", nights: 9, room: true, pick: ["iam", "iam"], options: [
        { id: "iam", name: "IAM Hotel, queen bed", couple: 993, note: "155 sq ft" },
        { id: "iam-sup", name: "IAM Hotel, Superior Double", couple: 1548, note: "178 sq ft" },
        { id: "vista", name: "Hotel Vista Osaka Namba", couple: 623, note: "Two single beds" },
        { id: "via-os", name: "Via Inn Shinsaibashi", couple: 556, note: "140 sq ft" }] },
      { id: "shibuya", name: "Shibuya", nights: 3, room: true, split: true, pick: ["hyatt-points", "granbell"], cash: { "hyatt-points": "hyatt-cash" }, options: [
        { id: "hyatt-points", name: "Hyatt House, on points", couple: 0, note: "75,000 points a room" },
        { id: "hyatt-cash", name: "Hyatt House, in cash", couple: 1808, note: "Same room" },
        { id: "granbell", name: "Granbell, Premier Double", couple: 646, note: "258 sq ft, 2 min to Hyatt House" },
        { id: "granbell-c", name: "Granbell, Comfort Double", couple: 591, note: "186 sq ft, 2 min" },
        { id: "mets-sb", name: "JR-East Hotel Mets", couple: 697, note: "172 sq ft, 5 min" },
        { id: "stream-sb", name: "Shibuya Stream Hotel", couple: 1115, note: "215 sq ft, 5 min" },
        { id: "shinmin-sb", name: "Tokyu Stay Shin-Minamiguchi", couple: 627, note: "161 sq ft, 8 min" },
        { id: "rei-sb", name: "Shibuya Tokyu REI", couple: 523, note: "145 sq ft, 10 min" },
        { id: "apa-sb", name: "APA Shibuya Dogenzakaue", couple: 463, note: "118 sq ft, 11 min" },
        { id: "tokyu-sb", name: "Tokyu Stay Shibuya", couple: 744, note: "215 sq ft, 12 min" },
        { id: "en-sb", name: "EN Hotel Shibuya", couple: 410, note: "161 sq ft, 14 min" }] }] },
    { id: "food", name: "Food and drinks", icon: "ramen_dining", color: "#0f8f74", about: "Per person, drinks included", side: 1, rows: [
      { id: "meals", name: "Normal days", usd: 60, unit: "a day", n: 18, count: "days", cash: "food" },
      { id: "nice", name: "Expensive meals", usd: 150, unit: "a meal", n: 3, count: "meals" }] },
    // tiles: buttons with a photo. photo is an id in photos-*.js. free: stops on the plan that cost nothing.
    { id: "fun", name: "Activities", icon: "attractions", color: "#6a4ce2", about: "Tap to add or remove", tiles: true, add: true, rows: [
      { id: "disney", name: "DisneySea", yen: 10900, photo: "disneysea" },
      { id: "passes", name: "4 Disney fast passes", yen: 9000, photo: "soaring" },
      { id: "bath", name: "Hakone private bath", yen: 5700, photo: "hakone-yumoto" },
      { id: "kimono", name: "Kimono and tea", yen: 5000, photo: "kimono" },
      { id: "capybara", name: "Capybara cafe", yen: 4000, photo: "takeshita" },
      { id: "teamlab", name: "teamLab Planets", yen: 3800, photo: "teamlab-planets" },
      { id: "sky", name: "Shibuya Sky", yen: 3400, photo: "shibuya-sky" },
      { id: "tsutenkaku", name: "Tsutenkaku and slide", yen: 2700, photo: "tsutenkaku" },
      { id: "ikoma", name: "Ikoma rides", yen: 2400, photo: "ikoma", cash: "tickets" },
      { id: "umeda", name: "Umeda Sky", yen: 2000, photo: "umeda-sky" },
      { id: "tower", name: "Tokyo Tower", yen: 1500, photo: "tokyo-tower" },
      { id: "todaiji", name: "Todai-ji Buddha", yen: 800, photo: "todaiji", cash: "tickets" },
      { id: "monkey", name: "Monkey Park", yen: 800, photo: "monkey-park", cash: "tickets" },
      { id: "kiyomizu", name: "Kiyomizu Temple", yen: 500, photo: "kiyomizu", cash: "tickets" },
      { id: "tenryuji", name: "Tenryu-ji garden", yen: 500, photo: "tenryuji", cash: "tickets" },
      { id: "katsuoji", name: "Katsuo-ji Temple", yen: 500, photo: "katsuoji", cash: "tickets" },
      { id: "noodles", name: "Cup Noodles", yen: 500, photo: "cup-noodles", cash: "tickets" },
      { id: "massage", name: "Head massage", yen: 11000, off: true, maybe: true },
      { id: "sumo", name: "Sumo show", yen: 12000, off: true, maybe: true },
      { id: "kart", name: "Street go-karts", yen: 12000, off: true, maybe: true },
      { id: "samurai", name: "Samurai show", yen: 7000, off: true, maybe: true },
      { id: "pokepark", name: "PokéPark Kanto", yen: 4700, off: true, maybe: true },
      { id: "ghibli", name: "Ghibli Museum", yen: 1000, off: true, maybe: true, photo: "ghibli" }],
      free: ["Senso-ji Temple", "Hakone Shrine", "Tsukiji Market", "Zojo-ji Temple", "Ginza", "Dotonbori", "Fushimi Inari", "Gion", "Kuromon Market", "Den Den Town", "Nara Park", "Shinsaibashi", "Bamboo Forest", "Nishiki Market", "Minoh Falls", "Meiji Shrine", "Harajuku", "Akihabara"] },
    { id: "move", name: "Transportation", icon: "train", color: "#b97a00", about: "Averages, not every ride", side: 1, add: true, rows: [
      { id: "nozomi", name: "Bullet trains", yen: 14720, unit: "a ride", n: 2, count: "rides" },
      { id: "airbus", name: "Airport bus", yen: 1350, unit: "a ride", n: 2, count: "rides" },
      { id: "hakone", name: "Hakone pass and train", yen: 9400 },
      { id: "city-tokyo", name: "Tokyo subway", yen: 210, unit: "a ride", n: 4, count: "a day", times: 7, timesOf: "days", cash: "rides" },
      { id: "city-osaka", name: "Osaka subway", yen: 240, unit: "a ride", n: 3, count: "a day", times: 5, timesOf: "days", cash: "rides" },
      { id: "daytrips", name: "Kyoto and Nara trips", yen: 1950, unit: "a trip", n: 3, count: "trips", cash: "rides" },
      { id: "cars", name: "Taxi and Uber", yen: 510, unit: "your share", n: 9, count: "rides" }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#c23b8a", about: "Guesses, change them", side: 2, add: true, rows: [
      { id: "clothes", name: "Clothes and shoes", usd: 400 },
      { id: "anime", name: "Anime and games", usd: 200 },
      { id: "gifts", name: "Gifts and snacks", usd: 200 },
      { id: "donki", name: "Beauty and Don Quijote", usd: 200 }] },
    { id: "misc", name: "Miscellaneous", icon: "suitcase", color: "#3f7d20", about: "", side: 2, add: true, rows: [
      { id: "ship", name: "Suitcase shipping", yen: 3160, unit: "a bag", n: 2, count: "bags", times: 2, timesOf: "moves" },
      { id: "esim", name: "eSIM", pick: ["airalo", "airalo"], options: [
        { id: "airalo", name: "Airalo, 20 GB", usd: 25, note: "30 days" },
        { id: "saily", name: "Saily, 20 GB", usd: 25, note: "30 days" },
        { id: "ubigi", name: "Ubigi, 25 GB", usd: 32, note: "30 days, widest coverage" },
        { id: "world", name: "World eSIM, 20 GB", usd: 18, note: "30 days" }] },
      { id: "laundry", name: "Laundry", usd: 15, guess: true, cash: "small" },
      { id: "lockers", name: "Lockers", usd: 10, guess: true, cash: "small" },
      { id: "changes", name: "Change of plans", usd: 100, guess: true }] }
  ],
  // The yen cash card. Food is paid partly in cash (the share can be switched), the rest of these fully in cash.
  yenCash: { shares: [30, 40, 50], share: 40, parts: { food: "Normal food days", rides: "Subway and day trips", tickets: "Temples and small tickets", small: "Laundry and lockers" } }
};
