// The numbers on budget.html, all per person. yen: a price in yen, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked.
// This is the only page that may show first names and points (the owner asked for both on 2026-12-27). Never put last names, booking codes, ticket or seat numbers here.
// An id is the key of saved edits and shared links: never reuse or rename one.
// n: how many of it, "share" divides it by the people who split it; the page shows and edits only the total. per: shows what one of n costs. half: these people pay half of it. tick: a checkbox turns the line on and off. info: the text behind the i button.
// cash: this line is paid in yen cash and counts for the cash card.
window.BUDGET = {
  rate: 161.68,
  people: { a: "Alan", m: "Melly", t: "Thomas", g: "Megan" },
  couples: [["a", "m"], ["t", "g"]],
  views: [["a"], ["m"], ["t"], ["g"], ["a", "m"], ["t", "g"]],
  // side: the column. solo: the only line stands in the header. short: a shorter name. pick: [first couple, second couple]. swap: one checkbox instead of a list, [ticked, not ticked] for each couple.
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#257de0", side: 1, rows: [
      { id: "flight", name: "IAD ⇄ HND", pick: ["points", "mix"], swap: [["points", "cash"], ["mix", "cash"]], label: ["Use Points", "Use Points and Cash"], options: [
        { id: "points", usd: 138, note: "110,000 Points + Fees" },
        { id: "mix", usd: 439, note: "88,000 Points + Cash" },
        { id: "cash", usd: 1566, note: "Cash Ticket" }] }] },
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
        { id: "hyatt-points", name: "Hyatt House", couple: 0, note: "King Bed Room, 75K Points" },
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
      { id: "eat", name: "Food", usd: 45, n: 18, per: "a Day" },
      { id: "drinks", name: "Alcohol", usd: 30, half: ["t", "g"], n: 18, per: "a Day" },
      { id: "nice", name: "Expensive Meals", usd: 150, n: 3, per: "a Meal", note: "3 Meals" }] },
    { id: "move", name: "Transportation", icon: "train", color: "#b97a00", side: 2, rows: [
      { id: "bullet", name: "Bullet Train, 2 Rides", yen: 29840, note: "Apr 21 and Apr 30" },
      { id: "airport-bus", name: "Airport Bus, 2 Rides", yen: 2700, note: "Apr 16 and May 3", info: "<b>Shinjuku stop:</b> in front of Tokyu Kabukicho Tower, about 3 min on foot from Hotel Gracery. ¥1,400, 35 to 65 min with traffic. Suitcases go under the bus.<br><b>Regular train:</b> ¥580, about 50 min, one change at Shinagawa with the bags, then 5 to 8 min on foot." },
      { id: "trains", name: "Trains and Subway", usd: 125, note: "Tokyo, Osaka, Kyoto and Nara", info: "<b>One Suica card on the phone works everywhere we go.</b> Tap in, tap out, and top it up with a credit card.<ul><li>City ride: ¥180 to ¥300 ($1.11 to $1.86)</li><li>Kyoto or Nara and back: about ¥1,950 ($12)</li></ul>" },
      { id: "taxi", name: "Uber Taxi", usd: 60, note: "12 Rides, 4 People in a Car", info: "<ul><li>Hotel to station with our suitcases: Apr 16, Apr 21 and Apr 30</li><li>Katsuo-ji Temple and Minoh Falls: Apr 28</li><li>Nights out after the last train, about midnight</li></ul>Split by 4, Uber is cheaper only under about 1 mile: $0.77 each for 0.6 miles, against $1.11 on the subway." }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#c23b8a", side: 2, solo: true, rows: [
      { id: "shop", name: "Shopping", usd: 1000 }] },
    { id: "misc", name: "Miscellaneous", icon: "suitcase", color: "#3f7d20", side: 2, rows: [
      { id: "ship", name: "Suitcase Shipping", yen: 3160, n: 4, note: "2 Bags, 2 Moves", tick: true },
      { id: "wash", name: "Laundry at IAM Hotel", yen: 600, n: 4, share: 2, note: "4 Loads per Couple", tick: true, cash: true },
      { id: "esim", name: "eSIM", pick: ["iij50", "iij50"], options: [
        { id: "iij50", name: "IIJ, 50 GB", usd: 30, note: "30 Days, Docomo", url: "https://mobimatter.com/travel-esim/iij-japan-50-gb-esim" },
        { id: "airalo", name: "Airalo, 20 GB", usd: 25, note: "30 Days", url: "https://www.airalo.com/japan-esim" },
        { id: "ubigi50", name: "Ubigi, 50 GB", usd: 55, note: "30 Days, Docomo and KDDI", url: "https://cellulardata.ubigi.com/rates-and-coverage/japan-data-plans/japan-50gb-30-days/" }] },
      { id: "extra", name: "Just in Case", usd: 300, tick: true }] },
    // In the order of the trip. photo is an id in photos-*.js. free: sights on the plan that cost nothing.
    { id: "fun", name: "Activities", icon: "attractions", color: "#6a4ce2", side: 3, add: true, rows: [
      { id: "more", name: "More Activities", usd: 200, note: "For Things We Add Later" },
      { id: "sky", name: "Shibuya Sky", yen: 3400, photo: "shibuya-sky" },
      { id: "hakone", name: "Hakone Pass and Train", yen: 9400, photo: "romancecar" },
      { id: "bath", name: "Hakone Private Bath", yen: 5700, photo: "private-bath" },
      { id: "teamlab", name: "teamLab Planets", yen: 3800, photo: "teamlab-planets" },
      { id: "tower", name: "Tokyo Tower", yen: 1500, photo: "tokyo-tower" },
      { id: "disney", name: "DisneySea", yen: 10900, photo: "disneysea" },
      { id: "passes", name: "4 Disney Fast Passes", yen: 9000, photo: "fantasy-springs" },
      { id: "kimono", name: "Kimono and Tea", yen: 5000, photo: "kimono" },
      { id: "kiyomizu", name: "Kiyomizu Temple", yen: 500, photo: "kiyomizu", cash: true },
      { id: "umeda", name: "Umeda Sky", yen: 2000, photo: "umeda-sky" },
      { id: "todaiji", name: "Todai-ji Buddha", yen: 800, photo: "todaiji", cash: true },
      { id: "ikoma", name: "Ikoma Rides", yen: 2400, photo: "ikoma", cash: true },
      { id: "tsutenkaku", name: "Tsutenkaku and Slide", yen: 2700, photo: "tsutenkaku" },
      { id: "tenryuji", name: "Tenryu-ji Garden", yen: 500, photo: "tenryuji", cash: true },
      { id: "monkey", name: "Monkey Park", yen: 800, photo: "monkey-park", cash: true },
      { id: "noodles", name: "Cup Noodles Museum", yen: 500, photo: "cup-noodles", cash: true },
      { id: "katsuoji", name: "Katsuo-ji Temple", yen: 500, photo: "katsuoji", cash: true },
      { id: "capybara", name: "Capybara Cafe", yen: 4000, photo: "capybara" },
      { id: "massage", name: "Head Massage", yen: 11000, off: true, maybe: true, photo: "head-massage" },
      { id: "sumo", name: "Sumo Show", yen: 12000, off: true, maybe: true, photo: "sumo" },
      { id: "kart", name: "Street Go-Karts", yen: 12000, off: true, maybe: true, photo: "go-kart" },
      { id: "samurai", name: "Samurai Show", yen: 7000, off: true, maybe: true, photo: "samurai-drums" },
      { id: "pokepark", name: "PokéPark Kanto", yen: 4700, off: true, maybe: true, photo: "pokepark" },
      { id: "ghibli", name: "Ghibli Museum", yen: 1000, off: true, maybe: true, photo: "ghibli" }],
      free: ["Senso-ji Temple", "Hakone Shrine", "Zojo-ji Temple", "Fushimi Inari", "Nara Deer Park", "Bamboo Forest", "Minoh Falls", "Meiji Shrine"] }
  ],
  // Yen cash: this much a day for places that take no cards, plus every line above with cash: true.
  yenCash: { day: 1500, days: 18, info: "For what often takes only cash: small restaurants and bars, market stalls, temple tickets and coin laundry. A credit card or Suica pays for the rest. 7-Eleven ATMs in Japan take foreign debit cards." }
};
