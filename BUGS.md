# Bugs

Found while testing; each one was seen, fixed and seen again. Newest pass at the bottom.

## Test pass 1

| # | What was wrong | Where | State |
|---|---|---|---|
| 1 | Road beside the Ebisu paddock climbed 2.4 m past a level yard: a car was thrown 1.7 s through the air | toEbisu | fixed: the road runs level past the yard |
| 2 | The same step at the top of both passes (1.45 m, 0.87 m) | Haruna, Irohazaka | fixed: the turning places are level |
| 3 | The jump at Ebisu never lifted a car | Ebisu Minami | fixed: a lip after the long climb, 0.2 s in the air at 63 km/h |
| 4 | Cars drove through trees | the hills | fixed: every drawn trunk stops a car |
| 5 | Asphalt looked like reptile skin close up and shimmered in rows further off | all new roads | fixed: stones that never repeat |
| 6 | Leaf trees looked like crumpled paper near the camera | the hills | fixed: single leaves |
| 7 | Replay camera could stand behind a wall | replay | fixed: it needs a clear view of the car |
| 8 | A light touch of a wall cost the whole chain of points | drift score | fixed: it costs part of the multiplier |
| 9 | The hills rendered a mirror image of the town street in rain, never visible | renderer | fixed: about 180 draw calls saved |
| 10 | The town could be heard in the hills, wind and insects could not | sound | fixed |
| 11 | A turning car clipped a walker about once in 20 minutes | town crossings | fixed: cars look round the bend, walkers do not step in front of a rolling car |
| 12 | Cars overlapped when one stopped inside a junction, and when one overtook you against oncoming traffic | town streets | fixed: 80 simulated minutes, none |
| 13 | Side streets ended at a hidden pit up to 9 m deep behind the last houses (made by the new hills) | west edge of town | fixed: level grass |
| 14 | The earth over the coast tunnel was only partly solid: a car sank into it | tunnel hill | fixed: driven on exactly as drawn |
| 15 | A car that came down on a guard rail or low wall stayed on it for ever | everywhere | fixed: it can drive off; 1 in 1,000 reckless drives still wedges between two trees, C frees it |
| 16 | The pause menu was taller than the screen | menu | fixed: two columns, all visible at 720p |
| 17 | "Coast highway" put the car across a lane line and rolling | fast travel | fixed |
| 18 | Lamp light in wet air turned one street into orange milk | town at night in rain | fixed: it glows and stays clear |
| 19 | A walker who changed their mind at a crossing could crash the frame, about once in ten minutes | crowd | fixed |
| 20 | Walkers went through a car that had stopped across a crossing | crowd | fixed: they walk round it |
| 21 | The summit lot of Haruna was always buried in white mist: the haze that hides the far ends of the beach also covered the mountains | Haruna, all hours | fixed: it stays on the coast |
| 22 | Number plates turned black at some angles; drains in the track walls and the start banners flickered | cars, all tracks | fixed: the layers no longer touch |
| 23 | Near-black gloves on a near-black dash: the hands could not be seen at dusk or night | every cockpit | fixed: worn grey-brown leather with a soft edge |
| 24 | In a replay from the driver's seat the left hand never left the gear lever | replay | fixed |
| 25 | People walked stiffly, slid, swung wide and bumped the walls | crowd | fixed: the whole walk was made again, feet stay where they are put |
| 26 | Pop-up lamps were open shells with loose parts: thin lid, no floor, no sides | RX-7, NSX, AE86 | fixed: a closed housing with real lamps, hinged at its rear edge, in a real opening |
| 27 | Pop-up lamps rose without a sound, and shone before they were up | RX-7, NSX, AE86 | fixed: a motor both ways; the light comes up with the lamp |
| 28 | A false step ran across the nose of the NSX | NSX | fixed |
| 29 | Cars at the meet had no lids at all where their pop-up lamps should be | car meet | fixed |
| 30 | All six cars had the same plain wheel, and hands lay on it without gripping | cockpits | fixed: six racing wheels, fingers close round the rim at every angle |
| 31 | The wheel waiting to be fitted lay half inside the dashboard | cockpits | fixed: each car has its own clear place |
| 32 | (made and caught in this pass) town cars vanished for good after a person crossed in front of them | town traffic | fixed |
| 33 | (made and caught in this pass) the loose wheel stuck out through the windscreen of every parked car | all six cars | fixed: its place is measured against the dash and the glass |
| 34 | Bodies up to 6 % off their published size (track, width, wheels most of all) | all 53 cars | fixed: 51 of 53 within 1 % in all eight sizes; the Roadster ND and the Beat are measured with the roof down |
| 35 | The Factory version of the six originals still wore lip, skirts, wing and big exhausts | six originals | fixed: the kit belongs to Tuned only |
| 36 | Imitation maker's logos were drawn on noses, tails, caps and wheels | all 53 cars | fixed: taken out, neutral placeholders in seven slots per car |
| 37 | Badges and plates of the six originals 4 % too narrow | six originals | fixed |
| 38 | Number plates half black from far away | workshop cars | fixed: plates stand 4 mm further out |
| 39 | (made and caught in this pass) rear plates sank into the body on several cars | S13, Evo V, Evo IX, Levin, R32, Z33 | fixed |
| 40 | Tail lamps far too dark by day | all 53 cars | fixed |
| 41 | Red specks in the black lower half of the Levin | Levin | fixed |
| 42 | A dark band ran along the top of both front wings, beside the bonnet | Civic EG6 | fixed: that strip of paint was drawn face down |
| 43 | Fine dark specks in light paint through a long lens | KPGC10, R34 | open: only seen in telephoto pictures, not from where a player stands |
| 44 | Dark flap in the paint above the headlamp | GR Supra A90 | fixed: wing and bonnet edge meet at one height; the lamp is one lens round the corner |
| 45 | Black sliver at the corner of the boot | KPGC10 | fixed: the lid's lining stands back from the overhanging tail |
| 46 | A hard line of light crossed the path to the Wake Up door | sea | fixed: the running light now swells and fades instead of starting at an edge |
| 47 | Arriving suddenly beside a car (from the menu, or by falling) could freeze the page for good: the doors were measured on the thinned-out far copy, whose length has no end | every parked car | fixed: always measured on the full car |
| 48 | Down while gliding forward sped you up instead of taking you down | touch | fixed: Down is a control of its own |
| 49 | Labels in the top row ran over each other, Fly was out of reach, things could only be stepped through one by one | touch, on foot | fixed: fewer and larger buttons, one picture that opens everything you can hold |

