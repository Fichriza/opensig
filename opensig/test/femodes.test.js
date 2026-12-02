// Run: node --test test/
// Model (FE) modes in the Geometry window's Modes tab: reading MIDAS-style tables and comparing with measured modes.
const test = require('node:test');
const assert = require('node:assert/strict');
const FE = require('../js/femodes.js');
const GM = require('../js/geomath.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b} ± ${tol}, got ${a}`);
const deck = GM.bridgeDeck({ seconds: 2 });
const UZ = d => (d.dir === '+Z' ? [0, 0, 1] : d.dir === '-Z' ? [0, 0, -1] : null);

test('a MIDAS result table pasted with tabs: frequencies from cycle/sec, shapes per node and mode', () => {
  const r = FE.parse(FE.deckModelText(deck.geometry));
  assert.equal(r.modes.length, 5);
  assert.deepEqual(r.modes.map(m => m.f), [3.05, 4.95, 6.4, 11.55, 16.2]);
  assert.equal(r.modes[0].u.size, 14, 'the 14 deck nodes');
  near(r.modes[0].u.get(4)[2], 1, 1e-6, 'midspan node 4 (x = 15 m) moves 1 in mode 1');
  near(r.modes[1].u.get(14)[2], 1, 1e-6, 'torsion: the north edge up');
  near(r.modes[1].u.get(4)[2], -1, 1e-6, '… and the south edge down');
  near(r.modes[2].u.get(4)[1], 1, 1e-6, 'the lateral mode moves in Y');
  assert.deepEqual(r.notes, []);
});

test('a MIDAS output file: a header over two lines, spaces, and shapes in blocks under "MODE n"', () => {
  const text = [
    '            E I G E N V A L U E   A N A L Y S I S',
    '   MODE    FREQUENCY       FREQUENCY       PERIOD       TOLERANCE',
    '    NO.     (RAD/SEC)     (CYCLE/SEC)       (SEC)',
    '     1      19.163715       3.049954       0.327874    0.0000E+00',
    '     2      31.101767       4.950000       0.202020    1.2000E-15',
    '',
    '  MODE   1',
    '   NODE        DX            DY            DZ          RX   RY   RZ',
    '     3    0.0000E+00    0.0000E+00    8.6603E-01    0    0    0',
    '     4    0.0000E+00    0.0000E+00    1.0000E+00    0    0    0',
    '  MODE   2',
    '   NODE        DX            DY            DZ          RX   RY   RZ',
    '     4    0.0000E+00    1.0000E-02   -1.0000E+00    0    0    0'].join('\n');
  const r = FE.parse(text);
  assert.deepEqual(r.modes.map(m => m.n), [1, 2]);
  near(r.modes[0].f, 3.049954, 1e-9, 'cycle/sec, not rad/sec');
  near(r.modes[0].u.get(3)[2], 0.86603, 1e-9);
  assert.deepEqual(r.modes[1].u.get(4), [0, 0.01, -1]);
});

test('semicolons and decimal commas (Excel with a comma locale); rad/sec or the period alone; coordinates are not shapes', () => {
  const r = FE.parse('Node;Mode;UX;UY;UZ\n1;1;0;0,5;-0,25\n2;1;0;0;1,5e-1\n\nMode;Frequency (rad/sec)\n1;6,2831853');
  near(r.modes[0].f, 1, 1e-6, 'from rad/sec');
  assert.deepEqual(r.modes[0].u.get(1), [0, 0.5, -0.25]);
  near(r.modes[0].u.get(2)[2], 0.15, 1e-12);
  near(FE.parse('Mode,Period (sec)\n1,0.25').modes[0].f, 4, 1e-12, 'from the period');
  const coords = FE.parse('Node\tX\tY\tZ\n1\t0\t0\t0\n2\t5\t0\t0');
  assert.equal(coords.modes.length, 0, 'a node coordinate table is not read as a mode shape');
  assert.match(FE.parse('Mode\tFrequency (cycle/sec)\n1\t2.5').notes[0], /only the frequencies/);
});

test('measured modes of the example deck against its model: pairs by MAC, frequency differences, an unseen lateral mode', () => {
  const model = FE.parse(FE.deckModelText(deck.geometry)).modes;
  const measured = deck.modes.map(m => ({ f: m.f, shape: { re: Float64Array.from(m.shape), im: new Float64Array(m.shape.length) } }));
  const c = FE.compare(measured, model, deck.sensors, UZ);
  assert.deepEqual(c.rows.map(r => r.j), [0, 1, 3, 4], 'bending 1, torsion 1, bending 2, torsion 2');
  c.rows.forEach(r => near(r.mac, 1, 1e-9, 'the same shape'));
  near(c.rows[0].diff, (3.2 - 3.05) / 3.05 * 100, 1e-9, 'measured above the model');
  assert.deepEqual(c.unpaired, [2], 'the lateral mode: the vertical sensors do not see it');
  near(c.M[0][2], 0, 1e-12);
  assert.equal(c.dofsUsed, 10);
  assert.deepEqual(c.missing, []);
  // a pairing chosen by hand stays, the rest are paired around it
  const forced = FE.compare(measured, model, deck.sensors, UZ, { 0: 2, 3: -1 });
  assert.deepEqual(forced.rows.map(r => r.j), [2, 1, 3, -1]);
  assert.equal(forced.rows[0].chosen, true);
  near(forced.rows[0].mac, 0, 1e-12);
  assert.deepEqual(forced.unpaired, [0, 4]);
});

test('MAC with a complex measured shape, and DOFs at nodes the model lacks', () => {
  const dofs = [{ node: 1, dir: '+Z' }, { node: 2, dir: '+Z' }, { node: 9, dir: '+Z' }];
  const model = [{ n: 1, f: 2, u: new Map([[1, [0, 0, 1]], [2, [0, 0, 2]]]) }];
  const rot = Math.PI / 5, measured = [{ f: 2.1, shape: { re: Float64Array.from([1, 2, 7], x => x * Math.cos(rot)), im: Float64Array.from([1, 2, 7], x => x * Math.sin(rot)) } }];
  const c = FE.compare(measured, model, dofs, UZ);
  near(c.rows[0].mac, 1, 1e-12, 'a phase rotation does not matter; node 9 is left out');
  assert.equal(c.dofsUsed, 2);
  assert.deepEqual(c.missing, [9]);
  const lo = FE.compare([{ f: 2, shape: { re: Float64Array.from([1, -1, 0]) } }], model, dofs, UZ);
  assert.equal(lo.rows[0].j, -1, 'below the lowest MAC for a pair: not paired');
  near(lo.M[0][0], 0.1, 1e-12);
});
