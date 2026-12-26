// The Mt. Fuji day. It can take the place of the day with "swap" in data-tokyo.js; index.html decides which one shows (TRIP_DAY).
(() => {
  const tokyo = window.TRIP_CITIES.filter((c) => c.name === "Tokyo"), city = tokyo.find((c) => c.days.some((v) => v.swap)), old = city.days.find((v) => v.swap), weekday = !/^S/.test(old.tab);
  const home = tokyo.find((c) => c.places["fuji-trip"]).places, FUJIKYU = "#0033DD", EXCURSION = "#5B4B9E", RED_BUS = "#C9242F"; // The colors of the lines.
  home["jr-shinjuku"] = { name: "JR Shinjuku Station", ja: "JR 新宿駅", area: "Shinjuku", at: [35.68888, 139.70007], find: "fuji excursion", about: "Where the direct train to Mt. Fuji leaves, by the South Gate." };
  const day = {
    id: old.id, tab: old.tab, title: old.title, swap: "fuji", moving: old.moving, dusk: old.dusk && "kawaguchiko", theme: "Mt. Fuji", brief: "Mt. Fuji", trip: "Mt. Fuji", hero: "chureito", skip: old.skip, alert: "Best on a clear day. This is the north side of Mt. Fuji, the side with the better odds of a clear view.",
    start: { time: "7:10 AM", place: "shinjuku", title: "Leave Shinjuku Hotel", where: "Shinjuku", short: "Hotel", photos: [], departs: true, eat: ["Before 7:10 AM", old.start.eat[1]],
      next: { mode: "walk", min: "15 min", how: "To the JR gates of the station", walk: "Walkable" } },
    stops: [
      { time: "7:30 AM", place: "jr-shinjuku", title: "Fuji Excursion from Shinjuku", kind: "train", cost: "¥4,010 per person", where: "Shinjuku", short: "Shinjuku", photos: [], departs: true, fixed: true, detail: "Fuji Excursion 3, reserved seats, no change.", note: "A JR train, so use the JR gates, not Odakyu.",
        next: { mode: "train", min: "2 h 12 min", fun: "Climb to the pagoda", foot: "30 min", goal: "the pagoda", arrive: "About 9:42 AM", how: "Fuji Excursion to Shimoyoshida, then on foot with the steps",
          ride: [["Fuji Excursion 3", EXCURSION, "Shinjuku", "Kawaguchiko", "1 h 42 min"]], off: "Shimoyoshida" } },
      { time: "9:45 AM", end: "10:50 AM", place: "chureito", title: "Chureito Pagoda", where: "Fujiyoshida", short: "Chureito",
        next: { mode: "walk", min: "30 min", fun: "Walk down through the old town", how: "Down the steps and through the old town", walk: "Walkable" } },
      { time: "11:20 AM", end: "11:40 AM", place: "honcho-fuji", title: "Honcho Street", where: "Fujiyoshida", short: "Honcho", cost: "¥310 per person, for the train to Kawaguchiko", note: "Take the photo from the sidewalk at the Honcho 2 crossing. Cross on green and do not stop on the crosswalk.",
        next: { mode: "train", min: "27 min", foot: "2 min", goal: "the Lawson", leave: "11:40 AM", start: "10 min", leaves: "Honcho Street", how: "Fujikyu Line from Gekkoji",
          ride: [["Fujikyu Line", FUJIKYU, "Gekkoji", "Kawaguchiko", "11 min", "Leaves at 11:54 AM"]], off: "Kawaguchiko", arrive: "12:07 PM" } },
      { time: "12:10 PM", end: "12:25 PM", place: "lawson-fuji", title: "Lawson with Mt. Fuji", where: "Kawaguchiko", short: "Lawson", note: "Take the photo from the other side of the road. Cross at the lights, about 80 m along.",
        next: { mode: "walk", min: "2 min", how: "Back to the station", walk: "Walkable" } },
      { time: "12:30 PM", end: "1:20 PM", place: "kawaguchiko", title: "Hoto Lunch", kind: "eat", where: "Kawaguchiko", short: "Lunch", story: "", detail: "Hoto, thick noodles in miso stew, by the station.", note: "The red bus to Oishi Park is ¥570 per person. One leaves every 15 min, so lunch can take longer.",
        extra: [["fuji-ropeway", "", "3 min up, 14 min walk from the station."], ["oshino", "", "20 min from Chureito Pagoda by taxi."]],
        next: { mode: "bus", min: "37 min", leave: "1:20 PM", how: "Red sightseeing bus around the lake",
          ride: [["Red Sightseeing Bus", RED_BUS, "Kawaguchiko", "Oishi Park", "27 min", "Leaves at 1:30 PM"]], off: "Oishi Park", arrive: "About 1:57 PM" } },
      { time: "2:00 PM", end: "3:30 PM", place: "oishi-park", title: "Oishi Park", where: "Kawaguchiko", short: "Oishi Park",
        next: { mode: "bus", min: "39 min", leave: "3:30 PM", how: "Red sightseeing bus back to the station",
          ride: [["Red Sightseeing Bus", RED_BUS, "Oishi Park", "Kawaguchiko", "27 min", "Leaves at 3:42 PM"]], off: "Kawaguchiko", arrive: "About 4:09 PM" } },
      { time: "4:10 PM", end: "4:40 PM", place: "kawaguchiko", title: "Kawaguchiko Souvenirs", kind: "shop", where: "Kawaguchiko", short: "Souvenirs", photos: ["kawaguchiko:2", "kawaguchiko:3"], story: "", detail: "Sweets and gifts at the station before the train.", cost: "¥4,200 per person, for the train back", note: `If the bus is late, the last Fuji Excursion leaves at 5:41 PM and is in Shinjuku at ${weekday ? "7:48" : "7:40"} PM.`,
        next: { mode: "train", min: weekday ? "2 h 8 min" : "2 h 6 min", leave: "4:40 PM", how: "Fuji Excursion to Shinjuku at 4:48 PM, reserved seats",
          ride: [["Fuji Excursion 44", EXCURSION, "Kawaguchiko", "Shinjuku", weekday ? "2 h" : "1 h 58 min"]], off: "Shinjuku", arrive: weekday ? "6:48 PM" : "6:46 PM" } },
      { time: weekday ? "6:48 PM" : "6:46 PM", place: "shinjuku", title: "Back in Shinjuku", kind: "train", where: "Shinjuku", short: "Shinjuku", detail: "The evening is open." }
    ]
  };
  window.TRIP.book = window.TRIP.book.filter((b) => !b.day || b.day === window.TRIP_DAY);
  if (window.TRIP_DAY !== "fuji") { Object.assign(home["fuji-trip"], { trip: JSON.parse(JSON.stringify(day.stops)), moving: day.moving }); return; } // The idea in Activities shows the same day.
  city.days[city.days.indexOf(old)] = day;
  city.days.flatMap((d) => d.stops).forEach((s) => { if (Array.isArray(s.note)) s.note = s.note.map((t) => t.replace("we leave for Hakone at 6:40 AM", "we leave for Mt. Fuji at 7:10 AM")); });
  // The places of the Hakone day stay in Activities, now as not planned. What was a must do stays one.
  const pages = tokyo.flatMap((c) => c.lists), listed = new Set(pages.flatMap((l) => l.items.map((x) => x.place)));
  const add = (id, top) => { if (!id || listed.has(id)) return; listed.add(id); pages.find((l) => !!l.food === !!home[id].food).items.push({ place: id, top }); };
  old.stops.forEach((s) => { (s.steps || []).forEach((x) => add(x[4], !s.out && x[6] !== false)); add(s.place); (s.todo || []).forEach(([id, , , more]) => add(id, !more)); });
  pages.forEach((l) => { l.items = l.items.filter((x) => x.place !== "fuji-trip"); }); // Its three places are the day itself.
  // "Near Gora, Mon 26" names a day that is not in Hakone now. The evening in Shinjuku is still true.
  pages.flatMap((l) => l.items).forEach((x) => { x.near = x.near?.map((t) => (/Shinjuku/.test(t) ? t : t.replace(`, ${old.tab}`, ""))); });
})();
