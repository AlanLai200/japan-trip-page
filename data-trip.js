// The whole trip: flights, what to book and tips. The days live in data-tokyo.js, data-kyoto.js and data-osaka.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
window.TRIP = {
  title: "Japan 2027",
  dates: "Apr 15 to May 3",
  trying: "6 nights in Tokyo, then 2 in Kyoto, 7 in Osaka and 2 back in Tokyo.",
  flights: [
    { label: "Going", code: "UA803", from: "IAD", leave: "Thu Apr 15, 12:30 PM", to: "HND", land: "Fri Apr 16, 3:55 PM", go: "tokyo-thu15" },
    { label: "Home", code: "UA804", from: "HND", leave: "Mon May 3, 3:45 PM", to: "IAD", land: "Mon May 3, 3:40 PM", go: "tokyo2-mon3" }
  ],
  // id: never change it, the tick marks are saved under it.
  book: [
    { id: "hotels", when: "Now", what: "Four hotels", note: "Shinjuku, Shijo (Kyoto), Namba (Osaka) and Shibuya. None are booked. Shibuya and the last Osaka nights fall in Golden Week." },
    { id: "odori", when: "Tue Jan 5, 8:00 PM Eastern", what: "Miyako Odori, if you want it", note: "The Gion geiko dance. No refunds." },
    { id: "driver", when: "Before Apr 15", what: "Driver to Washington Dulles", note: "Arrive about 9:30 AM, three hours before the 12:30 PM flight." },
    { id: "disney", when: "Sat Feb 20, 12:00 AM Eastern", what: "DisneySea for Apr 20", note: "Goes on sale 2 months ahead, 2:00 PM Japan time." },
    { id: "teamlab", when: "From February", what: "teamLab Borderless for Apr 19, 4:30 PM", note: "April sale date not announced yet." },
    { id: "fuji", when: "About Mar 18", what: "Mt Fuji for Apr 18", note: "Train or highway bus. Pick a ticket you can change, since the day depends on the weather." },
    { id: "capybara", when: "Thu Mar 18", what: "Capybara café for Apr 17, 12:00 PM", note: "Capybara Cafe Moffu on Takeshita Street. Opens 30 days ahead on TableCheck." },
    { id: "samurai", when: "In March", what: "Samurai show for Apr 21, 4:30 PM", note: "Samurai Restaurant Time in Kabukicho, third show. Doors open 4:00 PM. Ages 18 and up." },
    { id: "kirby", when: "In March", what: "Kirby Café for Apr 21, 11:30 AM", note: "Tokyo Solamachi. The Osaka café on Apr 25 is the backup." },
    { id: "onepiece", when: "In April", what: "One Piece shop entry for Apr 21, 3:00 PM", note: "Reserve in the ONE PIECE BASE app." },
    { id: "nozomi1", when: "Sun Mar 21, 9:00 PM Eastern", what: "Bullet train to Kyoto, Apr 22", note: "Station sales open 1 month ahead, 10:00 AM Japan time. Very big bags need a seat with luggage space." },
    { id: "nozomi2", when: "Wed Mar 31, 9:00 PM Eastern", what: "Bullet train to Tokyo, May 1", note: "Golden Week, so book as soon as it opens." },
    { id: "ghibli", when: "Fri Apr 9, 9:00 PM Eastern", what: "Ghibli Museum for May 2", note: "May 2 can sell out fast." },
    { id: "sky", when: "Around Apr 17 to 18", what: "Shibuya Sky for May 2", note: "Most guides say 14 days ahead at midnight Japan time, some say up to 4 weeks. Sunset goes first." },
    { id: "tea", when: "Any time in March", what: "Tea ceremony in Kyoto, Apr 24", note: "About 10:30 AM, in or near Gion." }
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
