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
  // opens: when booking opens, Washington time, "2027-01-05T20:00" or only the day. Without it, it can be booked now. closes: the last day of a lottery.
  // about: "Early" or "Late" when only the part of the month is known. "opens" is then a day near the end of that part, for the order.
  // name, on (the day and time of the trip), cost, note: the words of the row. photo: an id in photos-*.js, or a place. site: the official page.
  // optional: true for something nice to have. It gets an "Optional" label and is left out of the number on the To Book button.
  // at: "page/place" of each stop that needs it, or "page/place/2" for the second visit of that day. The stop gets a ticket mark.
  // day: "hakone" or "fuji" for something only that version of the day needs, see fuji-day.js.
  // vital: what must not be forgotten, shown in amber.
  // In date order. Only what can be booked before the trip. Something that is booked on the day itself is a "today" line of its stop.
  book: [
    { id: "maikoya", name: "Kimono & Tea Ceremony", on: "Fri Apr 23, 11:30 AM", cost: "¥7,700 per person", at: ["osaka-fri23/maikoya"], photo: "kimono", site: "https://mai-ko.com/tour/kimono-tea-ceremony-gion-kiyomizu-at-the-registered-cultural-property/", note: "MAIKOYA Gion Kiyomizu. Free to cancel until 24 hours before." },
    { id: "massage", name: "Head Massage", on: "Mon Apr 26, 1:30 PM", cost: "¥23,000 per person", at: ["osaka-mon26/namba"], photo: "head-massage", site: "https://mod-beauty.jp/", note: "Salon MOD in Namba, for two people." },
    { id: "driver", name: "Driver to Dulles", on: "Thu Apr 15, at the airport by 9:30 AM", at: ["tokyo-thu15/dulles"], photo: "dulles", note: "Three hours before the 12:30 PM flight." },
    { id: "nintendo-museum", opens: "2027-01-01", closes: "2027-01-31", optional: true, name: "Nintendo Museum", on: "A day in April, not a Tuesday", cost: "¥3,300 per person", photo: "nintendo-museum", site: "https://museum.nintendo.com/en/guide/visit-flow/index.html", note: "Drawing with a Nintendo Account. Results on Feb 1." },
    { id: "pokepark-apr", opens: "2027-01-01T05:00", closes: "2027-01-12", optional: true, name: "PokéPark, April Lottery", on: "Mon Apr 19", cost: "From ¥7,900 per person", photo: "pokepark", site: "https://ticket-en.pokepark-kanto.co.jp/", note: "Pick the Trainer's Pass, it includes the forest. Needs every passport number." },
    { id: "odori", opens: "2027-01-05T20:00", optional: true, name: "Miyako Odori", on: "Any day in April", cost: "From ¥5,000 per person", photo: "miyako-odori", site: "https://miyako-odori.jp/english/", note: "The spring dance of the Gion geiko. No refunds." },
    { id: "tsutenkaku", opens: "2027-01-25T10:00", name: "Tsutenkaku Tower & Slide", on: "Mon Apr 26, 6:30 PM", cost: "¥2,700 per person", at: ["osaka-mon26/shinsekai"], photo: "tsutenkaku", site: "https://ars-tsutenkaku.triplabo.jp", note: "Last slide at 8:00 PM, and not after alcohol." },
    { id: "ramen", opens: "2027-01-27T20:00", optional: true, name: "Chicken Ramen Workshop", on: "Wed Apr 28", cost: "¥1,200 per person", at: ["osaka-wed28/cup-noodles"], photo: "cup-noodles", site: "https://www.cupnoodles-museum.jp/en/osaka_ikeda/", note: "Make the noodles by hand at the Cup Noodles Museum. The normal cup needs no booking." },
    { id: "teamlab", opens: "2027-01-31", about: "Late", name: "teamLab Planets", on: "Mon Apr 19, 11:30 AM", cost: "About ¥4,600 per person", at: ["tokyo-mon19/teamlab-planets"], photo: "teamlab-planets", site: "https://teamlabplanets.dmm.com/en/ticket", note: "Three free changes, no refunds." },
    { id: "pokepark", opens: "2027-02-01T05:00", closes: "2027-02-12", optional: true, name: "PokéPark, May Lottery", on: "Sun May 2", cost: "About ¥9,400 per person", at: ["tokyo2-sun2/miyashita"], photo: "pokepark", site: "https://ticket-en.pokepark-kanto.co.jp/", note: "Only if April is not won." },
    { id: "usj", opens: "2027-02-01", about: "Early", optional: true, name: "Universal Studios Japan", on: "Thu Apr 22", cost: "From ¥8,400 per person", photo: "usj", site: "https://www.usj.co.jp/web/en/us/tickets/express-pass", note: "Check the anime event dates first. Express Passes can sell out in an hour. Entry tickets open about Feb 19." },
    { id: "disney", opens: "2027-02-20T00:00", name: "DisneySea", on: "Tue Apr 20", cost: "¥10,900 per person", at: ["tokyo-tue20/disneysea"], photo: "disneysea", site: "https://www.tokyodisneyresort.jp/en/ticket/index.html" },
    { id: "timetables", opens: "2027-02-27", about: "Late", name: "Check All Train Times", icon: "schedule", note: "New timetables start on Mar 13. Check the bus, ship and cable car times too." },
    { id: "hikiniku", opens: "2027-02-28T10:00", name: "Hikiniku to Come", on: "Fri Apr 30, 7:00 PM", cost: "¥3,180 per person", at: ["tokyo2-fri30/center-gai"], photo: "hikiniku", site: "https://www.tablecheck.com/en/shops/hikinikutocome/reserve", note: "Priority ticket with the set meal. Free to cancel until 8 days before." },
    { id: "pokemon-cafe", opens: "2027-03-09", about: "Early", name: "Pokémon Café Osaka", on: "Mon Apr 26, 4:00 PM", cost: "About ¥3,500 per person", at: ["osaka-mon26/shinsaibashi"], photo: "pokemon-cafe", site: "https://www.pokemon-cafe.jp/en/cafe/", note: "Opens at 4:00 AM. The day is announced in late February. Free to cancel until the night before." },
    { id: "kirby", opens: "2027-03-10T04:00", name: "Kirby Café Tokyo", on: "Sat Apr 17, 12:00 PM", cost: "Dishes from ¥2,500", at: ["tokyo-sat17/skytree"], photo: "kirby", site: "https://kirbycafe.jp/", note: "Gone in minutes. Make the account first, with the name on your ID." },
    { id: "yuryo", opens: "2027-03-17T11:00", day: "hakone", name: "Private Hot Spring Bath", on: "Sun Apr 18, 3:30 PM", cost: "¥11,400 per couple", at: ["tokyo-sun18/hakone-yuryo"], photo: "private-bath", site: "https://www.tablecheck.com/en/shops/hakoneyuryo/reserve", note: "Hakone Yuryo, a room for two with an open-air bath, 2 hours." },
    { id: "romancecar", opens: "2027-03-17T21:00", day: "hakone", name: "Romancecar to Hakone", on: "Sun Apr 18, 7:00 AM", cost: "¥1,150 per seat, one way", at: ["tokyo-sun18/odakyu-shinjuku"], photo: "romancecar", site: "https://odakyu-global.com/passes/romancecar/", note: "Out at 7:00 AM (Hakone No. 1), back at 6:45 PM (Hakone No. 28). The 2-day Freepass is ¥7,100." },
    { id: "fuji-excursion", opens: "2027-03-17T21:00", day: "fuji", name: "Fuji Excursion Train", on: "Sun Apr 18, 7:30 AM", cost: "¥4,010 out, ¥4,200 back", at: ["tokyo-sun18/jr-shinjuku"], photo: "chureito", note: "Out at 7:30 AM (Fuji Excursion 3), back at 4:48 PM (Fuji Excursion 44)." },
    { id: "nozomi1", opens: "2027-03-20T21:00", name: "Bullet Train to Osaka", on: "Wed Apr 21, 10:07 AM", cost: "¥14,520 per person", at: ["osaka-wed21/shinagawa"], photo: "shinkansen", site: "https://smart-ex.jp/en/", vital: "Mt. Fuji side: seat E, on the right.", note: "Very big bags need a seat with luggage space." },
    { id: "nozomi2", opens: "2027-03-29T21:00", name: "Bullet Train to Tokyo", on: "Fri Apr 30, 10:30 AM", cost: "¥14,920 per person", at: ["tokyo2-fri30/shin-osaka"], photo: "shinkansen", site: "https://smart-ex.jp/en/", vital: "Mt. Fuji side: seat E, on the left.", note: "Golden Week, so book as soon as it opens." },
    { id: "capybara", opens: "2027-03-30T11:00", name: "Capybara Cafe Moffu", on: "Sat May 1, 10:30 AM", cost: "¥4,000 per person", at: ["tokyo2-sat1/moffu"], photo: "capybara", site: "https://www.tablecheck.com/en/shops/capibaramoffu-takeshitastreet/reserve", note: "Paid ahead, no refunds. If May 1 is not open yet, try the next day." },
    { id: "sky", opens: "2027-04-02T11:00", name: "Shibuya Sky", on: "Sat Apr 17, 3:30 PM", cost: "¥3,400 per person", at: ["tokyo-sat17/shibuya-sky"], photo: "shibuya-sky", site: "https://www.shibuya-scramble-square.com/sky/ticket/", note: "Bring your passport on the day." },
    { id: "ghibli", opens: "2027-04-09T21:00", optional: true, name: "Ghibli Museum", on: "Sun May 2", cost: "¥1,000 per person", at: ["tokyo2-sun2/miyashita"], photo: "ghibli", site: "https://www.ghibli-museum.jp/en/tickets/", note: "About 4 hours with the train both ways." }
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
