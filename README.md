# Project Lucid

A calm first-person game inside a lucid dream: a coastal city at night, a beach at golden hour, a deep sea and open space, all in one world. Walk, swim and fly through your own eyes, and drive any of 53 tuned cars from the garage, from the driver's seat or from behind.

The dream begins in the rain outside a 7-Eleven, where the cars are waiting: Mazda RX-7 (FD3S), Nissan Skyline GT-R (R34), Toyota Supra RZ, Honda NSX, Nissan Silvia (S15) and Toyota Sprinter Trueno (AE86). Each has its own engine sound, gearing and weight. Get in, and your hands lock the steering wheel onto its hub before the engine starts.

The 7-Eleven is open: take things off the shelves, pay at the counter, heat a lunch, fill the noodles, then eat, drink or use what you bought. Every weapon shoots flowers, and whoever they reach turns into petals; there is no killing anywhere in the game. Through the Dustline gate and its menu, the fourth mode of the shooter, the **Hourglass**, is played right here in the dream: a team match, a ring of light to hold, a gun ladder, or a night of waves, inside a giant hourglass. Right mouse button aims, the wheel changes weapons. The sand climbs, and when it runs out the glass turns over and everyone falls into the other half.

Plays with keyboard and mouse, with a controller (every button can be changed) and by touch on phones and tablets.

Six **dream gates** stand at the back of the old ferry lot, beside the night meet. Each one is a live window on a race track at its own hour of the day: walk or drive through and you are on the start line; the gate behind you leads home. The city itself has no edge: walk out of it far enough and you come in on the other side.

On an island in the middle of the lot stand two **game gates**. Lucid is the front door of games.athari.dev: walk through one and you leave the dream for another, separate game: Project Apex, a driving simulator, or Dustline, one shooter with four modes under one player name (5v5, Zombies, Site Zero, Hourglass). Both link back, and you wake up in front of the gate you left by. The same games are listed under the title and in the menu's Games tab.

Sixteen **dream signs** wait to be noticed: rain that falls upward, noon in the puddles, a whale over the roofs, a door with nothing behind it. Esc keeps the list.

Everything is made in code: shapes, textures, light and sound. The only thing loaded from outside is Three.js 0.170.0.

- **Play:** open `index.html` in a current desktop browser (needs WebGL2 and an internet connection for Three.js).
- **Build:** `node build.mjs` joins `src/` into `index.html`.
- **Badges:** all 53 cars wear their makers' emblems and lettering on nose, tail, wheel caps and steering wheel, drawn as shapes in code (`tools/marks/`). They belong to their makers; this is a hobby game with no connection to them. Your own pictures can replace any of them: see `assets/badges/README.md`.
- **Sizes of the cars:** `docs/cars.md` sets every car against its published figures; `node tools/meet/audit.mjs` measures them again. Factory in the garage is the car as it left the works, Tuned has the body kit, wheels and ride height.
- **Trailer:** `node tools/trailer/rec.mjs all` records the shots inside the game, `mix.mjs` makes the sound, `cut.swift` the film, `check.swift` watches it (macOS, Google Chrome).

West of town the hills begin: four circuits (Ebisu, Meihan, Nikko, Tsukuba) and two mountain passes (Haruna, Irohazaka), with drift points, runs against the clock, a ghost of your best run and replays. Esc has a list of places to drive to, the hour, the weather and three levels of driving help.

| Key | Does |
| --- | --- |
| W A S D | move, drive |
| Mouse | look |
| Space | jump, rise, handbrake; twice to fly |
| Shift | sprint, dive, clutch kick |
| E | enter or leave the nearest car |
| C | on foot: call the last car you drove; driving: set a stuck car free |
| N | the garage: choose any car and have it brought to you |
| O | on foot beside a car: open or close the nearest door, bonnet or boot |
| V | your own eyes or the view from outside, on foot and in the car |
| H | headlamps |
| R / F | gear up / down, if you choose manual |
| X | start the run again |
| B | watch the last drive again (replay) |
| P | photo mode (Enter saves a PNG) |
| M | mute |
| Esc | settings |

