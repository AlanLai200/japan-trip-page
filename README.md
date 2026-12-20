# Japan trip page

A normal web page: agenda on the left, map on the right. On a phone (under 560 px wide, such as a folded iPhone Duo) the plan and the map are separate full screens with a switch at the bottom.
The source of truth is the note "Japan Trip 2027.md" in the Pokedex vault.
Published at https://alanlai200.github.io/japan-trip-page/ from the `main` branch. A push changes the live page.

## Files

- `data-trip.js`: flights, booking list, open questions, tips.
- `data-tokyo.js`, `data-kyoto.js`, `data-osaka.js`: the days, stops and alternatives. Tokyo holds both Tokyo stays.
- `photos-kyoto.js`, `photos-tokyo-osaka.js`: pictures for each place, with their credits.
- `app.js`, `style.css`, `index.html`: how the page works and looks.
- `viewer.js`: the large photo view.
- `credits.html`: the photo credits page.

## Change the plan

1. Open the city's data file and edit the text, times or stops. The top of `data-kyoto.js` explains each field.
2. Raise the `?v=` number everywhere in `index.html` and `credits.html`, so phones do not keep the old copy.
3. Reload the page.

A travel day has `travel: ["tokyo", "kyoto"]`, which colors it for both cities. `flight: 0` shows that flight on the day. A stop may use a place from any city.
The `order` and dates of each stay are in its data file. Booking ticks are saved in the browser of each device, not shared.

## Credits

The photo and map licenses require a credit on a public page. Photo credits are on `credits.html`, built from the photo files, so a new photo is credited automatically. The map credit and a "Photo credits" link to that page are behind the "i" button on the map. Do not remove either one.

## Before publishing

GitHub Pages is public. Keep booking codes, ticket and seat numbers, hotel names, prices, points and other people's names out of every file.
Exception: public ticket prices such as Tokyo Tower's, allowed by Alan on 2026-12-19. Never what anyone paid.
Flight numbers and times were allowed by Alan on 2026-12-17. They show when the house is empty, so ask before publishing them.

## Where the data came from (looked up 2026-12-16)

- Positions: OpenStreetMap (Nominatim and Overpass). Pins for the tea ceremony and Friday lunch are area guesses.
- Walking minutes: the routing.openstreetmap.de walking router, rounded. Yotsutsuji is raised to 30 to 40 minutes because the router ignores the climb.
- Train times: the note and kyoto.travel pages for Kyoto. The main Tokyo and Osaka hours and longer rides were checked by web search on 2026-12-17. Shorter rides and place descriptions are from general knowledge. The taxi time and the door-to-door totals are estimates. The page does not label them.
- Pictures: Wikimedia Commons, open licenses, credited on `credits.html`. They load from Wikimedia, so the page needs internet.
- Map: OpenFreeMap with English labels, no key needed. The plain OpenStreetMap image map shows only if that one is slow or fails.
