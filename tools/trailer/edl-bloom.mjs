// the big film again, in bloom: one city, three doors, guns that shoot flowers. 60 frames a second; at = first frame taken, n = how many, sp = speed
export const FX = ['carDoor', 'lock0', 'lock1', 'lock2', 'fire', 'shift', 'blowoff', 'pop', 'thud'], FX2 = ['arrive', 'splash', 'whoosh', 'boom', 'glassTurn', 'moved', 'shift2', 'thud2', 'cap'], LUFS = -14;
const APEX = [.36, .82, 1], DUST = [1, .50, .16], ZERO = [.30, 1, .62], hot = (t, n = 40, size = .22) => ({ t, n, size, hot: true });
export const edl = [
  // you know this place
  { id: 'n01', at: 14, n: 118, ev: .22, vol: 1.3, bar: 1, z: [1, 1.05], word: { t: 'YOU HAVE BEEN HERE BEFORE.', at: 46, n: 104, size: .098 }, hits: [['boom', 0, .8, 1.6]] },
  { id: 'n03', at: 30, n: 84, ev: .30, vol: 1.0, hits: [['whoosh', -4, .6, .8]] },
  { id: 'n02', at: 24, n: 66, ev: .16, vol: 1.2 },
  { id: 'n05', at: 40, n: 130, ev: .22, vol: 1.3, word: { t: 'YOU NEVER REMEMBER THE DOORS.', at: 16, n: 104, size: .098 }, hits: [['lock1', 14, 1.1]] },
  { id: 'black', at: 0, n: 30, vol: 0 },
  // one city
  { id: 'k05e', at: 30, n: 56, ev: .24, vol: 1.3, gl: 10, word: hot('ONE CITY.', 46), hits: [['boom', 0, 1.0, 1.8]] },
  { id: 'w1', at: 14, n: 34, ev: .70, vol: 1.2, z: [1.06, 1], hits: [['lock2', 0, 1.2]] },
  { id: 'k06c', at: 12, n: 36, ev: .70, vol: 1.2, hits: [['shift', 14, 1.6]] },
  { id: 'n07', at: 20, n: 44, ev: .20, vol: 1.3, hits: [['lock1', 6, 1.1]] },
  { id: 'k05d', at: 112, n: 48, ev: .18, vol: 1.7, hits: [['carDoor', -2, 1.0]] },
  { id: 'm5', at: 18, n: 46, ev: -.04, vol: 1.6, gl: 6, hits: [['blowoff', 0, .8]] },
  { id: 'd2', at: 34, n: 40, ev: .15, vol: 1.2, hits: [['shift', 0, .9]] },
  { id: 'n10', at: 84, n: 62, ev: .06, vol: 1.2, hits: [['pop', 0, .9]] },
  { id: 'n09', at: 24, n: 72, ev: .16, vol: 1.1, z: [1, 1.04], hits: [['arrive', 0, .7]] },
  { id: 'g13', at: 66, n: 58, ev: .28, vol: 1.1, hits: [['splash', 0, .8]] },
  { id: 'black', at: 0, n: 58, vol: 0, word: { ...hot('THREE DOORS.', 52), at: 6 }, hits: [['boom', 6, 1.0, 1.6], ['lock0', 6, .9]] },
  // the first
  { id: 'k07', at: 66, n: 78, ev: .20, vol: 1.2, tag: { a: 'DOOR ONE', b: 'PROJECT APEX', c: '49 cars. Three tracks. Race your friends.', at: 4, n: 176, col: APEX }, hits: [['whoosh', 44, 1.0, .8]] },
  { id: 'a1', at: 26, n: 62, ev: .26, vol: .8, bar: 0, gl: 8, hits: [['shift', 0, 1.0]] },
  { id: 'a2', at: 12, n: 56, ev: .20, vol: .8 },
  { id: 'a3', at: 30, n: 52, ev: .10, vol: .8, hits: [['pop', 0, .9]] },
  { id: 'a5', at: 40, n: 50, ev: .04, vol: .8, hits: [['thud', 0, .8]] },
  { id: 'a4', at: 40, n: 58, ev: .02, vol: .8, gl: 5, hits: [['blowoff', 0, .8]] },
  { id: 'black', at: 0, n: 18, vol: 0, hits: [['lock1', 2, 1.2]] },
  // the second
  { id: 'k08', at: 46, n: 74, ev: .14, vol: 1.2, tag: { a: 'DOOR TWO', b: 'DUSTLINE', c: 'Five against five. Every shot is a flower.', at: 4, n: 170, col: DUST }, hits: [['whoosh', 40, .9, .8]] },
  { id: 'b5', at: 2, n: 88, ev: .62, vol: 1.0, gl: 8 },
  { id: 'b6', at: 44, n: 112, ev: .66, vol: 1.3, word: { t: 'NOBODY FALLS HERE.', at: 34, n: 74, size: .098, y: .2 }, hits: [['boom', 20, .6, 1.4]] },
  { id: 'b7', at: 22, n: 60, ev: .55, vol: .9 },
  { id: 'u1', at: 24, n: 92, ev: .20, vol: 1.3, word: { t: 'THE SAND DOES NOT WAIT.', at: 8, n: 80, size: .098 }, hits: [['boom', 0, .7, 1.6]] },
  { id: 'f02', at: 16, n: 66, ev: .14, vol: 1.1 },
  { id: 'f03', at: 48, n: 78, ev: .16, vol: 1.2 },
  { id: 'u3', at: 108, n: 80, ev: .16, vol: 1.2, hits: [['glassTurn', 0, .9]] },
  { id: 'black', at: 0, n: 18, vol: 0, hits: [['lock2', 2, 1.2]] },
  // the third
  { id: 'k11', at: 60, n: 78, ev: .18, vol: 1.2, tag: { a: 'DOOR THREE', b: 'SITE ZERO', c: 'Five against five. Three towns. One plan.', at: 4, n: 176, col: ZERO }, hits: [['whoosh', 46, 1.0, .8]] },
  { id: 'z07', at: 58, n: 112, ev: .14, vol: 1.0, with: 'n02', withVol: .7, gl: 8, hits: [['boom', 0, .8, 1.8]] },
  { id: 'z02', at: 8, n: 130, ev: .22, vol: 1.0 },
  { id: 'z21a', at: 40, n: 36, ev: .02, vol: 1.0, hits: [['whoosh', -4, .6, .6]] },
  { id: 'z31', at: 30, n: 160, ev: .04, vol: 1.1, word: { t: 'THEY BLOOM.', at: 52, n: 92, size: .12, y: .2 }, hits: [['boom', 18, .6, 1.8]] },
  { id: 'z33', at: 14, n: 118, ev: .02, vol: 1.1, gl: 5 },
  { id: 'z32', at: 30, n: 50, ev: .34, vol: 1.2, with: 'n02', withVol: .6 },
  { id: 'z03', at: 26, n: 84, ev: -.14, vol: .9 },
  { id: 'z01', at: 70, n: 70, ev: .30, vol: 1.0, with: 'n02', withVol: .8 },
  { id: 'z06', at: 20, n: 130, ev: -.02, vol: 1.0, with: 'n02', withVol: .5, word: { t: 'BRING YOUR FRIENDS.', at: 22, n: 92, size: .098, y: .22 }, hits: [['boom', 0, .7, 1.8]] },
  // all of it
  { id: 'n10', at: 150, n: 18, ev: .06, vol: 1.2, gl: 5, word: hot('DRIVE.', 58, .30), hits: [['pop', 0, 1.0]] },
  { id: 'a4', at: 100, n: 14, ev: .02, vol: .8 },
  { id: 'm5', at: 62, n: 14, ev: -.04, vol: 1.6 },
  { id: 'a1', at: 100, n: 14, ev: .26, vol: .8 },
  { id: 'n03', at: 140, n: 18, ev: .30, vol: 1.2, gl: 5, word: hot('DREAM.', 56, .30), hits: [['splash', 0, .8]] },
  { id: 'g13', at: 130, n: 14, ev: .28, vol: 1.1 },
  { id: 'n01', at: 140, n: 14, ev: .22, vol: 1.3 },
  { id: 'n05', at: 150, n: 12, ev: .20, vol: 1.1 },
  { id: 'z33', at: 66, n: 18, ev: .04, vol: 1.0, gl: 5, word: hot('BLOOM.', 62, .30), hits: [['boom', 0, .8, .7]] },
  { id: 'b6', at: 84, n: 14, ev: .66, vol: 1.2 },
  { id: 'f03', at: 84, n: 14, ev: .16, vol: 1.2 },
  { id: 'z31', at: 110, n: 20, ev: .04, vol: 1.0, quiet: 16, gl: 5 },
  // and then nothing
  { id: 'black', at: 0, n: 104, vol: 0, word: { t: 'WAKE UP.', at: 34, n: 58, size: .15 } },
  { id: 'n16', at: 20, n: 362, ev: .12, vol: 1.5, bar: 0, fadeIn: 14, z: [1, 1.03], end: ['WHICH DOOR TONIGHT?', 'PLAY FREE NOW', 'No download. Phone or computer.', 'games.athari.dev'], endAt: 40, fadeOut: 40, hits: [['lock1', 4, 1.1]] },
];
console.error((edl.reduce((s, c) => s + c.n, 0) / 60).toFixed(1) + ' s');