Known and left: in 80 simulated minutes of town traffic two turning cars touched once, for a third of a second, and one walker brushed a stopped car once.

## Last full pass

Menus, travel, saving and loading, 3,470 reckless drives over the whole map, 96 clean laps (six cars, twelve roads), all six districts at four times of day and weathers, traffic for 80 simulated minutes, 54 trips with replays (memory flat at 80 MB), gamepad, photo mode, the opening, sea and space: nothing new found.

1920x1080, High, frames in four seconds (60 a second is the ceiling of the test screen): town at night in rain 241, car meet 241, Meihan at night in rain 240, Haruna 239, Irohazaka 238.

After fixes 21 to 24 (found while filming the trailer): menus, replay, world edges and the black-frame check again without a fault; 4,969 more reckless drives, 7 stuck, six of them on the steep earth around the coast tunnel; town and meet at night in rain, Haruna summit, Ebisu, Meihan and the coast at 60 frames a second at 1920x1080, High.

After 25 to 33: menus (every control, travel, replay, saving), gamepad, window sizes, all six cars entered and left, sea and space; 5,194 reckless drives, 6 stuck, 5 of them on the steep earth around the coast tunnel; 14,400 steps of town crowd and traffic; the black-frame check at night in rain; 60 frames a second at 1920x1080, High, in six places. Worst single frame 30 ms, at the car meet.
