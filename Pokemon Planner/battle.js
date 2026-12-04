// Fight simulator. A fighter is { name, level }. Power = level x stage x tier, nudged by type matchups.
// Teams fight like trainer battles: first Pokemon of each side duels, the loser faints, the winner
// keeps part of its health (damage dealt scales with the square of the power ratio), repeat. Win chance = share of many simulated fights you win.
const _bn = typeof module !== "undefined";
const BC = (_bn ? require("./config").CONFIG : CONFIG).battle;
const BSP = _bn ? require("./species").SPECIES : SPECIES;
const BT = _bn ? require("./types") : { TYPES: TYPES, bestMultiplier: bestMultiplier };

// Basic forms hit weaker, final forms stronger, Megas strongest; single-stage Pokemon sit in the middle.
function stageFactor(name) {
  if (/\(Mega/.test(name)) return BC.stage.mega;
  const sp = BSP[name];
  let depth = 0, n = sp;
  while (n.from) { depth++; n = BSP[n.from]; }
  const hasNext = sp.evolutions.some(function (e) { return e.method !== "mega"; });
  if (hasNext) return depth === 0 ? BC.stage.early : BC.stage.middle;
  return depth === 0 ? BC.stage.single : BC.stage.final;
}

function fighter(f) {
  const sp = BSP[f.name];
  if (!sp) throw new Error("Unknown Pokemon " + f.name);
  return { name: f.name, level: f.level, types: BT.TYPES[f.name], power: f.level * stageFactor(f.name) * BC.tier[sp.tier] };
}

// How many "steps" a hits b harder than b hits a (2x = +1, 0.5x = -1), clipped to +-2.
function typeEdge(a, b) {
  const lg = function (m) { return Math.log2(m === 0 ? 0.25 : m); };
  const e = lg(BT.bestMultiplier(a.types, b.types)) - lg(BT.bestMultiplier(b.types, a.types));
  return Math.max(-2, Math.min(2, e));
}

function duel(a, ha, b, hb) {
  const step = typeEdge(a, b);
  const ea = a.power * Math.pow(BC.typeStep, step), eb = b.power;
  return { step: step, ea: ea, eb: eb, pa: 1 / (1 + Math.pow((eb * hb) / (ea * ha), BC.sharpness)) };
}

// Returns true if your team wins. Pass an array as log to get play-by-play lines.
function simulate(mine, theirs, log) {
  const A = mine.map(fighter), B = theirs.map(fighter);
  let i = 0, j = 0, ha = 1, hb = 1;
  while (i < A.length && j < B.length) {
    const d = duel(A[i], ha, B[j], hb);
    const a = A[i].name + " Lv" + A[i].level, b = B[j].name + " Lv" + B[j].level;
    const note = d.step > 0 ? " (type advantage)" : d.step < 0 ? " (type disadvantage)" : "";
    if (Math.random() < d.pa) {
      if (log) log.push(a + " defeated " + b + note);
      ha = Math.max(BC.hpFloor, ha - hb * Math.pow(Math.min(1, d.eb / d.ea), 2)); j++; hb = 1;
    } else {
      if (log) log.push(a + " lost to " + b + note);
      hb = Math.max(BC.hpFloor, hb - ha * Math.pow(Math.min(1, d.ea / d.eb), 2)); i++; ha = 1;
    }
  }
  return i < A.length;
}

function winChance(mine, theirs) {
  let w = 0;
  for (let k = 0; k < BC.sims; k++) if (simulate(mine, theirs)) w++;
  return w / BC.sims;
}

function fight(mine, theirs) {
  const log = [];
  return { won: simulate(mine, theirs, log), log: log };
}

// Your team (ids in state.team, in order) as fighters
function teamFromState(state) {
  return (state.team || []).map(function (id) {
    const p = state.pokemon.find(function (x) { return x.id === id; });
    return { name: p.species, level: p.level };
  });
}

// ---------- challenges: one try per trainer per day, rewards only on the first win ----------
function _toFighters(t) { return t.team.map(function (x) { return { name: x[0], level: x[1] }; }); }

function _firstWin(state, t) {
  state.beaten = state.beaten || {};
  if (state.beaten[t.id]) return null;
  state.beaten[t.id] = true;
  state[t.reward.currency] += t.reward.amount;
  return t.reward;
}

function battleTrainer(state, t, today) {
  const mine = teamFromState(state);
  if (!mine.length) throw new Error("Add Pokemon to your team first (Pokemon tab).");
  state.tried = state.tried || {};
  if (state.tried[t.id] === today) throw new Error("You already challenged " + t.name + " today. Come back tomorrow!");
  state.tried[t.id] = today;
  const r = fight(mine, _toFighters(t));
  return { won: r.won, log: r.log, reward: r.won ? _firstWin(state, t) : null };
}

// Needs every gym badge. Elite Four then Champion back to back; lose once and the run ends.
function eliteRun(state, region, today) {
  state.beaten = state.beaten || {}; state.tried = state.tried || {};
  const badges = region.gyms.filter(function (g) { return state.beaten[g.id]; }).length;
  if (badges < region.gyms.length) throw new Error("Win all " + region.gyms.length + " badges first.");
  const mine = teamFromState(state);
  if (!mine.length) throw new Error("Add Pokemon to your team first (Pokemon tab).");
  if (state.tried.elite4 === today) throw new Error("You already attempted the Elite Four today.");
  state.tried.elite4 = today;
  const out = [];
  const lineup = region.elite4.concat([region.champion]);
  for (let i = 0; i < lineup.length; i++) {
    const r = fight(mine, _toFighters(lineup[i]));
    out.push({ name: lineup[i].name, won: r.won, log: r.log, reward: r.won ? _firstWin(state, lineup[i]) : null });
    if (!r.won) break;
  }
  return out;
}

if (_bn) module.exports = { winChance, fight, simulate, teamFromState, stageFactor, battleTrainer, eliteRun };
