// the reveal film. id, first frame, frames (60 = one second), light, sound level, sound of the cut, words (a line may run on over the next cuts)
export const FX = ['carDoor', 'lock0', 'lock1', 'lock2', 'fire', 'shift', 'blowoff', 'pop', 'thud'];
export const edl = [
  { id: 'k00', at: 30, n: 204, ev: .20, vol: 1.3 },
  { id: 'black', at: 0, n: 48, ev: 0, vol: 0, hit: ['thud', 1.5] },
  // quiet
  { id: 'k01', at: 12, n: 324, ev: .10, vol: 1.1, fadeIn: 40, cap: 'A third of your life, you are somewhere else.', capAt: 84, capN: 210 },
  { id: 'k02', at: 24, n: 132, ev: .10, vol: 1.1 },
  { id: 'g02', at: 36, n: 162, ev: .10, vol: 1.0, cap: 'You never remember arriving.', capAt: 14, capN: 148 },
  { id: 'g01', at: 48, n: 186, ev: .12, vol: 1.1 },
  { id: 'g09', at: 24, n: 180, ev: .28, vol: 1.0, cap: 'You only remember how it felt.', capAt: 22, capN: 152 },
  { id: 'g12', at: 12, n: 168, ev: .06, vol: 1.0, cap: 'The door you feared was never locked.', capAt: 30, capN: 228 },
  { id: 'g11', at: 36, n: 162, ev: .10, vol: 1.1 },
  // the world opens
  { id: 'g14', at: 24, n: 126, ev: .40, vol: 1.2 },
  { id: 'g13', at: 60, n: 126, ev: .26, vol: 1.1 },
  { id: 'g08', at: 48, n: 162, ev: .30, vol: 1.0 },
  { id: 'k03', at: 24, n: 144, ev: .40, vol: 1.1 },
  // the night meet and the road
  { id: 'k05e', at: 18, n: 156, ev: .20, vol: 1.1 },
  { id: 'k05f', at: 40, n: 90, ev: .12, vol: 1.0 },
  { id: 'k05d', at: 24, n: 102, ev: .06, vol: 1.0 },
  { id: 'k05b', at: 12, n: 60, ev: .16, vol: 1.0 },
  { id: 'k05', at: 128, n: 62, ev: .16, vol: 1.0 },
  { id: 'p0', at: 8, n: 84, ev: .16, vol: 1.4, hit: ['carDoor', 1.2] },
  { id: 'p3', at: 8, n: 66, ev: .22, vol: 1.4 },
  { id: 'p5', at: 8, n: 66, ev: .10, vol: 1.4 },
  { id: 'w1', at: 12, n: 66, ev: .60, vol: 1.0, hit: ['lock2', 1.2] },
  { id: 'k06d', at: 9, n: 54, ev: .55, vol: 1.2 },
  { id: 'h1', at: 30, n: 102, ev: .30, vol: 1.1, cap: 'The road asks one thing. Stay awake.', capAt: 6, capN: 210 },
  { id: 'k06b', at: 9, n: 48, ev: .60, vol: 1.2 },
  { id: 'm3', at: 18, n: 72, ev: .15, vol: 1.1, hit: ['pop', .9] },
  { id: 'm5', at: 18, n: 72, ev: -.10, vol: 1.5, hit: ['shift', .9] },
  { id: 'd2', at: 30, n: 72, ev: .15, vol: 1.1, hit: ['blowoff', .9] },
  { id: 't1', at: 60, n: 174, ev: .36, vol: 1.1, with: 't1b', withVol: .8 },
  // the gates
  { id: 'g15', at: 24, n: 126, ev: .22, vol: 1.0 },
  { id: 'g17', at: 60, n: 144, ev: .14, vol: 1.2 },
  // the hourglass
  { id: 'u1', at: 6, n: 210, ev: .16, vol: 1.2, cap: 'The sand does not wait.', capAt: 30, capN: 156 },
  { id: 'u2', at: 60, n: 96, ev: .14, vol: 1.1 },
  { id: 'u3', at: 24, n: 72, ev: .14, vol: 1.1 },
  // through the first gate
  { id: 'k07', at: 60, n: 114, ev: .12, vol: 1.2 },
  { id: 'a1', at: 24, n: 96, ev: .20, vol: .62, hit: ['blowoff', .9] },
  { id: 'a2', at: 12, n: 84, ev: .20, vol: .62 },
  { id: 'a5', at: 40, n: 72, ev: .02, vol: .62, hit: ['thud', .8] },
  { id: 'a3', at: 30, n: 72, ev: .10, vol: .62, hit: ['shift', .9] },
  { id: 'a4', at: 60, n: 72, ev: .02, vol: .62, hit: ['pop', .8] },
  // through the second
  { id: 'k08', at: 60, n: 96, ev: .10, vol: 1.2 },
  { id: 'b3', at: 30, n: 108, ev: .10, vol: 1.6 },
  { id: 'b4', at: 60, n: 84, ev: .10, vol: 1.6, hit: ['thud', .7] },
  { id: 'b2', at: 30, n: 96, ev: .10, vol: 1.0 },
  // and then nothing
  { id: 'black', at: 0, n: 66, ev: 0, vol: 0 },
  { id: 'k09', at: 0, n: 840, ev: .14, vol: 1.2, fadeIn: 50, cap: 'Then morning comes.', capAt: 78, capN: 144, cap2: 'What will you carry back?', cap2At: 246, cap2N: 162, cap2X: -.12, title: 'PROJECT LUCID|Play free in your browser|games.athari.dev', titleAt: 456, fadeOut: 80 },
];
console.error((edl.reduce((s, c) => s + c.n, 0) / 60).toFixed(1) + ' s');
