// Chains: one card with one photo, and inside it every location, city by city. The locations are ordinary places in the data files.
// name, about: the card. photo: one photo of a set ("place:0"), shared by all locations. card: a name card instead, when there is no free photo.
// places: place key to the short name of that location. A place with "branches" brings the names of its branches, so its own is empty.
window.TRIP_CHAINS = {
  pokemon: { name: "Pok\u00e9mon Center", about: "The official Pok\u00e9mon stores. Shibuya and Kyoto have goods of their own.", photo: "pokemon-shibuya:0",
    places: { "pokemon-shibuya": "Shibuya", "pokemon-skytree": "Skytree Town", "pokemon-tokyo-dx": "Tokyo DX", "pokemon-mega": "Mega Tokyo", "pokemon-tokyo-station": "Tokyo Station Store", pokemon: "Kyoto", "pokemon-dx": "Osaka DX", "pokemon-osaka": "Osaka" } },
  nintendo: { name: "Nintendo Store", about: "Nintendo's own stores, with Mario, Zelda, Animal Crossing and Splatoon goods, and games to try.", photo: "nintendo-tokyo:0",
    places: { "nintendo-tokyo": "Tokyo", nintendo: "Kyoto", "nintendo-osaka": "Osaka" } },
  mugiwara: { name: "Mugiwara Store", about: "The official One Piece stores.", card: { color: "#a8431f", text: "Mugiwara Store", sub: "One Piece" },
    places: { "mugi-shibuya": "Shibuya", "mugi-harajuku": "Harajuku", "mugi-tokyo": "Tokyo Station", "mugi-ikebukuro": "Ikebukuro", "mugi-odaiba": "Odaiba", "mugi-kyoto": "Kyoto", "mugi-umeda": "Umeda", "mugi-abeno": "Abeno" } },
  jump: { name: "Jump Shop", about: "Shonen Jump stores, with One Piece and more.", photo: "jump-solamachi:0",
    places: { "jump-parco": "Shibuya", "jump-solamachi": "Skytree", "jump-tokyo": "Tokyo Station", "jump-dome": "Tokyo Dome City", "jump-ikebukuro": "Ikebukuro", "jump-yokohama": "Yokohama", "jump-lucua": "LUCUA South", "jump-hep": "HEP FIVE", "jump-daimaru": "Shinsaibashi", "jump-tennoji": "Tennoji" } },
  kirby: { name: "Kirby Caf\u00e9", about: "Kirby-shaped food, drinks and goods.", photo: "kirby:0",
    places: { "kirby-cafe": "Tokyo", "kirby-shop": "The Store", "kirby-osaka": "Osaka" } },
  donguri: { name: "Donguri Republic", about: "Studio Ghibli stores.", card: { color: "#3f7a3a", text: "Donguri Republic", sub: "Studio Ghibli" },
    places: { "ghibli-store": "Skytree", donguri: "Ninenzaka" } },
  onitsuka: { name: "Onitsuka Tiger", about: "Japanese sneakers.", photo: "onitsuka:0",
    places: { onitsuka: "Ginza", "onitsuka-kyoto": "Kyoto" } },
  knot: { name: "Knot", about: "Japanese watches. Choose the watch, strap and buckle.", card: { color: "#27384a", text: "Knot", sub: "Watches" },
    places: { "knot-shibuya": "Shibuya", "knot-omotesando": "Omotesando", "knot-namba": "Namba Parks" } },
  kuoe: { name: "Kuoe", about: "Classic watches from a small Kyoto brand.", card: { color: "#3d3a35", text: "KUOE", sub: "Watches" },
    places: { "kuoe-omotesando": "Omotesando", "kuoe-kyoto": "Kyoto", "kuoe-sanjo": "Sanjo" } },
  katsugyu: { name: "Gyukatsu Kyoto Katsugyu", photo: "katsugyu:0", places: { "katsugyu-tokyo": "", "katsugyu-kyoto": "", "katsugyu-osaka": "" } },
  motomura: { name: "Gyukatsu Motomura", places: { "motomura-tokyo": "", "motomura-kyoto": "", "motomura-osaka": "" } }
};
