# LUCID

A calm first-person game inside a lucid dream: a coastal city at night, a beach at golden hour, a deep sea and open space, all in one world. Walk, swim and fly through your own eyes, and drive any of six tuned Japanese cars, from the driver's seat or from behind.

The dream begins in the rain outside a 7-Eleven, where the cars are waiting: Mazda RX-7 (FD3S), Nissan Skyline GT-R (R34), Toyota Supra RZ, Honda NSX, Nissan Silvia (S15) and Toyota Sprinter Trueno (AE86). Each has its own engine sound, gearing and weight. Get in, and your hands lock the steering wheel onto its hub before the engine starts.

Everything is made in code: shapes, textures, light and sound. The only thing loaded from outside is Three.js 0.170.0.

- **Play:** open `index.html` in a current desktop browser (needs WebGL2 and an internet connection for Three.js).
- **Build:** `node build.mjs` joins `src/` into `index.html`.

| Key | Does |
| --- | --- |
| W A S D | move, drive |
| Mouse | look |
| Space | jump, rise, handbrake; twice to fly |
| Shift | sprint, dive, clutch kick |
| E | enter or leave the nearest car |
| C | on foot: call the last car you drove; driving: set a stuck car free |
| V | your own eyes or the view from outside, on foot and in the car |
| H | headlamps |
| R / F | gear up / down, if you choose manual |
| P | photo mode (Enter saves a PNG) |
| M | mute |
| Esc | settings |

Gamepads work too. The picture adjusts itself to the computer it runs on; Esc has the settings.

Mazda, Nissan, Toyota, Honda, their model names and 7-Eleven are trademarks of their owners. This is a non-commercial fan project with no connection to them. The cars and the shop are modelled in code; no game or manufacturer files are used.
