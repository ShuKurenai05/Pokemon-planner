// UI only. All game rules live in engine.js / config.js.
const KEY = "pokequest_v1";
const STARTERS = ["Bulbasaur", "Charmander", "Squirtle", "Pikachu"];
const KIND = { daily: "Daily", habit: "Habit", fight: "Inner fight" };
const TIERS = [["standard", "Standard", "coins"], ["pseudo", "Pseudo-Legendary", "pseudo"], ["mythical", "Mythical", "pseudo"], ["legendary", "Legendary", "legendary"]];
const ITEM = { stone: "Stone", trade: "Link Cable", mega: "Mega Stone" };
let guest = false;
try { guest = localStorage.getItem("pq_guest") === "1"; } catch (e) {}
// each account (and guest mode) keeps its own local save, so people sharing a browser never mix saves
function skey() { return KEY + ":" + (cloud.user ? cloud.user.uid : guest ? "guest" : "none"); }
let S = load(), tab = "tasks", kind = "daily", draft = "", days = "", detail = null, tt;
let br = null, pv = {}, hist = false, evoQ = [], evoCur = null;
let menu = false, loginErr = "", em = "", pw = "", syncT, dirty = false, last = ser(S);

function load() {
  try { const s = JSON.parse(localStorage.getItem(skey())); if (s) return s; } catch (e) {}
  const n = newState(); n.daily = {}; n.partner = null; return n;
}
// updatedAt is ignored when checking for changes, so just opening the app never counts as an edit
function ser(s) { return JSON.stringify(s, (k, v) => (k === "updatedAt" ? undefined : v)); }
function save() {
  const j = ser(S);
  if (j === last) return;
  last = j; S.updatedAt = Date.now();
  try { localStorage.setItem(skey(), JSON.stringify(S)); } catch (e) {}
  if (cloud.user) { dirty = true; clearTimeout(syncT); syncT = setTimeout(sync, 800); }
}
async function sync() {
  if (!cloud.user || !dirty) return;
  try { await cloud.push(S); dirty = false; } catch (e) { toast("Offline, will sync later"); }
}
window.addEventListener("online", sync);
// Newest save wins: pull cloud copy if it's newer, otherwise push ours up.
async function pullCloud() {
  if (!cloud.user) return;
  try {
    const r = await cloud.pull();
    if (r && (r.updatedAt || 0) > (S.updatedAt || 0)) {
      S = r; last = ser(S);
      try { localStorage.setItem(skey(), JSON.stringify(S)); } catch (e) {}
      toast("Synced from cloud");
    } else { dirty = true; await sync(); }
  } catch (e) { toast(e.message); }
  render();
}
function today() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(m) {
  const t = $("#toast"); t.textContent = m; t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2800);
}
function act(fn) { try { fn(); } catch (e) { toast(e.message); } render(); }
function partner() { return S.pokemon.find((p) => p.id === S.partner) || S.pokemon[0] || null; }

const spr = (n, sc) => { const i = spriteInfo(n, sc); return '<span class="sw"><span style="' + i.style + '"></span>' + (i.form ? '<em class="form">' + esc(i.form) + "</em>" : "") + "</span>"; };
const bar = (pct) => '<div class="bar"><i style="width:' + Math.min(100, pct) + '%"></i></div>';
const expBar = (p) => bar((100 * p.exp) / CFG.expToNext(p.level));
const chip = (c, n, l) => '<span class="chip ' + c + '"><b></b>' + n + " <small>" + l + "</small></span>";