Gamepads work too. The picture adjusts itself to the computer it runs on; Esc has the settings.

Mazda, Nissan, Toyota, Honda, Mitsubishi, Subaru, Suzuki, Autozam, Lexus, Porsche, their model names and 7-Eleven are trademarks of their owners. This is a non-commercial fan project with no connection to them. The cars and the shop are modelled in code; no game or manufacturer files are used.

The tracks follow the course of the real roads: map data © OpenStreetMap contributors; heights of the mountain passes from the elevation tiles of the Geospatial Information Authority of Japan.

## Alcatraz

![The island by day](docs/shots/alcatraz-day.jpg)
![The cellhouse at night](docs/shots/alcatraz-night.jpg)

A prison island in the bay, left of the Wake Up door, made in code (`ISLE` in `src/30-heights.js` for the land, `src/71-isle-build.js` for the buildings, `src/71-isle.js` for everything that happens there). Menu, Places, Alcatraz drops you in by parachute; you can also fly, swim, jump out of the fighter over it, or land the fighter on its short runway (F).

By day about 34 guards hold the docks, the cellhouse, the yard, the workshops and the towers. When the last one is petals the flag goes up and the sun goes down. By night they are zombies in torn prison stripes, wave after wave, with a big one every fourth wave; after six waves it is morning. The bell in front of the cellhouse changes the hour at any time. Chests hold a shield and one of three gifts. Health comes back when you take cover, and nobody dies: you blow away like petals and drop in again. As everywhere, guns shoot flowers.

## The fighter plane

On the beach below the 7-Eleven stands a fighter of 1944, made in code (`src/70-plane-model.js`, flown by `src/70-plane.js`). E gets in, W takes off, and it flies where you look. R rolls (or loops while climbing), Shift is fast, F lands by itself, E gets out or jumps out, V is the cockpit. The guns throw flowers. Thirteen flower hoops and balloons hang over the bay. It cannot be broken: it turns into petals and stands on the beach again.

## Saved on the device, and phones

- **Save on this device** (title screen, or Settings): keeps all of Lucid and the Wake Up message (about 11 MB), checked file by file, so it opens without downloading again and without a connection. `build.mjs` writes `save.json`, `sw.js` and `manifest.webmanifest`; `src/53-save.js` fetches, `src/sw.txt` hands out. A newer version is fetched by itself and opens the next time. After changing the three.js version run `node tools/save/three.mjs`.
- **Phones keep the picture sharp.** Only when the game runs badly for several seconds does it offer a softer picture, for that session only (`watch` in `src/62-game.js`).
- **Adam's voice** (`src/69-adam.js`): directions to the Wake Up door and questions, now and then, in quiet moments. Words in `wake/say/lines.json`, spoken by `node tools/wake/say.mjs`, to read in `docs/adam-lines.md`. Some people call "Wake up!" as they turn to petals.
- Test: `node tools/save/test.mjs`

## Wake Up

A giant door stands on the open sea across from the 7-Eleven, with a path of light leading to it (walk or drive), and it is in the menu under Places. Behind it is a message from Adam about the purpose of life, about 6 minutes. It lives in `wake/`, a page of its own that is only fetched when somebody opens it; the dream sleeps meanwhile and you come back to where you were. No name, answer or choice is saved or sent.

- `wake/words.json` holds every word with its source; `node tools/wake/page.mjs` writes `wake/words.js`, `docs/wake-up-words.md` (the page to check) and `wake/voice/LINES.md` (the list of spoken lines).
- To use your own voice, replace a file in `wake/voice/` with a recording of the same name. No code changes.
- Tests: `node tools/wake/test-door.mjs`, `node tools/wake/test-message.mjs`, pictures with `shots.mjs` and `world.mjs`.
- Quran meaning: Saheeh International through QuranEnc.com. Recitation: Mishary Rashid Alafasy through EveryAyah.com, unchanged. Font: Amiri Quran (SIL OFL). The English voice is generated (Kokoro, Apache 2.0).
