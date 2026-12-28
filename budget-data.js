// The numbers on budget.html, all per person. yen: a price in yen, shown in dollars, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked.
// This is the only page that may show first names and points (the owner asked for both on 2026-12-27). Never put last names, booking codes, ticket or seat numbers here.
// An id is the key of saved edits and shared links: never reuse or rename one.
// n: how many of it, "share" divides it by the people who split it. per: shows what one of n costs. car: that price is for the whole car. step: a - and + change n for the couple. half: these people pay half of it. tick: a checkbox turns the line on and off. info: the text behind the i button.
// terms: a word beside the price of a hotel, for its cancellation. until: the last part of it, only in the list.
// credit: a checkbox that takes money off the chosen hotel, for one couple. The list keeps the full prices. off: dollars for the couple, or back: [share, up to this price, share of the rest]. site: the price it is taken off, where that card's site asks another one.
// only: the people who have it ticked at the start, for something that not all four do.
// day: the page of the trip where an activity stands, about: its text in the window.
window.BUDGET = {
  rate: 161.68,
  people: { a: "Alan", m: "Melly", t: "Thomas", g: "Megan" },
  couples: [["a", "m"], ["t", "g"]],
  views: [["a"], ["m"], ["t"], ["g"], ["a", "m"], ["t", "g"]],
  // side: the column. solo: the only line stands in the header. short: a shorter name. pick: [first couple, second couple]. swap: one checkbox instead of a list, [ticked, not ticked] for each couple.
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#257de0", side: 1, rows: [
      { id: "flight", name: "IAD ⇄ HND", pick: ["points", "mix"], swap: [["points", "cash"], ["mix", "cash"]], options: [
        { id: "points", usd: 138, info: "<b>110,000 points and $138.</b> In cash it is $1,566." },
        { id: "mix", usd: 439, info: "<b>88,000 points and $439.</b> In cash it is $1,566." },
        { id: "cash", usd: 1566, info: "<b>$1,566 in cash,</b> both ways." }] }] },
    { id: "hotels", name: "Hotels", icon: "hotel", color: "#d95d1a", side: 1, rows: [
      { id: "shinjuku", name: "Shinjuku", nights: 5, pick: ["gracery", "gracery"],
        credit: { id: "bilt-sj", name: "$300", for: 0, off: 300, info: "<b>$300 off with the Bilt card,</b> which only Alan and Melly have. It works for one hotel booked on Bilt, from Jan 1, 2027.<ul><li>Double Room: $1,067, so $767</li><li>Superior Double Room: $1,318 on Bilt, so $1,018</li></ul>" }, options: [
        { id: "gracery", name: "Hotel Gracery", couple: 1067, note: "Double, 194 sq ft", terms: "Refundable", until: "Before Apr 13" },
        { id: "gracery-sup", name: "Hotel Gracery", couple: 1276, note: "Superior Double Room, 215 sq ft", site: 1318 },
        { id: "villa", name: "Villa Fontaine", couple: 1174, note: "Superior Queen Room, 194 sq ft" },
        { id: "granbell-sj", name: "Granbell Hotel", couple: 958, note: "Superior Double Room, 183 sq ft" },
        { id: "apa", name: "APA Kabukicho Chuo", couple: 956, note: "Standard Double Room, 118 sq ft" },
        { id: "via-sj", name: "Via Inn", couple: 895, note: "Room for 2, 137 sq ft" }] },
      { id: "osaka", name: "Osaka", nights: 9, pick: ["cross-flex", "cross-flex"],
        credit: { id: "back15", name: "15%", for: 0, back: [.15, 1333.33, .05], info: "<b>15% back with Melly's card offer,</b> on one hotel booking. It is 15% of the first $1,333 and 5% of the rest.<ul><li>Refundable: $1,795, so $1,572</li><li>Nonrefundable: $1,633, so $1,418</li></ul>" }, options: [
        { id: "cross-flex", name: "Cross Hotel", couple: 1795, note: "Standard, 258 sq ft", terms: "Refundable", until: "Before Apr 19" },
        { id: "cross", name: "Cross Hotel", couple: 1633, note: "Standard, 258 sq ft", terms: "Nonrefundable" },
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
      { id: "eat", name: "Food", usd: 50, n: 18, per: "a Day", info: "<b>Per person:</b> breakfast $5, lunch $12, dinner $23, dessert $10. A bowl at Ichiran is $10." },
      { id: "drinks", name: "Alcohol", usd: 30, half: ["t", "g"], n: 18, per: "a Day", info: "<b>Per person:</b> a beer is $4, a cocktail $5.50.<ul><li>Alan, Melly: 2 beers and 4 cocktails each, $30</li><li>Thomas, Megan: 1 beer and 2 cocktails each, $15</li></ul>" },
      { id: "nice", name: "Expensive Meals", usd: 150, n: 3, per: "a Meal", note: "3 Meals" }] },
    { id: "move", name: "Transportation", icon: "train", color: "#b97a00", side: 1, rows: [
      { id: "bullet", name: "Bullet Train", yen: 29840, note: "Apr 21 and Apr 30" },
      { id: "airport-bus", name: "Airport Bus", yen: 2700, note: "Apr 16 and May 3", info: "<b>No reservation.</b> Pay and get on if the bus has an open seat, or take the next one.<ul><li>Apr 16: Haneda to Shinjuku, $9</li><li>May 3: Shibuya to Haneda, $8</li></ul>" },
      { id: "trains", name: "Trains and Subway", usd: 125, note: "Tokyo, Osaka, Kyoto, Nara", info: "<b>One Suica card on the phone</b> works in every city.<ul><li>City ride: $1 to $2</li><li>Kyoto or Nara: $12</li></ul>" },
      { id: "cars", name: "Uber Taxi", usd: 20, n: 8, share: 4, per: "a Car", car: true, note: "8 Rides", info: "<b>One car for all four, one way.</b><ul><li>Kyoto: Apr 23 and Apr 27</li><li>Nara: Apr 25</li><li>North Osaka: Apr 28, to Katsuo-ji Temple</li><li>4 late rides home after the last train</li></ul>" }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#c23b8a", side: 1, solo: true, rows: [
      { id: "shop", name: "Shopping", usd: 1000 }] },
    { id: "misc", name: "Miscellaneous", icon: "suitcase", color: "#3f7d20", side: 1, rows: [
      { id: "ship", name: "Suitcase Shipping", yen: 3160, n: 4, note: "2 Bags, 2 Moves", tick: true },
      { id: "wash", name: "Laundry in Osaka", yen: 600, n: 4, step: "Loads", share: 2, tick: true, info: "<b>$3.71 a load,</b> washed and dried, split by two.<ul><li>2 loads after we arrive in Osaka</li><li>2 loads before we leave</li></ul>" },
      { id: "esim", name: "eSIM", pick: ["iij50", "iij50"], options: [
        { id: "iij50", name: "IIJ, 50 GB", usd: 30, note: "30 Days, Docomo", url: "https://mobimatter.com/travel-esim/iij-japan-50-gb-esim" },
        { id: "airalo", name: "Airalo, 20 GB", usd: 25, note: "30 Days", url: "https://www.airalo.com/japan-esim" },
        { id: "ubigi50", name: "Ubigi, 50 GB", usd: 55, note: "30 Days, Docomo and KDDI", url: "https://cellulardata.ubigi.com/rates-and-coverage/japan-data-plans/japan-50gb-30-days/" }] },
      { id: "extra", name: "Etc.", usd: 300, tick: true }] },
    // In the order of the trip. photo is an id in photos-*.js. off: starts under Optional. free: sights on the plan that cost nothing.
    { id: "fun", name: "Activities", icon: "attractions", color: "#6a4ce2", side: 2, add: true, rows: [
      { id: "sky", name: "Shibuya Sky", yen: 3400, photo: "shibuya-sky", day: "tokyo-sat17", about: "An open-air roof 229 meters up, above Shibuya Crossing." },
      { id: "hakone", name: "Hakone Pass and Train", yen: 9400, photo: "romancecar", day: "tokyo-sun18", about: "The Romancecar train from Shinjuku, and a pass for the mountain train, cable car, ropeway and pirate ship." },
      { id: "bath", name: "Hakone Private Bath", yen: 5700, photo: "private-bath", day: "tokyo-sun18", about: "A hot spring bath in a private room, only for us." },
      { id: "teamlab", name: "teamLab Planets", yen: 3800, photo: "teamlab-planets", day: "tokyo-mon19", about: "Digital art you walk through barefoot, partly in water." },
      { id: "tower", name: "Tokyo Tower", yen: 1500, photo: "tokyo-tower", day: "tokyo-mon19", about: "The red and white tower from 1958. The ticket is for the Main Deck." },
      { id: "disney", name: "DisneySea", yen: 10900, photo: "disneysea", day: "tokyo-tue20", about: "The Disney park that exists only in Japan." },
      { id: "passes", name: "DisneySea Fast Pass for 4 Rides", yen: 9000, photo: "fantasy-springs", day: "tokyo-tue20", about: "Paid passes that skip the longest lines, for four rides." },
      { id: "kimono", name: "Kimono and Tea", yen: 5000, photo: "kimono", day: "osaka-fri23", about: "Rent a kimono near Kiyomizu Temple, walk through old Kyoto, and stop for tea." },
      { id: "kiyomizu", name: "Kiyomizu Temple", yen: 500, photo: "kiyomizu", day: "osaka-fri23", about: "A hillside temple with a huge wooden stage and a view over Kyoto." },
      { id: "umeda", name: "Umeda Sky", yen: 2000, photo: "umeda-sky", day: "osaka-sat24", about: "An open-air ring on top of two towers in Osaka." },
      { id: "todaiji", name: "Todai-ji Buddha", yen: 800, photo: "todaiji", day: "osaka-sun25", about: "A 15-meter bronze Buddha in a vast wooden hall, next to the deer of Nara." },
      { id: "ikoma", name: "Ikoma Rides", yen: 2400, photo: "ikoma", day: "osaka-sun25", about: "Retro rides in an amusement park on top of a mountain." },
      { id: "tsutenkaku", name: "Tsutenkaku and Slide", yen: 2700, photo: "tsutenkaku", day: "osaka-mon26", about: "The tower of Shinsekai, with a slide down from it." },
      { id: "massage", name: "Head Massage", usd: 142, only: ["m", "g"], photo: "head-massage", day: "osaka-mon26", about: "A long scalp massage and hair wash at Total Beauty Salon MOD in Osaka, 10 min walk from Cross Hotel. Closed Friday to Sunday." },
      { id: "tenryuji", name: "Tenryu-ji Garden", yen: 500, photo: "tenryuji", day: "osaka-tue27", about: "A Zen temple with a pond garden, next to the bamboo grove." },
      { id: "monkey", name: "Monkey Park", yen: 800, photo: "monkey-park", day: "osaka-tue27", about: "Monkeys roam free on top of a hill, with a view over Kyoto." },
      { id: "noodles", name: "Cup Noodles Museum", yen: 500, photo: "cup-noodles", day: "osaka-wed28", about: "Design your own cup of noodles and pick what goes in it." },
      { id: "katsuoji", name: "Katsuo-ji Temple", yen: 500, photo: "katsuoji", day: "osaka-wed28", about: "A mountain temple full of little red daruma dolls." },
      { id: "capybara", name: "Capybara Cafe", yen: 4000, photo: "capybara", about: "About 30 to 40 minutes with capybaras, drink included. There are several in Tokyo." },
      { id: "sumo", name: "Sumo Show", yen: 12000, off: true, photo: "sumo", about: "A show with former sumo wrestlers, made for visitors." },
      { id: "kart", name: "Street Go-Karts", yen: 12000, off: true, photo: "go-kart", about: "Drive a go-kart in a costume on real streets. An international driving permit is needed." },
      { id: "samurai", name: "Samurai Show", yen: 7000, off: true, photo: "samurai-drums", about: "A loud samurai and festival show in Shinjuku, with lights and drums." },
      { id: "pokepark", name: "PokéPark Kanto", yen: 4700, off: true, photo: "pokepark", about: "An outdoor Pokémon park with a forest of life-size Pokémon." },
      { id: "ghibli", name: "Ghibli Museum", yen: 1000, off: true, photo: "ghibli", about: "A small museum by the makers of Totoro." },
      { id: "skytree", name: "Tokyo Skytree Decks", yen: 3000, off: true, photo: "tembo-both", about: "Both decks of the tallest tower in Japan, 350 and 450 meters up. The mall below is on the plan for April 17." },
      { id: "open-air", name: "Hakone Art Park", yen: 2000, off: true, photo: "open-air", about: "The Open-Air Museum: about 120 sculptures on green lawns, with mountains all around." },
      { id: "pigs", name: "Micro Pig Cafe", yen: 3300, off: true, photo: "mipig", about: "Tiny pigs that climb into your lap, in Harajuku. By reservation only." },
      { id: "cruise", name: "Dotonbori River Cruise", yen: 2000, off: true, photo: "river-cruise", about: "A 20-minute boat ride past the neon signs. Tickets are sold on the day, by the pier at Don Quijote." },
      { id: "wheel", name: "Dotonbori Ferris Wheel", yen: 1000, off: true, photo: "ebisu-tower", about: "An oval wheel on the front of Don Quijote, 77 meters high. One ride is about 15 minutes." },
      { id: "harukas", name: "Abeno Harukas", yen: 2200, off: true, photo: "harukas", about: "A 300-meter skyscraper with a glass-walled deck, near Shinsekai." },
      { id: "aquarium", name: "Osaka Aquarium", yen: 2800, off: true, photo: "kaiyukan", about: "Kaiyukan, with whale sharks in a giant tank." },
      { id: "odori", name: "Geisha Spring Dance", yen: 5000, off: true, photo: "miyako-odori", about: "Miyako Odori, the spring dance show of Gion, on stage all of April. Better seats cost up to $49." },
      { id: "nintendo", name: "Nintendo Museum", yen: 3300, off: true, photo: "nintendo-museum", about: "The history of Nintendo, with giant controllers to play on. Tickets come from a lottery that opens three months ahead." },
      { id: "golden", name: "Golden Pavilion", yen: 500, off: true, photo: "kinkakuji", about: "Kinkaku-ji in Kyoto, a temple covered in gold leaf, beside a pond." },
      { id: "more", name: "More Activities", usd: 200, last: true }],
      free: ["Senso-ji Temple", "Hakone Shrine", "Zojo-ji Temple", "Fushimi Inari", "Nara Deer Park", "Bamboo Forest", "Minoh Falls", "Meiji Shrine"] }
  ],
  // How much of the total to bring as cash, as a share of it.
  cash: [.25, .35, .45]
};