// ---------- actions ----------
function pickStarter(n) {
  const p = { id: S.nextId++, species: n, tier: "standard", level: CFG.startLevel, exp: 0 };
  S.pokemon.push(p); S.partner = p.id;
}
function addItem() {
  const n = draft.trim(); if (!n) throw new Error("Name your task first!");
  if (kind === "daily") { (S.daily[today()] = S.daily[today()] || []).push({ id: S.nextId++, name: n, done: false }); }
  else addTask(S, kind, n, parseInt(days, 10) || 0, today());
  draft = ""; days = "";
}
function doDaily(id) {
  const t = (S.daily[today()] || []).find((x) => x.id === id), p = partner();
  if (!t || t.done || !p) return;
  const was = {}; S.pokemon.forEach((q) => (was[q.id] = q.species));
  const lv = p.level;
  completeDaily(S, p.id); t.done = true; logDay("daily");
  const bonus = dailyClear(S, S.daily[today()], today(), p.id);
  const evd = S.pokemon.filter((q) => was[q.id] !== q.species);
  evd.forEach((q) => celebrate(was[q.id], q.species));
  if (bonus) toast("All dailies cleared! Bonus +" + CFG.dailyClear.coins + " coins, +" + CFG.dailyClear.exp + " EXP");
  else if (!evd.length) toast(p.level > lv ? p.species + " grew to Lv " + p.level + "!" : "+" + CFG.daily.coinsPerTask + " coins, +" + CFG.daily.expPerTask + " EXP");
}
function doDay(id) {
  const t = S.tasks.find((x) => x.id === id);
  completeTaskDay(S, id, today()); logDay(t.kind);
  toast(t.bonus ? "Task cleared! Bonus +" + t.bonus : "+" + CFG[t.kind].perDay + " " + CFG[t.kind].currency);
}
function buy(tier, i) {
  const n = unlockable(tier)[i];
  if (!confirm("Unlock " + n + " for " + CFG.costs[tier] + "?")) return;
  toast(unlock(S, n).species + " joined your team!");
}
function evo(pid, k) {
  const p = S.pokemon.find((x) => x.id === pid), was = p.species;
  evolveWithItem(S, pid, SP[was].evolutions[k].to);
  celebrate(was, p.species);
}

// ---------- views ----------
function viewStarter() {
  return '<section class="panel"><h2>Choose your partner!</h2><p>Your daily tasks give EXP to this Pokémon.</p><div class="grid">' +
    STARTERS.map((n) => '<button class="card" onclick="act(()=>pickStarter(\'' + n + '\'))">' + spr(n, 1.5) + "<b>" + n + "</b></button>").join("") + "</div></section>";
}

function taskCard(t) {
  const c = CFG[t.kind], i = dayDiff(t.startDate, today()), over = Math.min(t.days, Math.max(i, 0));
  let miss = 0; for (let d = 0; d < over; d++) if (t.done.indexOf(d) < 0) miss++;
  const full = c.bonusPerDay * t.days, ok = t.done.indexOf(i) >= 0;
  const bonus = miss === 0 ? "Perfect so far: bonus +" + full : miss === 1 ? "1 miss: bonus cut to +" + Math.round(full * CFG.bonusAfterOneMiss) : "Bonus lost";
  return '<div class="panel"><b>' + esc(t.name) + "</b> <small>Day " + Math.min(i + 1, t.days) + "/" + t.days + " · " + miss + " missed</small>" +
    bar((100 * t.done.length) / t.days) + '<small class="' + (miss ? "warn" : "good") + '">' + bonus + "</small>" +
    '<button class="btn" ' + (ok ? "disabled" : "") + ' onclick="act(()=>doDay(' + t.id + '))">' + (ok ? "Done today ✓" : "Complete today") + "</button></div>";
}

