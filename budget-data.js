// The numbers on budget.html, all per person. yen: a price in yen, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked.
// This is the only page that may show first names and points (the owner asked for both on 2026-12-27). Never put last names, booking codes, ticket or seat numbers here.
// An id is the key of saved edits and shared links: never reuse or rename one.
// n + unit: an amount times a count that can be changed. "times" multiplies it once more, "share" divides it by the people in the car. tick: a checkbox turns the line on and off. info: the text behind the i button.
// cash: this line is paid in yen cash and counts for the cash card.
window.BUDGET = {
  rate: 161.68,
  people: { a: "Alan", m: "Melly", t: "Thomas", g: "Megan" },
  couples: [["a", "m"], ["t", "g"]],
  views: [["a"], ["m"], ["t"], ["g"], ["a", "m"], ["t", "g"]],
  // pick: [first couple, second couple]. swap: one checkbox instead of a list, [ticked, not ticked] for each couple.
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#257de0", side: 1, rows: [
      { id: "flight", name: "IAD ⇄ HND", pick: ["points", "mix"], swap: [["points", "cash"], ["mix", "cash"]], label: ["Use Points", "Use Points and Cash"], options: [
        { id: "points", usd: 138, note: "110,000 Points + Fees" },
        { id: "mix", usd: 439, note: "88,000 Points + Cash" },
        { id: "cash", usd: 1566, note: "Cash Ticket" }] }] },
    { id: "hotels", name: "Hotels", icon: "hotel", color: "#d95d1a", about: "17 Nights", side: 1, rows: [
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
    { id: "food", name: "Food and Drinks", icon: "ramen_dining", color: "#0f8f74", about: "18 Days", side: 1, rows: [
      { id: "eat", name: "Average Food Per Day", usd: 45, unit: "a Day", n: 18, count: "Days" },
      { id: "drinks", name: "Average Alcohol Per Day", usd: 15, unit: "a Day", n: 18, count: "Days" },
      { id: "nice", name: "Expensive Meals", usd: 150, unit: "a Meal", n: 3, count: "Meals" }] },
    { id: "move", name: "Transportation", icon: "train", color: "#b97a00", side: 2, add: true, rows: [
      { id: "bullet", name: "Bullet Train, 2 Rides", yen: 29840, note: "Apr 21 ¥14,720 | Apr 30 ¥15,120" },
      { id: "airport", pick: ["airport-bus", "airport-bus"], swap: [["airport-train", "airport-bus"], ["airport-train", "airport-bus"]], label: ["Take the Regular Train", "Take the Regular Train"], options: [
        { id: "airport-bus", name: "Airport Bus, 2 Rides", yen: 2700, note: "Suitcases Go Under the Bus" },
        { id: "airport-train", name: "Airport Train, 2 Rides", yen: 1120, note: "One Change at Shinagawa" }] },
      { id: "local", name: "Subway and Local Trains", yen: 1000, unit: "a Day", n: 15, count: "Days", info: "<b>One Suica card on the phone works in Tokyo, Osaka, Kyoto and Nara.</b> Tap in, tap out, and the fare comes off the balance. Top it up in the phone's wallet with a credit card.<ul><li>City ride: ¥180 to ¥300 ($1.11 to $1.86)</li><li>Kyoto or Nara and back: about ¥1,950 ($12), on regular trains</li><li>Bullet trains are a separate ticket</li></ul>" },
      { id: "uber", name: "Uber Taxi", yen: 2040, unit: "a Car", n: 9, count: "Rides", share: 4, info: "<b>When We Use It</b><ul><li>With suitcases: Apr 16, Apr 21 and Apr 30</li><li>Katsuo-ji Temple and Minoh Falls, Apr 28</li><li>Nights out after the last train, about midnight</li></ul><b>Uber or Subway, Per Person</b><table><tr><th></th><th>Uber, 4 in a Car</th><th>Subway</th></tr><tr><td>0.6 miles</td><td class=\"win\">$0.77</td><td>$1.11</td></tr><tr><td>2 miles</td><td>$2.17</td><td class=\"win\">$1.30</td></tr><tr><td>3 miles</td><td>$3.56</td><td class=\"win\">$1.30</td></tr></table>The subway is cheaper for anything over about 1 mile." }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#c23b8a", side: 1, rows: [
      { id: "shop", name: "Everything We Buy", usd: 1000 }] },
    { id: "misc", name: "Miscellaneous", icon: "suitcase", color: "#3f7d20", side: 2, add: true, rows: [
      { id: "ship", name: "Suitcase Shipping", yen: 3160, unit: "a Bag", n: 2, count: "Bags", times: 2, timesOf: "Moves", tick: true },
      { id: "wash", name: "Laundry", yen: 600, unit: "a Load", n: 3, count: "Loads", tick: true, cash: true, info: "<b>Wash and Dry, by Hotel</b><ul><li>Hotel Gracery: coin laundry on floor 8</li><li>IAM Hotel: coin laundry on floor 3, ¥300 to wash and ¥100 for 30 min of drying</li><li>Hyatt House: free washer-dryer in the room</li></ul>" },
      { id: "esim", name: "eSIM", pick: ["iij50", "iij50"], options: [
        { id: "iij50", name: "IIJ, 50 GB", usd: 30, note: "30 Days, Docomo", url: "https://mobimatter.com/travel-esim/iij-japan-50-gb-esim" },
        { id: "airalo", name: "Airalo, 20 GB", usd: 25, note: "30 Days", url: "https://www.airalo.com/japan-esim" },
        { id: "ubigi50", name: "Ubigi, 50 GB", usd: 55, note: "30 Days, Docomo and KDDI", url: "https://cellulardata.ubigi.com/rates-and-coverage/japan-data-plans/japan-50gb-30-days/" }] },
      { id: "extra", name: "Just in Case", usd: 300, tick: true }] },
    // tiles: buttons with a photo, in the order of the trip. photo is an id in photos-*.js. line: a normal row above the tiles. free: stops on the plan that cost nothing.
    { id: "fun", name: "Activities", icon: "attractions", color: "#6a4ce2", about: "Tap to Add or Remove", tiles: true, add: true, rows: [
      { id: "more", name: "More Activities", usd: 200, tick: true, line: true, note: "For Things We Add Later" },
      { id: "sky", name: "Shibuya Sky", yen: 3400, photo: "shibuya-sky" },
      { id: "hakone", name: "Hakone Pass and Romancecar", yen: 9400, photo: "romancecar" },
      { id: "bath", name: "Hakone Private Bath", yen: 5700, photo: "private-bath" },
      { id: "teamlab", name: "teamLab Planets", yen: 3800, photo: "teamlab-planets" },
      { id: "tower", name: "Tokyo Tower", yen: 1500, photo: "tokyo-tower" },
      { id: "disney", name: "DisneySea", yen: 10900, photo: "disneysea" },
      { id: "passes", name: "Disney Fast Pass, 4 Rides", yen: 9000, photo: "fantasy-springs" },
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
      free: [["Senso-ji Temple", "sensoji"], ["Hakone Shrine", "hakone-shrine"], ["Tsukiji Market", "tsukiji"], ["Zojo-ji Temple", "zojoji"], ["Ginza", "ginza"], ["Dotonbori", "dotonbori"], ["Fushimi Inari", "inari"], ["Gion", "hanamikoji"], ["Kuromon Market", "kuromon"], ["Den Den Town", "denden"], ["Nara Deer Park", "nara-park"], ["Shinsaibashi", "shinsaibashi"], ["Bamboo Forest", "bamboo"], ["Nishiki Market", "nishiki"], ["Minoh Falls", "minoh-falls"], ["Meiji Shrine", "meiji-gate"], ["Harajuku", "takeshita"], ["Akihabara", "akihabara"]] }
  ],
  // Yen cash: this much a day for places that take no cards, plus every line above with cash: true.
  yenCash: { day: 1500, days: 18, info: "For what often takes only cash: small restaurants and bars, market stalls, temple tickets and coin laundry. A credit card or Suica pays for the rest. 7-Eleven ATMs in Japan take foreign debit cards." }
};
