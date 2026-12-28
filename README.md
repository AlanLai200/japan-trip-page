# Japan trip page

A normal web page: agenda on the left, map on the right. On a phone (under 560 px wide, such as a folded iPhone Duo) the plan and the map are separate full screens with a switch at the bottom.
The source of truth is the note "Japan Trip 2027.md" in the Pokedex vault.
Published at https://alanlai200.github.io/japan-trip-page/ from the `main` branch. A push changes the live page.

## Files

- The plan is Tokyo first: the four `data-*.js` files in `plans/tokyo-first/`. Osaka first, the four `data-*.js` files in this folder, is hidden but kept: an old link or saved choice opens Tokyo first. To bring it back, set `OSAKA_FIRST` to `true` in `index.html`. Everything else is shared. Each plan has its own booking ticks (`trip-booked` is Tokyo first). Changes go in `plans/tokyo-first/` only.
- `fuji-day.js`: the Mt. Fuji day that can take the place of the Hakone day. The day it replaces has `swap: "hakone"` in `data-tokyo.js`. `index.html` picks the version: `?day=fuji` or `?day=hakone` in the address, then the choice saved in the browser, then Hakone. For example `?day=fuji#tokyo-sun18`. In the booking list, `day: "hakone"` or `day: "fuji"` shows an entry only in that version. `moving: true` on a day shows the time in rides and on foot first, the whole time after it, and a total above the table. It is worked out from `start`, `ride` and `foot`; the clock always uses `min`. `fun` marks the part of a trip that is an activity in itself: a list of rides, such as `[0, 2]`, or the name of the walk. `dusk: "place id"` is the place whose sunrise and sunset the sun button uses.
- `data-trip.js`: flights, booking list (`at` puts a ticket mark on the stops), open questions, tips.
- `data-tokyo.js`, `data-kyoto.js`, `data-osaka.js`: the days, stops and extra activities. Tokyo holds both Tokyo stays. Each city's list gathers every place of its days plus these extras. `trip: "Hakone"` on a day marks a day away from the three cities, also DisneySea: it gets that name, and on the timeline, the calendar and the trip list a third of the hotel city's color and two thirds of the shared day trip color.
- `photos-kyoto.js`, `photos-tokyo-osaka.js`: pictures for each place, with their credits.
- `photos-food.js` and `photos/`: pictures of the restaurants. These files are our own copies. `note` is the caption on the card and says "Example photo" for a dish from somewhere else.
- `reserve` and `seats` on a restaurant: the Booking and Seats rows of its card. `reserve` can be a line, or `[line, name of the booking page, address]`.
- `logos/brands/`: logos of well-known shops, shown on the map and in lists instead of the bag. `BRANDS` in `kinds.js` says which places use one and where it comes from.
- `logos/`: logos of cafés and stores, from their official sites or Commons. A place without a free photo or logo gets a name card in its own color (`card` in the data file).
- `walks.js`: walking distance and minutes from a stop to the things to do in it, from OpenStreetMap routing.
- `maps.js`: short names for the map, the stations of each train, and the walking paths to the places on the cards.
- `chains.js`: shops and restaurants with more than one location. Each chain is one card with one photo, and its locations are inside it.
- `app.js`, `index.html`, `style.css`: how the page works and looks. `day.css` styles the day page on top of `style.css`.
- `icons.js`, `kinds.js`: the icon set (Material Icons Round, Apache License 2.0; the binoculars, bus, car, boat and plane are from Material Design Icons, Apache License 2.0; the torii and the train are our own) and what we do at each place. Sightseeing and Do have one icon for each activity. A new place needs one.
- `routes.js`: the real train and walking routes between stops, from OpenStreetMap. A new pair of stops without one gets a straight line.
- `viewer.js`: the large photo view.
- `lib/`: Leaflet 1.9.4, MapLibre GL JS 5.24.2 and maplibre-gl-leaflet 0.1.4, unchanged and with their licenses, so the page needs no other server to start. Only the map tiles and photos come from outside.
- `nomap.js`: takes over when the map cannot start. It does the math of the map and draws nothing, so the days, cards, calendar, search and converter still work. The map area then says "The map could not load".
- `zoom.js`: makes every zoom of the map one smooth motion: wheel, trackpad, buttons, double-click.
- `prices.js`: what it costs one adult to enter each place, checked 2026-12-23. Shown only in the card of a place or a stop. A stop can have its own line instead: `cost` in the data files.
- `theme` on a day is its title: short, with " | " between two or three things. A long one takes two lines, split at a bar. `brief` is the same in two or three words, for the calendar. The page is always light: the dark colors in `style.css` and `day.css` wait for a review, and nothing sets `data-theme="dark"`. A day `start` with `quiet: true` shows the hotel on the map without a row.
- `google-places.js`: the Google Maps name and place ID of each place and branch, so a link opens the page of the place itself. Each was checked against our position. A place that is not in the file opens by its position. A third value is where directions go: the key of a gate, or `1` for our own position, when the place is a long street or a large area.
- `addresses.js`: the part of town, ward, city and postcode of each place, for its card. Never of a hotel. From OpenStreetMap, checked against the map of the Japanese government (GSI).
- The card (`cardHtml` in `app.js`) is the one place for details: photo, text, cost, hours, address, tips, days, locations and links. A stop with steps, appointments or places opens the panel, and any other stop opens its card. The arrows go through steps only when a stop has two or more with a place.
- `line` on a place: its one short line in the panel. Without it, the first sentence of the text is used. No prices or hours there.
- `tools.js`: end times of stops, sunrise and sunset, the Eastern and Japan time converter (behind the "Yen / Time" button, with `money.js`). The button has its own strip under the list, so it never covers a row.
- `guides.js`: our own drawings inside a stop. Not loaded at the moment.
- `transit.js` and `transit/`: train and subway lines on the map, one file per city.
- `credits.html`: the photo credits page.
- `budget.html`, `budget.js`, `budget.css`, `budget-data.js`: the page that adds up the whole trip for one person or one couple. Every number, choice and note is in `budget-data.js`, per person, in yen (`yen`), dollars (`usd`) or dollars for two (`couple`). Every single price can be typed over after a double click, sums cannot. `deal` is a lower price that only one couple gets, `credit` a checkbox that takes money off the chosen hotel, `only` the people who have an activity ticked at the start. Prices are always shown in dollars. The text of an `i` button is `info`: pointing shows it, a click keeps it open. `cash` holds the shares for "Cash to Bring". Activities move between "Confirmed" and "Optional" with their checkbox. Edits by a visitor go to the people picked at the top, are saved only in their browser with the parts they closed, and "Copy Link" puts them in the address. This is the only page that may show first names and points amounts (owner, 2026-12-27). Never put last names or booking codes in it. Titles on this page are in Title Case.
- `photos-budget.js`: pictures that only the budget page uses, with their credits. The other activity photos come from the trip photo files.
- `stays.html`, `stays.js`, `stays.css`, `stays-data.js`, `stays-data-osaka.js`, `stays-data-shibuya.js`: the page that compares hotels and Airbnbs in Shinjuku and Osaka, and hotels near Hyatt House in Shibuya (`stays.html?city=osaka`). The facts and prices are in the data files, one for each city. `one: true` on a city means that only one couple books there. Each place is one closed row; its video and Airbnb preview load when the row opens. `type` says how it is booked: `hotel` (book 2 rooms), `flat` (book 2 apartments) or `home` (book 1 for all four), with the same words, color and icon in the filter, the rows and on the map. The filter also says whether the two couples share the place, and `?show=home`, `own`, `hotel` or `flat` in the address opens the page with that choice. For hotels the price is the lowest across the hotel's own site, Expedia, Hotels.com, Booking.com, Priceline and Agoda: `site` names the seller, `url` is the page with that price and `photos` is the Booking.com page where that is another one. No copied photos: each place links to its listing, an open Airbnb row shows the preview that Airbnb offers under Share, Embed, when it loads, and hotels have a room video in the player of YouTube. The size drawings are made in `stays.js` from the listed size. `city.base` in a data file names the place that every other one is compared with: it stays first in the list, each row says how it differs, and the filter gets three buttons for it. Without `base` the page has none of this.

