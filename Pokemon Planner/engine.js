// Pure game logic, no UI. Works in the browser (after config.js) and in Node.
const _node = typeof module !== "undefined";
const CFG = _node ? require("./config").CONFIG : CONFIG;
const SP = _node ? require("./species").SPECIES : SPECIES;

const CURRENCY_OF = { standard: "coins", pseudo: "pseudo", mythical: "pseudo", legendary: "legendary" };

// dates are "YYYY-MM-DD" strings
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

function newState() {
  return { coins: 0, pseudo: 0, legendary: 0, pokemon: [], team: [], tasks: [], nextId: 1 };
}

// ---------- EXP, levels, level-based evolution ----------
function addExp(state, pokeId, amount) {
  const p = state.pokemon.find((x) => x.id === pokeId);
  if (!p) throw new Error("No such Pokemon");
  p.exp += amount;
  while (p.level < CFG.maxLevel && p.exp >= CFG.expToNext(p.level)) {
    p.exp -= CFG.expToNext(p.level);
    p.level++;
    const ev = SP[p.species].evolutions.find((e) => e.method === "level" && p.level >= e.level);
    if (ev) p.species = ev.to;
  }
  return p;
}

// ---------- daily tasks: coins + EXP to the Pokemon you choose ----------
function completeDaily(state, pokeId) {
  state.coins += CFG.daily.coinsPerTask;
  const others = (state.team || []).filter((id) => id !== pokeId);
  const top = Math.max.apply(null, state.pokemon.filter((q) => q.id === pokeId || others.indexOf(q.id) >= 0).map((q) => q.level));
  const s = CFG.expShare;
  others.forEach((id) => {
    const q = state.pokemon.find((x) => x.id === id);
    const ratio = Math.min(s.max, s.base + s.perLevelBehind * (top - q.level));
    addExp(state, id, Math.round(CFG.daily.expPerTask * ratio));
  });
  return addExp(state, pokeId, CFG.daily.expPerTask);
}

// Bonus once per day when every daily task is done (and there were at least minTasks of them).
function dailyClear(state, list, today, pokeId) {
  const c = CFG.dailyClear;
  if (state.clearedOn === today || list.length < c.minTasks || list.some((t) => !t.done)) return false;
  state.clearedOn = today;
  state.coins += c.coins;
  addExp(state, pokeId, c.exp);
  return true;
}

// ---------- team of up to 6 ----------
function setTeamMember(state, pokeId, on) {
  state.team = state.team || [];
  const i = state.team.indexOf(pokeId);
  if (on && i < 0) {
    if (state.team.length >= CFG.teamSize) throw new Error(`Your team is full (${CFG.teamSize})`);
    state.team.push(pokeId);
  }
  if (!on && i >= 0) state.team.splice(i, 1);
}

// ---------- habit builder / inner fights ----------
function addTask(state, kind, name, days, startDate) {
  const c = CFG[kind];
  if (!c) throw new Error("kind must be 'habit' or 'fight'");
  if (days < c.minDays) throw new Error(`Minimum ${c.minDays} days for a ${kind}`);
  const active = state.tasks.filter((t) => t.kind === kind && t.status === "active").length;
  if (active >= c.maxActive) throw new Error(`Max ${c.maxActive} active ${kind} tasks`);
  const t = { id: state.nextId++, kind, name, days, startDate, done: [], status: "active", earned: 0, bonus: 0 };
  state.tasks.push(t);
  return t;
}

function completeTaskDay(state, taskId, today) {
  const t = state.tasks.find((x) => x.id === taskId);
  if (!t) throw new Error("No such task");
  const i = dayDiff(t.startDate, today);
  if (t.status !== "active" || i < 0 || i >= t.days) throw new Error("Not an active day for this task");
  if (t.done.includes(i)) throw new Error("Already completed today");
  const c = CFG[t.kind];
  state[c.currency] += c.perDay;
  t.earned += c.perDay;
  t.done.push(i);
  return finalize(state, t, today);
}

// Awards the completion bonus once every day of the task is resolved.
function finalize(state, t, today) {
  if (t.status !== "active") return t;
  const over = t.done.includes(t.days - 1) || dayDiff(t.startDate, today) >= t.days;
  if (!over) return t;
  const c = CFG[t.kind];
  const misses = t.days - t.done.length;
  const ratio = misses === 0 ? 1 : misses === 1 ? CFG.bonusAfterOneMiss : 0;
  t.bonus = Math.round(c.bonusPerDay * t.days * ratio);
  state[c.currency] += t.bonus;
  t.status = misses === 0 ? "perfect" : "finished";
  return t;
}

// Call on every app open so tasks whose last day was missed still settle.
function settle(state, today) {
  state.tasks.forEach((t) => finalize(state, t, today));
}

// ---------- shop ----------
function spend(state, cur, cost) {
  if (state[cur] < cost) throw new Error(`Need ${cost} ${cur}, have ${state[cur]}`);
  state[cur] -= cost;
}

// Only first stages can be unlocked; the tier (and so the currency + price) comes from the species.
function unlock(state, species) {
  const sp = SP[species];
  if (!sp) throw new Error("Unknown Pokemon");
  if (sp.from) throw new Error(`${species} can't be unlocked directly, evolve ${sp.from}`);
  spend(state, CURRENCY_OF[sp.tier], CFG.costs[sp.tier]);
  const p = { id: state.nextId++, species, tier: sp.tier, level: CFG.startLevel, exp: 0 };
  state.pokemon.push(p);
  return p;
}

// Stone, trade and Mega evolutions: buy + apply in one step, always optional.
function evolveWithItem(state, pokeId, target) {
  const p = state.pokemon.find((x) => x.id === pokeId);
  if (!p) throw new Error("No such Pokemon");
  const ev = SP[p.species].evolutions.find((e) => e.to === target && e.method !== "level");
  if (!ev) throw new Error(`${p.species} can't become ${target} with an item`);
  spend(state, "coins", CFG.itemCosts[ev.method]);
  p.species = target;
  return p;
}

if (typeof module !== "undefined")
  module.exports = { newState, addExp, completeDaily, dailyClear, setTeamMember, addTask, completeTaskDay, settle, unlock, evolveWithItem, dayDiff };
