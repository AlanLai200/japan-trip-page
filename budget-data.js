// The numbers on budget.html, all per person. yen: a price in yen, usd: in dollars, couple: dollars for two people. off: listed but not counted until it is ticked. guess: no price was found, so it is a guess.
// Never put booking codes, ticket or seat numbers or people's names here. Points used for the flights and the Shibuya hotel are shown because the owner asked for them on 2026-12-27.
// An id is the key of saved edits and shared links: never reuse or rename one.
window.BUDGET = {
  rate: 161.68, cad: 0.71, checked: "Dec 27, 2026",
  // One click sets the flight and the Shibuya hotel together.
  sets: [["Points", { flight: "points", shibuya: "hyatt-points" }], ["Some points", { flight: "mix", shibuya: "granbell" }], ["All cash", { flight: "cash", shibuya: "hyatt-cash" }]],
  cats: [
    { id: "flights", name: "Flights", icon: "plane_side", color: "#5b6577", about: "Nonstop, Dulles to Haneda and back", groups: [
      { id: "flight", pick: "points", options: [
        { id: "points", name: "Points ticket", usd: 138, note: "110,000 points + CA$193.70 in taxes and fees" },
        { id: "mix", name: "Points and cash ticket", usd: 439, note: "88,000 points + CA$618.10" },
        { id: "cash", name: "Same flights in cash", usd: 1566, note: "Economy on Expedia, one checked bag included" }] },
      { id: "flight-more", lines: [
        { id: "bag2", name: "Second checked bag", usd: 400, off: true, note: "What Expedia lists with the cash ticket. Check what your own ticket includes" }] }] },
    { id: "hotels", name: "Hotels", icon: "hotel", color: "#3560c4", about: "17 nights, one room per couple, tax included", groups: [
      { id: "shinjuku", name: "Shinjuku", sub: "Apr 16 to 21, 5 nights", nights: 5, pick: "gracery-sup", options: [
        { id: "gracery-sup", name: "Gracery, Superior Double", couple: 1276, note: "215 sq ft, 160 cm bed. Hotel's own site" },
        { id: "gracery", name: "Gracery, Double", couple: 1067, note: "194 sq ft, 140 cm bed. Expedia" },
        { id: "villa", name: "Villa Fontaine, Superior Queen", couple: 1174, note: "194 sq ft, 160 cm bed. Expedia" },
        { id: "granbell-sj", name: "Granbell, Superior Double", couple: 958, note: "183 sq ft, 160 cm bed. Expedia" },
        { id: "apa", name: "APA Kabukicho Chuo", couple: 956, note: "118 sq ft. Expedia" },
        { id: "via-sj", name: "Via Inn", couple: 895, note: "137 sq ft, 140 cm bed. Ikyu" }] },
      { id: "osaka", name: "Namba, Osaka", sub: "Apr 21 to 30, 9 nights", nights: 9, pick: "iam", options: [
        { id: "iam", name: "IAM Hotel, queen bed", couple: 993, note: "About 155 sq ft, free cancellation. Expedia" },
        { id: "iam-sup", name: "IAM Hotel, Superior Double", couple: 1548, note: "178 sq ft, free cancellation. Bilt" },
        { id: "vista", name: "Hotel Vista Osaka Namba", couple: 623, note: "Two single beds, booked 90 days ahead. Hotel's own site" },
        { id: "via-os", name: "Via Inn Shinsaibashi", couple: 556, note: "140 sq ft, 140 cm bed. Priceline" }] },
      { id: "shibuya", name: "Shibuya", sub: "Apr 30 to May 3, 3 nights", nights: 3, pick: "hyatt-points", options: [
        { id: "hyatt-points", name: "Hyatt House, on points", couple: 0, note: "75,000 points for the room. In cash it is $1,808 per couple" },
        { id: "hyatt-cash", name: "Hyatt House, in cash", couple: 1808, note: "Same room at Hyatt's member rate. The lowest seen was $1,523 on Priceline" },
        { id: "granbell", name: "Shibuya Granbell, Premier Double", couple: 646, note: "2 min to Hyatt House. 258 sq ft, king bed. Expedia" },
        { id: "granbell-c", name: "Shibuya Granbell, Comfort Double", couple: 591, note: "2 min to Hyatt House. 186 sq ft, queen bed. Expedia" },
        { id: "mets-sb", name: "JR-East Hotel Mets", couple: 697, note: "5 min to Hyatt House. 172 sq ft, full bed. Booking.com" },
        { id: "stream-sb", name: "Shibuya Stream Hotel", couple: 1115, note: "5 min to Hyatt House. 215 sq ft, small double bed. Booking.com" },
        { id: "shinmin-sb", name: "Tokyu Stay Shin-Minamiguchi", couple: 627, note: "8 min to Hyatt House. 161 sq ft, full bed, washer-dryer. Priceline" },
        { id: "rei-sb", name: "Shibuya Tokyu REI", couple: 523, note: "10 min to Hyatt House. 145 sq ft, full bed. Booking.com" },
        { id: "apa-sb", name: "APA Shibuya Dogenzakaue", couple: 463, note: "11 min to Hyatt House. 118 sq ft, double bed. Priceline" },
        { id: "tokyu-sb", name: "Tokyu Stay Shibuya", couple: 744, note: "12 min to Hyatt House. 215 sq ft, queen bed. Expedia" },
        { id: "en-sb", name: "EN Hotel Shibuya", couple: 410, note: "14 min to Hyatt House. 161 sq ft, full bed. Priceline" }] }] },
    { id: "food", name: "Food and drinks", icon: "ramen_dining", color: "#c4560a", about: "What a normal day of that plan costs", daily: true, groups: [] },
    { id: "fun", name: "Activities", icon: "attractions", color: "#b8307f", about: "Tickets for what is on the plan", groups: [
      { id: "a17", name: "Sat 17", sub: "Shibuya Sky", lines: [{ id: "sky", name: "Shibuya Sky", yen: 3400 }] },
      { id: "a18", name: "Sun 18", sub: "Hakone", lines: [{ id: "bath", name: "Private hot spring bath", yen: 5700, note: "¥11,400 for the room, two hours. The ship and ropeway are in the Hakone pass" }] },
      { id: "a19", name: "Mon 19", sub: "teamLab | Tokyo Tower", lines: [{ id: "teamlab", name: "teamLab Planets", yen: 3800 }, { id: "tower", name: "Tokyo Tower, Main Deck", yen: 1500 }] },
      { id: "a20", name: "Tue 20", sub: "DisneySea", lines: [{ id: "disney", name: "DisneySea ticket", yen: 10900 }, { id: "frozen", name: "Fast pass: Frozen", yen: 2500, note: "Bought in the Disney app on the day, one at a time" }, { id: "soaring", name: "Fast pass: Soaring", yen: 2500 }, { id: "journey", name: "Fast pass: Journey to the Center of the Earth", yen: 2000 }, { id: "toy", name: "Fast pass: Toy Story Mania", yen: 2000 }, { id: "peter", name: "Fast pass: Peter Pan", yen: 2000, off: true }, { id: "rapunzel", name: "Fast pass: Rapunzel", yen: 2000, off: true }] },
      { id: "a23", name: "Fri 23", sub: "Kimono", lines: [{ id: "kimono", name: "Kimono and tea ceremony", yen: 5000, note: "Starting price" }] },
      { id: "a24", name: "Sat 24", sub: "Umeda Sky", lines: [{ id: "umeda", name: "Umeda Sky", yen: 2000 }] },
      { id: "a25", name: "Sun 25", sub: "Nara | Ikoma", lines: [{ id: "todaiji", name: "Todai-ji, the Great Buddha", yen: 800 }, { id: "ikoma", name: "Ikoma rides, about four", yen: 2400, note: "Entry is free. A day pass is ¥4,200" }] },
      { id: "a26", name: "Mon 26", sub: "Shinsekai", lines: [{ id: "tsutenkaku", name: "Tsutenkaku Tower", yen: 1600 }, { id: "slide", name: "Tower slide", yen: 1100 }, { id: "massage", name: "Head massage, 60 min", yen: 11000, off: true }] },
      { id: "a27", name: "Tue 27", sub: "Arashiyama", lines: [{ id: "monkey", name: "Monkey Park", yen: 800 }] },
      { id: "a28", name: "Wed 28", sub: "Cup Noodles | Katsuo-ji", lines: [{ id: "noodles", name: "Make your own cup", yen: 500 }, { id: "katsuoji", name: "Katsuo-ji Temple", yen: 500 }] },
      { id: "a1", name: "Sat 1", sub: "Harajuku", lines: [{ id: "capybara", name: "Capybara cafe, 30 min", yen: 4000 }] },
      { id: "maybe", name: "Maybe", sub: "Tick one to add it", lines: [{ id: "pokepark", name: "PokéPark Kanto", yen: 4700, off: true, note: "Starting price, tickets by lottery" }, { id: "ghibli", name: "Ghibli Museum", yen: 1000, off: true }, { id: "samurai", name: "Samurai show", yen: 7000, off: true, note: "Starting price" }, { id: "sumo", name: "Sumo show", yen: 12000, off: true }, { id: "kart", name: "Street go-karts, 1 hour", yen: 12000, off: true, note: "Needs an International Driving Permit from home" }] }] },
    { id: "bullet", name: "Bullet trains", icon: "train", color: "#48484f", about: "Reserved seats, ¥14,720 each way", groups: [
      { id: "bullet", lines: [{ id: "nozomi1", name: "Tokyo to Osaka, Wed Apr 21", yen: 14720, note: "¥12,980 when booked 21 days ahead, if seats are left" }, { id: "nozomi2", name: "Osaka to Tokyo, Fri Apr 30", yen: 14720, note: "Golden Week" }] }] },
    { id: "trains", name: "Subway, trains and buses", icon: "route", color: "#0f7f5f", about: "Most rides cost $1 to $3", groups: [
      { id: "t-air", name: "Airport buses", sub: "Haneda, both ways", lines: [{ id: "bus-in", name: "Haneda to Shinjuku, Fri Apr 16", yen: 1400 }, { id: "bus-out", name: "Shibuya to Haneda, Mon May 3", yen: 1300 }] },
      { id: "t-hakone", name: "Hakone", sub: "Sun Apr 18", lines: [{ id: "freepass", name: "Hakone Freepass", yen: 7100, note: "Train there and back, bus, ship, ropeway and cable car" }, { id: "romance", name: "Romancecar seats, both ways", yen: 2300 }] },
      { id: "t-tokyo", name: "Tokyo days", sub: "Rides on the plan, rounded up", lines: [{ id: "r17", name: "Sat 17, Asakusa and Shibuya", yen: 950 }, { id: "r19", name: "Mon 19, Tsukiji to Ginza", yen: 1350 }, { id: "r20", name: "Tue 20, DisneySea", yen: 1600, note: "With the monorail" }, { id: "r21", name: "Wed 21, to and from the bullet train", yen: 500 }, { id: "r30", name: "Fri 30, to and from the bullet train", yen: 500 }, { id: "r1", name: "Sat 1, Harajuku and Akihabara", yen: 600 }, { id: "r2", name: "Sun 2, free day", yen: 500 }] },
      { id: "t-osaka", name: "Osaka days", sub: "Rides on the plan, rounded up", lines: [{ id: "r22", name: "Thu 22, free day", yen: 500 }, { id: "r23", name: "Fri 23, Kyoto", yen: 1700 }, { id: "r24", name: "Sat 24, Umeda", yen: 480 }, { id: "r25", name: "Sun 25, Nara and Ikoma", yen: 2600 }, { id: "r26", name: "Mon 26, Shinsekai", yen: 480 }, { id: "r27", name: "Tue 27, Arashiyama and Kyoto", yen: 1550 }, { id: "r28", name: "Wed 28, Ikeda and Minoh", yen: 1050 }, { id: "r29", name: "Thu 29, easy day", yen: 300 }] }] },
    { id: "taxi", name: "Taxis and Uber", icon: "taxi_side", color: "#8a6400", about: "Your share of a car split four ways", groups: [
      { id: "taxi", lines: [{ id: "x16", name: "Shinjuku Station to the hotel with bags", yen: 400, guess: true, note: "Fri Apr 16, two short rides for the group" }, { id: "x28a", name: "Ikeda to Katsuo-ji Temple", yen: 1250, guess: true, note: "Wed Apr 28, about ¥5,000 a car" }, { id: "x28b", name: "Katsuo-ji to Minoh Falls", yen: 550, note: "Wed Apr 28, up to ¥2,200 a car" }, { id: "xlate", name: "Four tired or late rides", yen: 2000, guess: true, note: "About ¥2,000 a car. Fares are 20% higher from 10 PM to 5 AM" }, { id: "x3", name: "Shibuya hotel to the airport bus", yen: 400, guess: true, note: "Mon May 3" }] }] },
    { id: "bags", name: "Suitcase shipping", icon: "suitcase", color: "#7b3a86", about: "Hotel to hotel, so the bullet train is only backpacks", groups: [
      { id: "bags", lines: [{ id: "ship1", name: "Shinjuku to Osaka, 2 bags", yen: 6320, note: "¥3,160 a bag with Yamato" }, { id: "ship2", name: "Osaka to Shibuya, 2 bags", yen: 6320 }] }] },
    { id: "shopping", name: "Shopping", icon: "shopping_bag", color: "#0f7f86", about: "The number that differs most between people", groups: [
      { id: "shopping", lines: [{ id: "clothes", name: "Clothes and shoes", usd: 400, guess: true }, { id: "anime", name: "Anime, figures and games", usd: 200, guess: true }, { id: "gifts", name: "Gifts and snacks to bring home", usd: 200, guess: true }, { id: "donki", name: "Beauty and Don Quijote", usd: 200, guess: true }] }] },
    { id: "phone", name: "eSIM", icon: "phone", color: "#0a62c4", about: "20 GB is about 1 GB a day", groups: [
      { id: "esim", pick: "airalo", options: [
        { id: "airalo", name: "Airalo, 20 GB for 30 days", usd: 25, note: "KDDI and SoftBank networks. An easy choice if you already have the app" },
        { id: "saily", name: "Saily, 20 GB for 30 days", usd: 25, note: "Usually the KDDI network. Data can be shared" },
        { id: "ubigi", name: "Ubigi, 25 GB for 30 days", usd: 32, note: "Docomo, KDDI and SoftBank, the widest coverage of these. Data can be shared" },
        { id: "world", name: "World eSIM, 20 GB for 30 days", usd: 18, note: "The cheapest one found" }] }] },
    { id: "safety", name: "Insurance and cushion", icon: "wallet", color: "#65656b", about: "For what nobody plans", groups: [
      { id: "safety", lines: [{ id: "insurance", name: "Travel insurance", usd: 80, guess: true, note: "Check first what your credit card already covers" }, { id: "cushion", name: "Cushion", usd: 300, guess: true, note: "Lockers, laundry, pharmacy, a change of plan" }] }] }
  ],
  // Food, one row per day: id, day, plan, then breakfast, lunch, dinner, snacks and drinks in yen, each with what it stands for.
  food: [
    ["f16", "Fri 16", "Arrive, Shinjuku", [0, "On the plane"], [0, "On the plane"], [2500, "Ramen or an izakaya"], [2000, "Two drinks"]],
    ["f17", "Sat 17", "Asakusa, Skytree, Shibuya", [700, "Convenience store or bakery"], [3500, "Kirby Café, with a dessert"], [2200, "Hamburg steak or similar in Shibuya"], [1800, "Street snacks, coffee"]],
    ["f18", "Sun 18", "Hakone", [900, "Bakery in Yumoto"], [1800, "Curry or noodles at Owakudani"], [2500, "Late dinner in Shinjuku"], [1200, "Black eggs, sweets"]],
    ["f19", "Mon 19", "Tsukiji, teamLab, Ginza", [3000, "Market breakfast: sushi, wagyu, omelet"], [1500, "Something light"], [4800, "Sushi in Ginza"], [1500, "Taiyaki, one drink"]],
    ["f20", "Tue 20", "DisneySea", [700, "Convenience store on the way"], [2500, "Set meal in the park"], [2900, "Set meal in the park"], [1900, "Popcorn, a dessert, drinks"]],
    ["f21", "Wed 21", "Train, Dotonbori", [700, "Convenience store"], [1500, "Lunch box on the train"], [3500, "Takoyaki, okonomiyaki, skewers"], [2000, "Two drinks"]],
    ["f22", "Thu 22", "Free day in Namba", [900, "Café"], [1500, "Ramen or curry"], [7000, "Yakiniku"], [2000, "Dessert, a drink"]],
    ["f23", "Fri 23", "Fushimi Inari, Gion", [700, "Convenience store"], [2200, "Noodles or sushi in Kyoto"], [4500, "Dinner on Kiyamachi Street"], [1200, "Shrine snacks, matcha"]],
    ["f24", "Sat 24", "Kuromon, Umeda", [500, "Small, the market is next"], [4000, "Market lunch: scallops, wagyu, sea urchin"], [3500, "Dinner in Umeda"], [1500, "Coffee, a drink"]],
    ["f25", "Sun 25", "Nara, Ikoma", [700, "Convenience store"], [2000, "Lunch in Naramachi"], [3500, "Dinner in Namba"], [1200, "Mochi, drinks"]],
    ["f26", "Mon 26", "Namba, Shinsekai", [900, "Café"], [1500, "Udon or ramen"], [3500, "Fried skewers in Shinsekai"], [1800, "Dessert, a drink"]],
    ["f27", "Tue 27", "Arashiyama, Nishiki", [700, "Convenience store"], [2800, "Market lunch at Nishiki"], [3500, "Dinner in Namba"], [1300, "Matcha, sweets"]],
    ["f28", "Wed 28", "Cup Noodles, Minoh", [1200, "Big breakfast"], [1300, "Quick lunch in Ikeda"], [4500, "Izakaya"], [1500, "Fried maple leaves, a drink"]],
    ["f29", "Thu 29", "Easy day, last Osaka night", [900, "Café"], [1500, "Something easy"], [9100, "Sushi omakase, 15 pieces"], [1800, "Two drinks"]],
    ["f30", "Fri 30", "Train, Shibuya", [700, "Convenience store"], [1500, "Lunch box on the train"], [4000, "Dinner in Shibuya"], [3500, "Bars at Nonbei Yokocho"]],
    ["f1", "Sat 1", "Harajuku, Akihabara", [900, "Café"], [2200, "Lunch on Cat Street"], [3000, "Dinner in Akihabara"], [1600, "Crêpe, coffee"]],
    ["f2", "Sun 2", "Free day, last night", [900, "Café"], [2000, "Lunch near the plan"], [9300, "Wagyu course"], [2500, "Last drinks"]],
    ["f3", "Mon 3", "Fly home", [1200, "Breakfast in Shibuya"], [2000, "Lunch at the airport"], [0, "On the plane"], [500, "Coffee"]]
  ]
};