## Change the plan

1. Open the city's data file in `plans/tokyo-first/` and edit the text, times or stops. The top of `data-kyoto.js` explains each field.
2. Raise the `?v=` number everywhere in `index.html` and `credits.html`, and the same number in the `TRIP_TRANSIT` line of `app.js`, so phones do not keep the old copy.
3. Reload the page.

A travel day has `travel: ["osaka", "tokyo"]`, which colors it for both cities. A day trip has `town: "kyoto"`, which mixes in the color of that city the same way; the day itself is filed under the city of the hotel, and its rows, pins and walks have the color of the hotel city. `cal: ["DC", "DC"]` gives a flight day the DC color. `flight: 0` shows that flight on the day. A stop may use a place from any city.
`alt` on a `next` is a second way to go, for a walk of 20 minutes or more, or of 15 when the ride is at least 5 minutes faster: `mode`, `line`, `min` (door to door), `how`, `cost`, and `why` the walk is the main way. `of: "start"` or `of: "foot"` puts it at the first or the last walk of a trip, with `from` and `to`. `of: "first"` is for a trip whose first ride is the main way and a walk the other: `main` holds the `min` (door to door, with the wait), `how` and `cost` of the ride. `via` keeps the Google directions of a walk on the way it was chosen for.

`route` on a `next` names a line of `routes.js` when two plans ride differently between the same stops. The `order` and dates of each stay are in its data file, and `part` tells two stays in one city apart. Booking ticks are saved in the browser of each device, not shared.

