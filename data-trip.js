// The whole trip: flights, what to book and tips. The days live in data-osaka.js, data-kyoto.js and data-tokyo.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
window.TRIP = {
  title: "Japan 2027",
  firstDay: 0, // The number of the first day, Thu Apr 15. Set it to 1 to count from Thursday.
  dates: "Apr 15 to May 3",
  trying: "9 nights in Osaka, with two day trips to Kyoto, then 8 in Tokyo: 4 in Shinjuku and 4 in Shibuya.",
  // code: the flight number, or the airline alone. change: the stop on the way.
  flights: [
    { label: "Going", code: "United", from: "IAD", leave: "Thu Apr 15, 6:15 AM", to: "KIX", land: "Fri Apr 16, 2:50 PM", change: "Change in San Francisco (1h 16m)", go: "osaka-thu15" },
    { label: "Home", code: "UA804", from: "HND", leave: "Mon May 3, 3:45 PM", to: "IAD", land: "Mon May 3, 3:40 PM", go: "tokyo2-mon3" }
  ],
  // id: never change it, the tick marks are saved under it.
  // optional: true for something nice to have. It gets an "Optional" label and is left out of the number on the To Book button.
  // at: "page/place" of each stop that needs it, or "page/place/2" for the second visit of that day. The stop gets a ticket mark and says when booking opens.
  // day: "hakone" or "fuji" for something only that version of the day needs, see fuji-day.js.
  // vital: what must not be forgotten, shown in amber.
  // Only what can be booked before the trip. Something that is booked on the day itself is a "today" line of its stop.
  book: [
    { id: "hotels", when: "Now", what: "Three hotels", at: ["osaka-fri16/namba", "tokyo-sun25/shinjuku", "tokyo2-thu29/shibuya"], note: "Namba (Osaka), Shinjuku and Shibuya (Tokyo). Shibuya is in Golden Week." },
    { id: "odori", when: "Tue Jan 5, 8:00 PM Eastern", optional: true, what: "Miyako Odori", note: "The Gion geiko dance. No refunds." },
    { id: "driver", when: "Before Apr 15", what: "Driver to Washington Dulles", at: ["osaka-thu15/dulles"], note: "Arrive about 3:15 AM, three hours before the 6:15 AM flight." },
    { id: "disney", when: "Sun Feb 28, 12:00 AM Eastern", what: "DisneySea for Apr 28", at: ["tokyo-wed28/disneysea"], note: "Goes on sale 2 months ahead, 2:00 PM Japan time." },
    { id: "teamlab", when: "From February", what: "teamLab Planets for Apr 27, 11:30 AM", at: ["tokyo-tue27/teamlab-planets"], note: "Tickets are for a fixed entry time." },
    { id: "kirby", when: "Wed Mar 10, 4:00 AM Eastern", what: "Kirby Café for Apr 29, 12:00 PM", at: ["tokyo2-thu29/skytree"], note: "Tokyo Solamachi. Opens at 6:00 PM Japan time on the 10th. Kirby Café Osaka is near the Shinsaibashi stop on Apr 19." },
    { id: "nozomi2", when: "Wed Mar 24, 9:00 PM Eastern", what: "Bullet train to Tokyo, Apr 25", at: ["tokyo-sun25/shin-osaka"], vital: "Mt. Fuji side: seat E, on the left.", note: "Station sales open 1 month ahead, 10:00 AM Japan time. Very big bags need a seat with luggage space." },
    { id: "romancecar", day: "hakone", when: "Thu Mar 25, 9:00 PM Eastern", what: "Romancecar seats for Apr 26", at: ["tokyo-mon26/odakyu-shinjuku"], note: "7:00 AM from Shinjuku to Odawara (Sagami No. 91), ¥950 per seat online. 6:36 PM back from Hakone-Yumoto (Hakone No. 20), ¥1,150. Both are on top of the Hakone Freepass, ¥7,100 for 2 days." },
    { id: "fuji-excursion", day: "fuji", when: "Thu Mar 25, 9:00 PM Eastern", what: "Fuji Excursion seats for Apr 26", at: ["tokyo-mon26/jr-shinjuku"], note: "7:30 AM from Shinjuku (Fuji Excursion 3) and 4:48 PM back from Kawaguchiko (Fuji Excursion 44). ¥4,010 and ¥4,200 per person." },
    { id: "yuryo", day: "hakone", when: "Fri Mar 26", what: "Private hot spring bath for Apr 26, 3:15 PM", at: ["tokyo-mon26/hakone-yuryo"], note: "Hakone Yuryo, room for two with an open-air bath, 2 hours, ¥10,400. Opens 1 month ahead on TableCheck." },
    { id: "capybara", when: "Wed Mar 31", what: "Capybara Cafe Moffu for Apr 30, 10:30 AM", at: ["tokyo2-fri30/moffu"], note: "On Takeshita Street, ¥4,000. Opens 30 days ahead on TableCheck." },
    { id: "skytree", when: "In March", optional: true, what: "Tokyo Skytree deck for Apr 29", at: ["tokyo2-thu29/skytree"], note: "Lower deck from ¥1,800, both decks from ¥3,000. Buying online saves ¥500 per ticket." },
    { id: "ghibli", when: "Fri Apr 9, 9:00 PM Eastern", optional: true, what: "Ghibli Museum for May 2", at: ["tokyo2-sun2/shibuya"], note: "It takes the morning, about 9:30 AM to 1:30 PM with the train. May 2 can sell out fast." },
    { id: "sky", when: "Sat Apr 10, 11:00 AM Eastern", what: "Shibuya Sky for Apr 25, 5:20 PM", at: ["tokyo-sun25/shibuya-sky"], note: "Tickets open 14 days ahead at midnight Japan time, from ¥3,400 after 3:00 PM. Sunset goes first." },
    { id: "maikoya", when: "Any time in March", what: "Kimono and tea ceremony for Apr 23, 11:40 AM", at: ["osaka-fri23/maikoya"], note: "MAIKOYA Gion Kiyomizu, about 90 minutes, from ¥5,000. The kimono goes back before 6:00 PM." }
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
