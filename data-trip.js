// The whole trip: flights, what to book and tips. The days live in data-tokyo.js, data-kyoto.js and data-osaka.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
window.TRIP = {
  title: "Japan 2027",
  firstDay: 0, // The number of the first day, Thu Apr 15. Set it to 1 to count from Thursday.
  dates: "Apr 15 to May 3",
  trying: "6 nights in Tokyo, then 2 in Kyoto, 7 in Osaka and 2 back in Tokyo.",
  flights: [
    { label: "Going", code: "UA803", from: "IAD", leave: "Thu Apr 15, 12:30 PM", to: "HND", land: "Fri Apr 16, 3:55 PM", go: "tokyo-thu15" },
    { label: "Home", code: "UA804", from: "HND", leave: "Mon May 3, 3:45 PM", to: "IAD", land: "Mon May 3, 3:40 PM", go: "tokyo2-mon3" }
  ],
  // id: never change it, the tick marks are saved under it.
  // optional: true for something nice to have. It gets an "Optional" label and is left out of the number on the To Book button.
  // at: "page/place" of each stop that needs it, or "page/place/2" for the second visit of that day. The stop gets a ticket mark and says when booking opens.
  // vital: what must not be forgotten, shown in amber.
  // Only what can be booked before the trip. Something that is booked on the day itself is a "today" line of its stop.
  book: [
    { id: "hotels", when: "Now", what: "Four hotels", at: ["tokyo-fri16/shinjuku", "kyoto-thu22/shijo", "osaka-sat24/namba", "tokyo2-sat1/shibuya"], note: "Shinjuku, Shijo (Kyoto), Namba (Osaka) and Shibuya. Shibuya and the last Osaka nights fall in Golden Week." },
    { id: "odori", when: "Tue Jan 5, 8:00 PM Eastern", optional: true, what: "Miyako Odori", note: "The Gion geiko dance. No refunds." },
    { id: "driver", when: "Before Apr 15", what: "Driver to Washington Dulles", at: ["tokyo-thu15/dulles"], note: "Arrive about 9:30 AM, three hours before the 12:30 PM flight." },
    { id: "disney", when: "Sat Feb 20, 12:00 AM Eastern", what: "DisneySea for Apr 20", at: ["tokyo-tue20/disneysea"], note: "Goes on sale 2 months ahead, 2:00 PM Japan time." },
    { id: "teamlab", when: "From February", what: "teamLab Planets for Apr 19, 12:30 PM", at: ["tokyo-mon19/teamlab-planets"], note: "Tickets are for a fixed entry time." },
    { id: "kirby", when: "Wed Mar 10, 4:00 AM Eastern", what: "Kirby Café for Apr 21, 12:00 PM", at: ["tokyo-wed21/skytree"], note: "Tokyo Solamachi. Opens at 6:00 PM Japan time on the 10th. Kirby Café Osaka is near the Shinsaibashi stop on Apr 25." },
    { id: "romancecar", when: "Wed Mar 17, 9:00 PM Eastern", what: "Romancecar seats for Apr 18", at: ["tokyo-sun18/odakyu-shinjuku"], note: "7:00 AM from Shinjuku (Hakone No. 1) and 6:45 PM back from Hakone-Yumoto (Hakone No. 28). ¥1,150 per seat online, on top of the Hakone Freepass, ¥7,100 for 2 days." },
    { id: "yuryo", when: "Thu Mar 18", what: "Private hot spring bath for Apr 18, 3:15 PM", at: ["tokyo-sun18/hakone-yuryo"], note: "Hakone Yuryo, room for two with an open-air bath, 2 hours, ¥11,400. Opens 1 month ahead on TableCheck." },
    { id: "capybara", when: "Thu Mar 18", what: "Capybara Cafe Moffu for Apr 17, 10:30 AM", at: ["tokyo-sat17/moffu"], note: "On Takeshita Street, ¥4,000. Opens 30 days ahead on TableCheck." },
    { id: "skytree", when: "In March", optional: true, what: "Tokyo Skytree deck for Apr 21", at: ["tokyo-wed21/skytree"], note: "Lower deck from ¥1,800, both decks from ¥3,000. Buying online saves ¥500 per ticket." },
    { id: "nozomi1", when: "Sun Mar 21, 9:00 PM Eastern", what: "Bullet train to Kyoto, Apr 22", at: ["kyoto-thu22/shinagawa"], vital: "Mt. Fuji side: seat E, on the right.", note: "Station sales open 1 month ahead, 10:00 AM Japan time. Very big bags need a seat with luggage space." },
    { id: "nozomi2", when: "Wed Mar 31, 9:00 PM Eastern", what: "Bullet train to Tokyo, May 1", at: ["tokyo2-sat1/shin-osaka"], vital: "Mt. Fuji side: seat E, on the left.", note: "Golden Week, so book as soon as it opens." },
    { id: "sky", when: "Fri Apr 2, 11:00 AM Eastern", what: "Shibuya Sky for Apr 17, 5:20 PM", at: ["tokyo-sat17/shibuya-sky"], note: "Tickets open 14 days ahead at midnight Japan time, from ¥3,400 after 3:00 PM. Sunset goes first." },
    { id: "ghibli", when: "Fri Apr 9, 9:00 PM Eastern", optional: true, what: "Ghibli Museum for May 2", at: ["tokyo2-sun2/shibuya"], note: "It takes the morning, about 9:30 AM to 1:30 PM with the train. May 2 can sell out fast." },
    { id: "maikoya", when: "Any time in March", what: "Kimono and tea ceremony for Apr 23, 11:40 AM", at: ["kyoto-fri23/maikoya"], note: "MAIKOYA Gion Kiyomizu, about 90 minutes, from ¥5,000. The kimono goes back before 6:00 PM." },
    { id: "sumo", when: "Any time", what: "Osaka Sumo Shinsekai for Apr 29, 6:00 PM", at: ["osaka-thu29/sumo-osaka"], note: "In Shinsekai, 45 to 60 minutes in English. One drink included. Doors open 40 minutes before." }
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