## Credits

The photo and map licenses require a credit on a public page. Photo credits are on `credits.html`, built from the photo files, so a new photo is credited automatically. Logos are listed there too. The map credit and a "Photo credits" link to that page are behind the "i" button on the map. Do not remove either one.

## Lists of places

The search shows its results under Days, Activities, Food and Shops. Only the best kind of match is shown: a name first, then a kind or an area, and the texts only when no name fits. Each city has one list, `#tokyo-activities`. The data keeps two, places and food, and `app.js` joins them. `CATS` in `app.js` puts every place in one of three groups, Activities, Food or Shops, and gives it one type. The address keeps the filters, such as `#tokyo-activities?kind=shops&type=anime-characters&series=one-piece&sort=day`. Keys: `kind` (`activities`, `food`, `shops`), `q` (a word to search for), `area`, `type`, `series`, `status` (`must`, `planned`, `open`) and `sort` (`area`, `day`, `name`). Old links such as `#tokyo-alts/shinjuku`, `#tokyo-food` and `?type=go-karts` still work, see `NOW_AT`.

## Before publishing

GitHub Pages is public. Keep booking codes, ticket and seat numbers, hotel names, prices, points and other people's names out of every file.
Exception: public ticket prices such as Tokyo Tower's, allowed on 2026-12-19. Never what anyone paid.
Flight numbers and times are allowed. Ask before adding more.

## Where the data came from (looked up 2026-12-16)

- Positions: OpenStreetMap (Nominatim and Overpass). Pins for the tea ceremony and Friday lunch are area guesses.
- Walking minutes: the routing.openstreetmap.de walking router, rounded. Yotsutsuji is raised to 30 to 40 minutes because the router ignores the climb.
- Train times: the note and kyoto.travel pages for Kyoto. The main Tokyo and Osaka hours and longer rides were checked by web search on 2026-12-17. Shorter rides and place descriptions are from general knowledge. The taxi time and the door-to-door totals are estimates. The page does not label them.
- Pictures: Wikimedia Commons and one from Flickr, open licenses, credited on `credits.html`. They load from there, so the page needs internet.
- Train lines: OpenStreetMap route relations, fetched 2026-12-21 through Overpass, one direction per line, simplified to about 4 meters. The page never calls Overpass.
- Sunrise and sunset: calculated in `tools.js`, within 1 minute of the National Astronomical Observatory of Japan tables for April and May 2027.
- Haneda walk: the official arrival map at https://tokyo-haneda.com/en/flight/int/arr_step.html
- Map: OpenFreeMap with English labels, no key needed. The plain OpenStreetMap image map shows only if that one is slow or fails.