function viewTasks() {
  const p = partner(), list = S.daily[today()] || [], c = CFG[kind];
  let h = '<section class="panel row">' + spr(p.species, 1.5) + '<div class="grow"><b>' + esc(p.species) + "</b> <small>Lv " + p.level + "</small>" + expBar(p) +
    '<select onchange="S.partner=+this.value;render()">' + S.pokemon.map((q) => '<option value="' + q.id + '"' + (q.id === p.id ? " selected" : "") + ">" + esc(q.species) + " Lv " + q.level + "</option>").join("") + "</select></div></section>";
  h += '<section class="panel"><div class="seg">' + Object.keys(KIND).map((k) => '<button class="' + (k === kind ? "on" : "") + '" onclick="kind=\'' + k + '\';render()">' + KIND[k] + "</button>").join("") + "</div>" +
    '<input placeholder="New ' + KIND[kind].toLowerCase() + ' task..." value="' + esc(draft) + '" oninput="draft=this.value">' +
    (kind === "daily" ? "<small>+" + CFG.daily.coinsPerTask + " coin and +" + CFG.daily.expPerTask + " EXP each (team members +" + Math.round(CFG.daily.expPerTask * CFG.expShare.base) + " or more)</small>"
      : '<input type="number" min="' + c.minDays + '" placeholder="Days (min ' + c.minDays + ')" value="' + esc(days) + '" oninput="days=this.value"><small>+' + c.perDay + " " + c.currency + "/day, +" + c.bonusPerDay + "/day bonus for a perfect run</small>") +
    '<button class="btn" onclick="act(addItem)">Add task</button></section>';
  h += "<h3>Daily <small>" + dailyNote(list) + "</small></h3>" + (list.length ? list.map((t) => '<div class="panel task' + (t.done ? " done" : "") + '"><button class="ck" onclick="act(()=>doDaily(' + t.id + '))">' + (t.done ? "✓" : "") + "</button><span>" + esc(t.name) + "</span></div>").join("") : '<p class="empty">No daily tasks yet. Add some above!</p>');
  [["habit", "Habit builder"], ["fight", "Inner fights"]].forEach((k) => {
    const ts = S.tasks.filter((t) => t.kind === k[0] && t.status === "active");
    h += "<h3>" + k[1] + "</h3>" + (ts.map(taskCard).join("") || '<p class="empty">None active.</p>');
  });
  return h;
}

function viewParty() {
  return '<div class="grid">' + S.pokemon.map((p) => '<button class="card" onclick="detail=' + p.id + ';render()">' + (p.id === S.partner ? '<i class="star">★</i>' : "") + spr(p.species, 1.5) +
    "<b>" + esc(p.species) + "</b><small>Lv " + p.level + "</small>" + expBar(p) + '<span class="tier ' + p.tier + '">' + p.tier + "</span>" + ((S.team || []).indexOf(p.id) >= 0 ? '<span class="tier" style="background:#4cb050">team</span>' : "") + "</button>").join("") + "</div>";
}

function viewShop() {
  return TIERS.map((t) => {
    const c = CFG.costs[t[0]];
    return "<h3>" + t[1] + " <small>" + c + " " + t[2] + "</small></h3><div class=\"grid\">" +
      unlockable(t[0]).map((n, i) => '<button class="card' + (S[t[2]] >= c ? "" : " lock") + '" onclick="act(()=>buy(\'' + t[0] + "'," + i + '))">' + spr(n, 1) + "<b>" + esc(n) + "</b></button>").join("") + "</div>";
  }).join("");
}

function modal() {
  const p = S.pokemon.find((x) => x.id === detail); if (!p) return "";
  const onTeam = (S.team || []).indexOf(p.id) >= 0;
  const evs = SP[p.species].evolutions.map((e, k) => e.method === "level"
    ? "<p>Evolves into <b>" + esc(e.to) + "</b> at Lv " + e.level + " (automatic)</p>"
    : '<button class="btn" onclick="act(()=>evo(' + p.id + "," + k + '))">' + ITEM[e.method] + " → " + esc(e.to) + " · " + CFG.itemCosts[e.method] + " coins</button>").join("");
  return '<div class="ov" onclick="if(event.target===this){detail=null;render()}"><div class="panel sheet">' + spr(p.species, 3) + "<h2>" + esc(p.species) + " <small>Lv " + p.level + "</small></h2>" + expBar(p) +
    '<span class="tier ' + p.tier + '">' + p.tier + "</span>" + (evs || "<p>Fully evolved.</p>") +
    '<button class="btn" onclick="act(()=>setTeamMember(S,' + p.id + ',' + !onTeam + '))">' + (onTeam ? "Remove from team" : "Add to team") + " (" + (S.team || []).length + "/" + CFG.teamSize + ")</button>" +
    '<button class="btn" onclick="S.partner=' + p.id + ';detail=null;render()">Make partner</button><button class="btn ghost" onclick="detail=null;render()">Close</button></div></div>';
}

