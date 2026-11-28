// Play whole shifts with a simulated player, using the game's own rules (dayRules, makeOrder,
// drain, serveBoost), to check difficulty: how often each kind of player gets through a day.
// Usage: node tools/sim.mjs [runs=400]
// The player: works one thing at a time, serves whoever has the least patience left, and
// either waits by the pot (serial) or makes cocoa while the noodles cook (overlap).
import { dayRules, COOK_PERFECT, SEATS } from '../data.js';
import { makeRng, makeOrder, SCHEDULE_START, serveBoost, leavePenalty, drainPerSecond, starsFor } from '../logic.js';

const RUNS = Number(process.argv[2]) || 400;
const DT = 0.1;
// The scoring before 2026-11-28, for comparison (the drain is the current one from dayRules).
const OLD = {
  boost: (s, left) => s * 14 + (s >= 0.65 ? 6 * left : 0) - (s < 0.65 ? 4 : 0),
  leave: () => 12,
};
const NEW = { boost: serveBoost, leave: leavePenalty };

// Who's playing: how often they get an order perfect / good (else bad), and how fast they are.
const PLAYERS = {
  careful: { perfect: 0.9, good: 0.09, speed: 1 },
  average: { perfect: 0.7, good: 0.24, speed: 1.3 },
  new: { perfect: 0.5, good: 0.35, speed: 1.6 },
};
const tops = (o) => Object.values(o.toppings).reduce((n, v) => n + (v === true ? 1 : v), 0); // taps
const cocoaTime = (o, p) => (3.2 + 0.5 * tops(o)) * p.speed; // mug, pour, toppings, serve
const pastaPrep = (o, p) => (2.2 + 0.5 * tops(o)) * p.speed; // drain, sauce, toppings, serve
const startNoodles = (p) => 1 * p.speed;
const COOK = 7.5;

function play(day, rules, player, overlap, seed) {
  const rng = makeRng(seed), R = dayRules(day);
  const seats = Array(SEATS).fill(null);
  let t = 0, meter = SCHEDULE_START, spawnT = R.firstAfter, busy = 0, task = null, pot = null;
  const out = { served: 0, perfect: 0, left: 0 };
  const grade = () => { const r = rng(); return r < player.perfect ? 1 : r < player.perfect + player.good ? 0.85 : 0.5; };
  const serve = (c) => {
    const left = Math.max(0, 1 - c.wait / c.patience);
    const s = grade();
    meter = Math.min(100, meter + rules.boost(s, left, day));
    out.served++; if (s === 1) out.perfect++;
    seats[seats.indexOf(c)] = null;
  };
  while (t < R.shift) {
    t += DT;
    // Customers arrive.
    spawnT -= DT;
    if (spawnT <= 0 && t < R.shift - 8) {
      const free = seats.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
      if (free.length) {
        const kind = rng() < R.pastaShare ? 'pasta' : 'cocoa';
        seats[rng.pick(free)] = { kind, order: makeOrder(kind, day, rng), wait: 0, patience: R.patience };
      }
      spawnT = R.spawnEvery * (0.8 + rng() * 0.4);
    }
    // The player.
    if (pot) pot.t += DT;
    if (busy > 0) busy -= DT;
    if (busy <= 0 && task) { task(); task = null; }
    if (busy <= 0) {
      const waiting = seats.filter((c) => c && !c.taken).sort((a, b) => (b.wait / b.patience) - (a.wait / a.patience));
      if (pot && pot.t >= COOK_PERFECT[0]) { // drain and finish the pasta
        const c = pot.c; pot = null;
        busy = pastaPrep(c.order, player); task = () => serve(c);
      } else if (pot && !overlap) {
        // stand by the pot
      } else {
        const next = waiting.find((c) => c.kind === 'cocoa' ? !pot || pot.t + cocoaTime(c.order, player) <= COOK_PERFECT[1] - 0.3 : !pot);
        if (next) {
          next.taken = true;
          if (next.kind === 'cocoa') { busy = cocoaTime(next.order, player); task = () => serve(next); }
          else { busy = startNoodles(player); task = () => { pot = { c: next, t: 0 }; }; }
        }
      }
    }
    // Patience and the schedule.
    let n = 0;
    for (const c of seats) {
      if (!c) continue;
      n++; c.wait += DT;
      if (c.wait >= c.patience) {
        meter -= rules.leave(day); out.left++;
        seats[seats.indexOf(c)] = null;
        if (pot?.c === c) pot = null;
        if (task && busy > 0) { /* (finishing an order for someone who left: wasted) */ }
      }
    }
    meter -= drainPerSecond(day, n) * DT;
    if (meter <= 0) return { ...out, won: false, meter: 0 };
  }
  return { ...out, won: true, meter };
}

const DAYS = [1, 3, 6, 9, 12, 15, 18, 21, 24];
for (const [pname, player] of Object.entries(PLAYERS)) {
  for (const overlap of [false, true]) {
    console.log(`\n${pname} player, ${overlap ? 'cooks noodles while making cocoa' : 'waits by the pot'}`);
    console.log('day   old: win% 3★%  end   |  new: win% 3★%  end');
    for (const day of DAYS) {
      const row = [OLD, NEW].map((rules) => {
        let won = 0, three = 0, end = 0;
        for (let i = 0; i < RUNS; i++) {
          const r = play(day, rules, player, overlap, 1000 + i * 7919 + day);
          won += r.won; three += starsFor(r.meter) === 3; end += r.meter;
        }
        return `${String(Math.round((100 * won) / RUNS)).padStart(4)} ${String(Math.round((100 * three) / RUNS)).padStart(4)} ${String(Math.round(end / RUNS)).padStart(5)}`;
      });
      console.log(`${String(day).padStart(3)}  ${row[0]}   |  ${row[1]}`);
    }
  }
}
