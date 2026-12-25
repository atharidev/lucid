# Your own badges

Replace any picture below with your own PNG and keep the file name. Any size works: it is fitted into its slot, and transparent parts stay transparent.

| File | What it is | Size of the drawing |
|---|---|---|
| `front.png` | emblem on the nose | 256 × 256 |
| `rear.png` | emblem on the tail | 256 × 256 |
| `cap.png` | wheel centre caps (round) | 256 × 256 |
| `horn.png` | middle of the steering wheel (round) | 256 × 256 |
| `name.png` | model name on the tail | 512 × 128 |
| `script.png` | second lettering, on the tail, the grille or the flanks | 512 × 128 |
| `plate.png` | number plate, front and rear (fills the whole plate) | 512 × 256 |

The folders of all 53 cars, and which files each one has, are in `MISSING.md`. A slot marked – there is empty, because the real car has no badge in that place or I found none.

Every slot now shows the maker's own emblem and lettering, drawn as shapes in code (`marks.js` and `cars.js` beside `tools/marks/make.mjs`). No picture was downloaded. The names and emblems belong to their makers; this is a hobby game with no connection to any of them. `node tools/marks/make.mjs` draws them again and never touches a picture of yours.

- On the website, or any local web server, a replaced file shows after a reload.
- If you open `index.html` by double click, run `node build.mjs` once after replacing files. That packs your pictures into `assets/badges/own.js`, which the page loads by itself.
- Pictures around 512 px look sharp. White or light grey parts are drawn as metal; everything else keeps its own colour.
- Where each badge sits on the workshop cars, its size and which face it lies on is in `tools/meet/badges.js` (then `node tools/meet/bundle.mjs` and `node build.mjs`). `node tools/yard/badges.mjs` writes the placeholders and `MISSING.md` again and never touches a picture of yours.
- Do not edit `placeholders.json`. It is how the build recognises pictures you have not changed.
