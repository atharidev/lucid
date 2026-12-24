// the edit. id, first frame, frames (60 = one second), light, sound level, sound of the cut. Cuts sit on a grid of six tenths of a second.
export const edl = [
  // the dream gives itself away
  { id: 'g01', at: 12, n: 216, fadeIn: 60, ev: .12, vol: 1.1, cap: 'You fall asleep.', capAt: 72, capN: 126 },
  { id: 'g02', at: 30, n: 180, ev: .10, vol: 1.0 },
  { id: 'g03', at: 18, n: 108, ev: .30, vol: 1.1 },
  { id: 'g04', at: 20, n: 144, ev: .12, vol: 1.0, cap: 'The world holds its breath.', capAt: 18, capN: 114 },
  { id: 'g05', at: 10, n: 144, ev: .22, vol: 1.0 },
  { id: 'g06', at: 20, n: 216, ev: .12, vol: 1.3, cap: 'And you know: this is a dream.', capAt: 78, capN: 132 },
  // so it is yours
  { id: 'g07', at: 0, n: 288, ev: .42, vol: 1.0, cap: 'Bend the city.', capAt: 24, capN: 120 },
  { id: 'g08', at: 24, n: 216, ev: .30, vol: 1.0 },
  { id: 'g09', at: 70, n: 108, ev: .28, vol: 1.0 },
  { id: 'g10', at: 36, n: 108, ev: .10, vol: 1.1 },
  { id: 'g12', at: 24, n: 108, ev: .10, vol: 1.0, cap: 'Open the wrong door.', capAt: 12, capN: 150 },
  { id: 'g11', at: 24, n: 180, ev: .10, vol: 1.1 },
  { id: 'g14', at: 24, n: 108, ev: .40, vol: 1.2 },
  { id: 'g13', at: 60, n: 108, ev: .26, vol: 1.1 },
  // six roads, one step away
  { id: 'g15', at: 12, n: 180, ev: .22, vol: 1.0, cap: 'Step into another hour.', capAt: 30, capN: 132 },
  { id: 'g16', at: 40, n: 108, ev: .16, vol: 1.0 },
  { id: 'g17', at: 30, n: 216, ev: .14, vol: 1.2 },
  { id: 'g18', at: 30, n: 144, ev: .22, vol: 1.2 },
  { id: 'p0', at: 0, n: 108, ev: .16, vol: 1.5, hit: ['lock1', 1.2], cap: 'Or just drive.', capAt: 14, capN: 92 },
  { id: 'w1', at: 12, n: 72, ev: .60, vol: .9, hit: ['lock2', 1.2] },
  { id: 'h1', at: 30, n: 108, ev: .30, vol: 1.1, hit: ['shift', 1.2] },
  { id: 'm1', at: 18, n: 72, ev: -.02, vol: 1.1, hit: ['thud', .9] },
  { id: 'm3', at: 18, n: 72, ev: .15, vol: 1.1, hit: ['pop', .9] },
  { id: 'm5', at: 18, n: 72, ev: -.10, vol: 1.6, hit: ['thud', .9] },
  { id: 'm2', at: 18, n: 72, ev: -.05, vol: 1.1, hit: ['pop', .9] },
  { id: 'd2', at: 30, n: 72, ev: .15, vol: 1.1, hit: ['shift', 1.1] },
  { id: 't1', at: 0, n: 288, ev: .36, vol: 1.1, with: 't1b', withVol: .8, hit: ['blowoff', 1] },
  { id: 'g19', at: 0, n: 504, ev: .26, vol: 1.0, hit: ['thud', .8], title: 'PROJECT LUCID|Fall asleep. Stay awake.|Play free in your browser   ·   games.athari.dev/lucid', titleAt: 96, fadeOut: 80 },
];
export const FX = ['carDoor', 'lock0', 'lock1', 'lock2', 'fire', 'shift', 'blowoff', 'pop', 'thud'];
