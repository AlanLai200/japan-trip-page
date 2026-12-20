// The whole trip: flights, what to book and what is still open. The days live in data-tokyo.js, data-kyoto.js and data-osaka.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
window.TRIP = {
  title: "Japan 2027",
  dates: "Apr 15 to May 3",
  trying: "Plan for now: 6 nights in Tokyo first, then 2 in Kyoto, 7 in Osaka and 2 back in Tokyo.",
  flights: [
    { label: "Going", code: "UA803", from: "Washington Dulles", leave: "Thu Apr 15, 12:30 PM", to: "Tokyo Haneda", land: "Fri Apr 16, 3:55 PM", go: "tokyo-fri16" },
    { label: "Home", code: "UA804", from: "Tokyo Haneda", leave: "Mon May 3, 3:45 PM", to: "Washington Dulles", land: "Mon May 3, 3:40 PM", go: "tokyo2-mon3" }
  ],
  // id: never change it, the tick marks are saved under it.
  book: [
    { id: "hotels", when: "Now", what: "Four hotels", note: "Shinjuku, Shijo (Kyoto), Namba (Osaka) and Shibuya. None are booked. Shibuya and the last Osaka nights fall in Golden Week." },
    { id: "odori", when: "Tue Jan 5, 8:00 PM Eastern", what: "Miyako Odori, if you want it", note: "The Gion geiko dance. No refunds." },
    { id: "driver", when: "Before Apr 15", what: "Driver to Washington Dulles", note: "Still needed. Arrive about 9:30 AM, three hours before the 12:30 PM flight (general advice, not checked with United)." },
    { id: "disney", when: "Sat Feb 20, 12:00 AM Eastern", what: "DisneySea for Apr 20", note: "Day not decided: Tue Apr 20 is suggested. Goes on sale 2 months ahead, 2:00 PM Japan time. If it ends up Sun Apr 18, the sale opens Thu Feb 18, 12:00 AM Eastern." },
    { id: "teamlab", when: "From February", what: "teamLab Borderless for Apr 17, 4:30 PM", note: "Book the 4:30 PM slot. April sale date not announced yet. Weekends sell out." },
    { id: "fuji", when: "About Mar 18", what: "Mt Fuji for Apr 18", note: "Day not decided: Sun Apr 18 is suggested. On a Sunday, the train is suggested over the bus because of weekend traffic. Pick a ticket you can change, since the day depends on the weather." },
    { id: "nozomi1", when: "Sun Mar 21, 9:00 PM Eastern", what: "Bullet train to Kyoto, Apr 22", note: "Station sales open 1 month ahead, 10:00 AM Japan time. Very big bags need a seat with luggage space." },
    { id: "nozomi2", when: "Wed Mar 31, 9:00 PM Eastern", what: "Bullet train to Tokyo, May 1", note: "Golden Week, so book as soon as it opens." },
    { id: "ghibli", when: "Fri Apr 9, 9:00 PM Eastern", what: "Ghibli Museum for May 2", note: "Only if you decide to go. May 2 can sell out fast." },
    { id: "sky", when: "Around Apr 17 to 18", what: "Shibuya Sky for May 2", note: "Most guides say 14 days ahead at midnight Japan time, some say up to 4 weeks. Sunset goes first." },
    { id: "tea", when: "Any time in March", what: "Tea ceremony in Kyoto, Apr 24", note: "About 10:30 AM, in or near Gion." }
  ],
  open: [
    "Kimono in Kyoto: the group still has to choose.",
    "Ghibli Museum: yes or no, and only you or everyone.",
    "Must-dos for the others in the group.",
    "Where to fit your saved sweets: CHADO, GOKAGO and ATELIER MATCHA."
  ],
  know: [
    ["Before you fly", "Fill in Visit Japan Web for immigration and customs. Add a Suica card to your phone wallet. Set up an eSIM."],
    ["Money", "Most places take cards. Keep some cash for market stalls, small shrines and tiny bars. 7-Eleven ATMs take foreign cards."],
    ["Tax-free shopping", "Since November 2026 you pay the full price and get the tax back at the airport. Do it before you check your bags, and keep the items with you."],
    ["Trains", "Stand left in Tokyo and right in Osaka on escalators. Last trains leave around midnight."],
    ["Golden Week", "Apr 29 to May 5. Trains, parks and hotels are full, so book ahead."],
    ["Emergency", "Police 110. Ambulance and fire 119. Japan Visitor Hotline, all day, in English: 050-3816-2787."]
  ]
};
