# Japan trip page

A normal web page: agenda on the left, map on the right. On a phone the map stays on top.
The source of truth is the note "Japan Trip 2027.md" in the Pokedex vault.
Published at https://alanlai200.github.io/japan-trip-page/ from the `main` branch. A push changes the live page.

## Change the plan

1. Open `data-kyoto.js` and edit the text, times or stops. The top of the file explains each field.
2. Raise the `?v=` number after that file in `index.html`, so phones do not keep the old copy.
3. Reload the page.

To add Tokyo or Osaka, copy `data-kyoto.js` and `photos-kyoto.js` to new names, change the contents,
and add both files next to the Kyoto ones in `index.html`. City buttons appear once there are two cities.

## Credits

The photo and map licenses require a credit on a public page. They are kept on `credits.html`, away from the plan.
Add new city files to the script tags there too.

## Before publishing

GitHub Pages is public. Keep hotel names, flight details, prices, points and last names out of every file.

## Where the data came from (looked up 2026-12-16)

- Positions: OpenStreetMap (Nominatim and Overpass). Pins for the tea ceremony and Friday lunch are area guesses.
- Walking minutes: the routing.openstreetmap.de walking router, rounded. Yotsutsuji is raised to 30 to 40 minutes because the router ignores the climb.
- Train times: the note, plus kyoto.travel pages. The taxi time and the door-to-door totals are estimates. The page does not label them.
- Pictures: Wikimedia Commons, open licenses, credited on `credits.html`. They load from Wikimedia, so the page needs internet.
- Map: OpenFreeMap (English labels) and OpenStreetMap (local labels), no key needed.
