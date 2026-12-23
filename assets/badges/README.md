# Your own badges

Replace any picture below with your own PNG and keep the file name. Any size works: it is fitted into its slot, and transparent parts stay transparent.

| File | What it is | Size of the placeholder |
|---|---|---|
| `front.png` | emblem on the nose | 256 × 256 |
| `rear.png` | emblem on the tail | 256 × 256 |
| `cap.png` | wheel centre caps (round) | 256 × 256 |
| `horn.png` | middle of the steering wheel (round) | 256 × 256 |
| `name.png` | model name on the tail | 512 × 128 |
| `script.png` | second lettering on the tail | 512 × 128 |
| `plate.png` | number plate, front and rear (fills the whole plate) | 512 × 256 |

Every car has the same seven files, in its own folder:

| Folder | Car |
|---|---|
| `rx7/` | Mazda RX-7 (FD3S) |
| `gtr/` | Nissan Skyline GT-R (BNR34) |
| `supra/` | Toyota Supra RZ (JZA80) |
| `nsx/` | Honda NSX |
| `s15/` | Nissan Silvia S15 |
| `ae86/` | Toyota Sprinter Trueno AE86 |

`rear.png` of the AE86 is empty on purpose, because the real car has no emblem there. Put a picture in and it appears.

- On the website, or any local web server, a replaced file shows after a reload.
- If you open `index.html` by double click, run `node build.mjs` once after replacing files. That packs your pictures into `index.html`.
- Pictures around 512 px look sharp. White or light grey parts are drawn as metal; everything else keeps its own colour.
- Do not edit `placeholders.json`. It is how the build recognises pictures you have not changed.
