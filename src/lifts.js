// How the lifts work. The platforms that share a lift form a group, and one trip serves the whole group:
// all its doors close, everybody inside changes platform behind them, and all the doors open again.
// This file knows nothing about how a lift looks. It only needs to be told which platforms are connected.
const groups = [], of = new Map();
export function connect(plats) { plats.forEach((p, st) => { if (!p.lift || of.has(st)) return; const g = { sts: [st, ...p.lift], open: 1, phase: 'open', t: 0, claim: null, aboard: new Map() }; groups.push(g); for (const q of g.sts) of.set(q, g); }); }
export const groupOf = (st) => of.get(st), openness = (st) => of.get(st)?.open ?? 1;
let you = null;
// may this person step in now? Only one of them rides at a time, and they let you go first.
export function claim(o) { const g = of.get(o.st); if (g.claim === o) return true; if (g.claim || g.phase !== 'open' || g.open < 1 || (you && g.sts.includes(you.st) && you.near)) return false; g.claim = o; return true; }
export function aboard(o, to) { const g = of.get(o.st); if (o.lifted) { if (g.open < 0.95) return false; o.lifted = false; return true; } if (!g.aboard.has(o)) g.aboard.set(o, to); return false; }
export function leave(o) { const g = of.get(o.st); if (g?.claim === o) g.claim = null; }
// me: { st, inside, near, to, move(st) }. to is the platform you picked, once you have picked one.
export function runLifts(dt, me, chime) {
  you = me; for (const g of groups) {
    const mine = me && g.sts.includes(me.st), ready = g.aboard.size > 0 || (mine && me.inside && me.to !== null); if (g.claim && !g.claim.path.length) g.claim = null;
    const heard = mine && me.near;
    if (g.phase === 'open') { const busy = (g.claim && !g.aboard.has(g.claim)) || (mine && me.inside && me.to === null) || (mine && me.door); g.t = ready && !busy ? g.t + dt : 0; if (g.t > 0.4) { g.phase = 'closing'; g.t = 0; } }
    else if (g.phase === 'closing') { g.open = Math.max(0, g.open - dt / 0.8); if (!g.open) { g.phase = 'moving'; g.t = 0; } }
    else if (g.phase === 'moving') { g.t += dt; if (g.t > 1.5) { for (const [o, to] of g.aboard) { o.change(to); o.lifted = true; } g.aboard.clear(); if (mine && me.inside && me.to !== null) me.move(me.to); g.phase = 'opening'; if (heard) chime(); } }
    else { g.open = Math.min(1, g.open + dt / 0.8); if (g.open === 1) { g.phase = 'open'; g.t = 0; } }
  }
}
