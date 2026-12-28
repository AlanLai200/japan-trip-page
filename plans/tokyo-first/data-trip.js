// The whole trip: flights, what to book and tips. The days live in data-tokyo.js, data-kyoto.js and data-osaka.js.
// Keep out of every file: booking codes, ticket and seat numbers, hotel names, prices, points, and other people's names.
window.TRIP = {
  title: "Japan 2027",
  firstDay: 0, // The number of the first day, Thu Apr 15. Set it to 1 to count from Thursday.
  dates: "Apr 15 to May 3",
  trying: "5 nights in Tokyo, then 9 in Osaka, with two day trips to Kyoto, and 3 back in Tokyo.",
  flights: [
    { label: "Going", code: "UA803", from: "IAD", leave: "Thu Apr 15, 12:30 PM", to: "HND", land: "Fri Apr 16, 3:55 PM", go: "tokyo-thu15" },
    { label: "Home", code: "UA804", from: "HND", leave: "Mon May 3, 3:45 PM", to: "IAD", land: "Mon May 3, 3:40 PM", go: "tokyo2-mon3" }
  ],
  // id: never change it, the tick marks are saved under it.
  // optional: true for something nice to have. It gets an "Optional" label and is left out of the number on the To Book button.
  // at: "page/place" of each stop that needs it, or "page/place/2" for the second visit of that day. The stop gets a ticket mark and says when booking opens.
  // day: "hakone" or "fuji" for something only that version of the day needs, see fuji-day.js.
  // vital: what must not be forgotten, shown in amber.
  // In date order. Only what can be booked before the trip. Something that is booked on the day itself is a "today" line of its stop.
  book: [
    { id: "hotels", when: "Now", what: "Two hotels", at: ["tokyo-fri16/shinjuku", "osaka-wed21/namba"], note: "Shinjuku and Namba (Osaka). The last Osaka night falls in Golden Week." },
    { id: "odori", when: "Tue Jan 5, 8:00 PM Eastern", optional: true, what: "Miyako Odori", note: "The Gion geiko dance. No refunds." },
    { id: "pokepark", when: "Mon Feb 1, 5:00 AM Eastern", optional: true, what: "PokéPark Kanto for May 2", at: ["tokyo2-sun2/miyashita"], note: "Tickets by lottery, open until Feb 12. Everyone needs a passport to register." },
    { id: "teamlab", when: "From February", what: "teamLab Planets for Apr 19, 11:30 AM", at: ["tokyo-mon19/teamlab-planets"], note: "Tickets are for a fixed entry time." },
    { id: "disney", when: "Sat Feb 20, 12:00 AM Eastern", what: "DisneySea for Apr 20", at: ["tokyo-tue20/disneysea"], note: "Goes on sale 2 months ahead, 2:00 PM Japan time." },
    { id: "timetables", when: "Late February", what: "Check all train times again", note: "New timetables start on Mar 13, 2027. Check the bus, ship and cable car times too." },
    { id: "hikiniku", when: "Mon Mar 1, Japan time", what: "Hikiniku to Come for Apr 30, 7:00 PM", at: ["tokyo2-fri30/center-gai"], note: "Priority tickets for April open on the 1st: ¥3,180 per person with the set meal. Normal seats, ¥2,180, open 7 days ahead at about 9:00 AM Japan time." },
    { id: "maikoya", when: "Any time in March", what: "Kimono & tea ceremony for Apr 23, 11:40 AM", at: ["osaka-fri23/maikoya"], note: "MAIKOYA Gion Kiyomizu, about 90 minutes, from ¥5,000. The kimono goes back before 6:00 PM." },
    { id: "kirby", when: "Wed Mar 10, 4:00 AM Eastern", what: "Kirby Café for Apr 17, 12:00 PM", at: ["tokyo-sat17/skytree"], note: "Tokyo Solamachi. Opens at 6:00 PM Japan time on the 10th. Kirby Café Osaka is near the Shinsaibashi stop on Apr 26." },
    { id: "yuryo", day: "hakone", when: "Wed Mar 17, 11:00 AM Eastern", what: "Private hot spring bath for Apr 18, 3:15 PM", at: ["tokyo-sun18/hakone-yuryo"], note: "Hakone Yuryo, room for two with an open-air bath, 2 hours, ¥11,400. Opens 1 month ahead on TableCheck." },
    { id: "romancecar", day: "hakone", when: "Wed Mar 17, 9:00 PM Eastern", what: "Romancecar seats for Apr 18", at: ["tokyo-sun18/odakyu-shinjuku"], note: "7:00 AM from Shinjuku (Hakone No. 1) and 6:45 PM back from Hakone-Yumoto (Hakone No. 28). ¥1,150 per seat online, on top of the Hakone Freepass, ¥7,100 for 2 days." },
    { id: "fuji-excursion", day: "fuji", when: "Wed Mar 17, 9:00 PM Eastern", what: "Fuji Excursion seats for Apr 18", at: ["tokyo-sun18/jr-shinjuku"], note: "7:30 AM from Shinjuku (Fuji Excursion 3) and 4:48 PM back from Kawaguchiko (Fuji Excursion 44). ¥4,010 and ¥4,200 per person." },
    { id: "nozomi1", when: "Sat Mar 20, 9:00 PM Eastern", what: "Bullet train to Osaka, Apr 21", at: ["osaka-wed21/shinagawa"], vital: "Mt. Fuji side: seat E, on the right.", note: "Station sales open 1 month ahead, 10:00 AM Japan time. Very big bags need a seat with luggage space." },
    { id: "nozomi2", when: "Mon Mar 29, 9:00 PM Eastern", what: "Bullet train to Tokyo, Apr 30", at: ["tokyo2-fri30/shin-osaka"], vital: "Mt. Fuji side: seat E, on the left.", note: "Golden Week, so book as soon as it opens." },
    { id: "capybara", when: "Wed Mar 31, 11:00 AM Eastern", what: "Capybara Cafe Moffu for May 1, 10:30 AM", at: ["tokyo2-sat1/moffu"], note: "On Takeshita Street, ¥4,000. Opens 30 days ahead on TableCheck." },
    { id: "sky", when: "Fri Apr 2, 11:00 AM Eastern", what: "Shibuya Sky for Apr 17, 3:30 PM", at: ["tokyo-sat17/shibuya-sky"], note: "Tickets open 14 days ahead at midnight Japan time, from ¥3,400 after 3:00 PM. Bring your passport on the day." },
    { id: "ghibli", when: "Fri Apr 9, 9:00 PM Eastern", optional: true, what: "Ghibli Museum for May 2", at: ["tokyo2-sun2/miyashita"], note: "About 4 hours with the train both ways. May 2 can sell out fast." },
    { id: "driver", when: "Before Apr 15", what: "Driver to Washington Dulles", at: ["tokyo-thu15/dulles"], note: "Arrive about 9:30 AM, three hours before the 12:30 PM flight." },
    { id: "tsutenkaku", when: "Before Apr 26", what: "Tsutenkaku for Apr 26, 6:30 PM", at: ["osaka-mon26/shinsekai"], note: "Tickets are for a fixed entry time, and evenings can sell out. ¥1,600 per person." }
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