function render() {
  if (!cloud.user && !guest) { $("#app").innerHTML = viewLogin(); return; }
  settle(S, today());
  const has = S.pokemon.length;
  const body = !has ? viewStarter() : tab === "tasks" ? viewTasks() : tab === "pokemon" ? viewParty() : tab === "battle" ? viewBattle() : viewShop();
  $("#app").innerHTML =
    '<header><div class="ball"></div><h1>POKÉ QUEST</h1><div class="chips">' + chip("c1", S.coins, "COIN") + chip("c2", S.pseudo, "PSEUDO") + chip("c3", S.legendary, "LEGEND") + '</div><button class="gear" onclick="menu=true;render()">⚙</button></header><main>' + body + "</main>" +
    (has ? "<nav>" + [["tasks", "Tasks"], ["pokemon", "Pokémon"], ["battle", "Battle"], ["shop", "Shop"]].map((t) => '<button class="' + (tab === t[0] ? "on" : "") + '" onclick="tab=\'' + t[0] + '\';render()">' + t[1] + "</button>").join("") + "</nav>" : "") + modal() + menuModal() + battleModal() + histModal() + evoModal();
  save();
}

// ---------- history ----------
const dayTotal = (d) => (d ? (d.daily || 0) + (d.habit || 0) + (d.fight || 0) : 0);
function shiftDay(s, n) {
  const d = new Date(s + "T00:00:00"), p = (x) => String(x).padStart(2, "0");
  d.setDate(d.getDate() + n);
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
function logDay(kind) {
  const h = (S.history = S.history || {}), d = (h[today()] = h[today()] || {});
  d[kind] = (d[kind] || 0) + 1;
}
function histStats() {
  const h = S.history || {}, keys = Object.keys(h).filter((k) => dayTotal(h[k]) > 0).sort();
  const tot = { daily: 0, habit: 0, fight: 0 };
  let best = 0, run = 0, prev = null;
  keys.forEach((k) => {
    ["daily", "habit", "fight"].forEach((x) => (tot[x] += h[k][x] || 0));
    run = prev && dayDiff(prev, k) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k;
  });
  let cur = 0, k = today();
  if (!dayTotal(h[k])) k = shiftDay(k, -1);
  while (dayTotal(h[k])) { cur++; k = shiftDay(k, -1); }
  return { cur: cur, best: best, days: keys.length, tot: tot };
}
function dailyNote(list) {
  const c = CFG.dailyClear, done = list.filter((t) => t.done).length;
  if (S.clearedOn === today()) return "all cleared ✓";
  return done + "/" + list.length + (list.length < c.minTasks ? " · add " + (c.minTasks - list.length) + " more for the clear bonus" : " · clear all for +" + c.coins + " coins");
}
function histModal() {
  if (!hist) return "";
  const s = histStats(), h = S.history || {}, cells = [];
  for (let i = 83; i >= 0; i--) {
    const k = shiftDay(today(), -i), n = dayTotal(h[k]);
    cells.push('<i class="hc h' + (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3) + '" title="' + k + ": " + n + '"></i>');
  }
  return '<div class="ov" onclick="if(event.target===this){hist=false;render()}"><div class="panel sheet"><h2>History</h2>' +
    "<p><b>" + s.cur + "</b> day streak · best <b>" + s.best + "</b> · <b>" + s.days + '</b> active days</p><div class="heat">' + cells.join("") + "</div><small>Last 12 weeks</small>" +
    "<p>Dailies <b>" + s.tot.daily + "</b> · Habit days <b>" + s.tot.habit + "</b> · Fight days <b>" + s.tot.fight + "</b><br>Badges <b>" +
    KANTO.gyms.filter((g) => (S.beaten || {})[g.id]).length + "/8</b> · Pokémon <b>" + S.pokemon.length + '</b></p><button class="btn ghost" onclick="hist=false;render()">Close</button></div></div>';
}

// ---------- evolution screen ----------
function celebrate(a, b) { evoQ.push({ from: a, to: b, stage: 0 }); if (!evoCur) nextEvo(); }
function nextEvo() {
  const e = (evoCur = evoQ.shift() || null);
  if (e) setTimeout(() => { if (evoCur === e && e.stage === 0) { e.stage = 1; render(); } }, 2400);
}
function evoSkip() { if (evoCur.stage === 0) evoCur.stage = 1; else nextEvo(); render(); }
function evoModal() {
  if (!evoCur) return "";
  const e = evoCur, s = e.stage === 0;
  return '<div class="evo" onclick="evoSkip()"><div class="' + (s ? "fl" : "pp") + '">' + spr(s ? e.from : e.to, 3) + "</div><p>" +
    (s ? "What? " + esc(e.from) + " is evolving!" : "Congratulations!<br>" + esc(e.from) + " evolved into " + esc(e.to) + "!<br><small>tap to continue</small>") + "</p></div>";
}

// ---------- battle ----------
const LABEL = { coins: "coins", pseudo: "pseudo tokens", legendary: "legendary tokens" };
const toF = (t) => t.team.map((x) => ({ name: x[0], level: x[1] }));
function chance(t) {
  const mine = teamFromState(S), key = t.id + "|" + mine.map((f) => f.name + f.level).join(",");
  if (Object.keys(pv).length > 300) pv = {};
  if (!(key in pv)) pv[key] = winChance(mine, toF(t));
  return pv[key];
}
const pct = (c) => '<b class="' + (c >= 0.7 ? "good" : c >= 0.4 ? "mid" : "warn") + '">' + Math.round(c * 100) + "% win chance</b>";
const trow = (team) => '<div class="trow">' + team.map((x) => '<span class="tm">' + spr(x[0], 0.75) + "<small>Lv " + x[1] + "</small></span>").join("") + "</div>";
const prize = (r) => "First win: +" + r.amount + " " + LABEL[r.currency];

function viewBattle() {
  const has = (S.team || []).length, beaten = S.beaten || {}, tried = S.tried || {}, td = today();
  const badges = KANTO.gyms.filter((g) => beaten[g.id]).length;
  let h = '<section class="panel"><b>Your team</b> <small>(' + has + "/" + CFG.teamSize + ")</small>" +
    (has ? '<div class="trow">' + S.team.map((id) => { const p = S.pokemon.find((x) => x.id === id); return '<span class="tm">' + spr(p.species, 0.75) + "<small>Lv " + p.level + "</small></span>"; }).join("") + "</div>"
      : '<p class="empty" style="color:var(--ink)">No team yet. Open a Pokémon and tap Add to team.</p>') +
    "<div>" + KANTO.gyms.map((g) => '<span class="bdg' + (beaten[g.id] ? " on" : "") + '" title="' + esc(g.badge) + '"></span>').join("") + " <small>" + badges + "/8 badges</small></div></section>";
  h += "<h3>Kanto gyms</h3>";
  KANTO.gyms.forEach((t) => {
    const used = tried[t.id] === td;
    h += '<div class="panel"><b>' + esc(t.name) + "</b> <small>" + esc(t.city) + " · " + esc(t.badge) + (beaten[t.id] ? " ✓" : "") + "</small>" + trow(t.team) +
      (has ? pct(chance(t)) + "<br>" : "") + "<small>" + (beaten[t.id] ? "Rematch, no reward" : prize(t.reward)) + "</small>" +
      '<button class="btn" ' + (used || !has ? "disabled" : "") + ' onclick="act(()=>doGym(\'' + t.id + '\'))">' + (used ? "Tried today" : beaten[t.id] ? "Rematch" : "Challenge") + "</button></div>";
  });
  h += "<h3>Elite Four & Champion</h3>";
  if (badges < KANTO.gyms.length) return h + '<div class="panel"><b>Locked</b><p>Win all 8 badges first (' + badges + "/8).</p></div>";
  const line = KANTO.elite4.concat([KANTO.champion]);
  let all = 1; line.forEach((t) => { if (has) all *= chance(t); });
  h += '<div class="panel"><small>Beat all five back to back. Lose once and the run ends. One run per day.</small>' +
    line.map((t) => "<div><hr><b>" + esc(t.name) + (beaten[t.id] ? " ✓" : "") + "</b>" + trow(t.team) + (has ? pct(chance(t)) + "<br>" : "") + "<small>" + (beaten[t.id] ? "Already beaten" : prize(t.reward)) + "</small></div>").join("") +
    (has ? "<hr>" + pct(all).replace("win chance", "to clear all five") : "") +
    '<button class="btn" ' + (tried.elite4 === td || !has ? "disabled" : "") + ' onclick="act(doElite)">' + (tried.elite4 === td ? "Tried today" : "Start the run") + "</button></div>";
  return h;
}

function doGym(id) {
  const t = KANTO.gyms.find((g) => g.id === id), r = battleTrainer(S, t, today());
  br = { title: t.name, parts: [{ name: t.name, won: r.won, log: r.log, reward: r.reward }] };
}
function doElite() { br = { title: "Elite Four run", parts: eliteRun(S, KANTO, today()) }; }

function battleModal() {
  if (!br) return "";
  return '<div class="ov" onclick="if(event.target===this){br=null;render()}"><div class="panel sheet"><h2>' + esc(br.title) + "</h2>" +
    br.parts.map((p) => '<p class="' + (p.won ? "good" : "warn") + '"><b>' + esc(p.name) + (p.won ? " defeated!" : " wins this time") + '</b></p><small class="log">' + p.log.map(esc).join("<br>") + "</small>" +
      (p.reward ? '<p class="good">+' + p.reward.amount + " " + LABEL[p.reward.currency] + "</p>" : "")).join("") +
    '<button class="btn ghost" onclick="br=null;render()">Close</button></div></div>';
}

// ---------- account ----------
function viewLogin() {
  return '<header><div class="ball"></div><h1>POKÉ QUEST</h1></header><main><section class="panel"><h2>Trainer login</h2>' +
    '<input type="email" placeholder="Email" value="' + esc(em) + '" oninput="em=this.value">' +
    '<input type="password" placeholder="Password" oninput="pw=this.value" onkeydown="if(event.key===\'Enter\')doLogin()">' +
    (loginErr ? '<p class="warn">' + esc(loginErr) + "</p>" : "") + '<button class="btn" onclick="doLogin()">Log in</button>' +
    '<button class="btn ghost" onclick="enterGuest()">Try as guest</button><small>Guest progress stays on this device only and never touches anyone\'s account.</small></section></main>';
}
async function doLogin() {
  try {
    await cloud.login(em.trim(), pw); loginErr = ""; pw = "";
    guest = false; try { localStorage.removeItem("pq_guest"); } catch (e) {}
    S = load(); last = ser(S);
    await pullCloud();
  }
  catch (e) { loginErr = e.message; render(); }
}
function menuModal() {
  if (!menu) return "";
  return '<div class="ov" onclick="if(event.target===this){menu=false;render()}"><div class="panel sheet"><h2>Trainer</h2><p>' + esc(cloud.user ? cloud.user.email || "" : "Guest (saved on this device only)") +
    '</p><button class="btn" onclick="menu=false;hist=true;render()">History</button><button class="btn" onclick="exportSave()">Export backup</button><button class="btn ghost" onclick="logout()">' + (cloud.user ? "Log out" : "Exit guest mode") + '</button>' + (cloud.user ? "" : '<button class="btn ghost" onclick="resetGuest()">Reset guest data</button>') + '<button class="btn ghost" onclick="menu=false;render()">Close</button></div></div>';
}
function exportSave() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
  a.download = "pokequest-backup-" + today() + ".json"; a.click();
}
function enterGuest() {
  guest = true; try { localStorage.setItem("pq_guest", "1"); } catch (e) {}
  S = load(); last = ser(S); render();
}
async function logout() {
  if (cloud.user) { await sync(); cloud.logout(); }   // push any unsynced changes first
  guest = false; try { localStorage.removeItem("pq_guest"); } catch (e) {}
  menu = false; S = load(); last = ser(S); render();
}
function resetGuest() {
  if (!confirm("Erase all guest progress on this device?")) return;
  try { localStorage.removeItem(skey()); } catch (e) {}
  menu = false; S = load(); last = ser(S); render();
}

render();
pullCloud();
