// All balance numbers live here. Rebalance by editing this file, not the engine.
const CONFIG = {
  daily: { coinsPerTask: 2, expPerTask: 10 },
  // finish every daily task for the day (needs at least minTasks) for a one-time bonus
  dailyClear: { minTasks: 3, coins: 5, exp: 10 },

  // habit -> pseudo currency (pseudo-legendaries + mythicals)
  // fight -> legendary currency
  habit: { currency: "pseudo",    perDay: 6, bonusPerDay: 4, minDays: 7,  maxActive: 3 },
  fight: { currency: "legendary", perDay: 6, bonusPerDay: 4, minDays: 30, maxActive: 2 },

  // completion bonus: 0 missed days = 100%, 1 missed = this ratio, 2+ = 0
  bonusAfterOneMiss: 0.4,

  // perfect 30-day habit = 6*30 + 4*30 = 300; perfect 90-day fight = 900
  costs: { standard: 30, pseudo: 300, mythical: 450, legendary: 900 },

  // optional evolutions: paid in daily coins, applied immediately
  itemCosts: { stone: 20, trade: 30, mega: 60 },

  // Team members (other than your partner) get a share of daily-task EXP. The further a member is
  // below your highest-level team member, the bigger its share, so new unlocks catch up.
  // share = min(max, base + perLevelBehind * levelsBehind)
  expShare: { base: 0.4, perLevelBehind: 0.05, max: 1.5 },
  teamSize: 6,

  // Fight simulator. sharpness: how decisive a power gap is. typeStep: power multiplier per
  // type-advantage step (a super-effective edge = 1 step). sims: runs used for the win-chance preview.
  battle: {
    sharpness: 6, typeStep: 1.25, hpFloor: 0.1, sims: 2000,
    tier: { standard: 1, pseudo: 1.1, mythical: 1.15, legendary: 1.15 },
    stage: { early: 0.85, middle: 0.95, single: 1, final: 1.1, mega: 1.25 },
  },

  startLevel: 1,
  maxLevel: 100,
  expToNext: (level) => 10 + 3 * level,
};

if (typeof module !== "undefined") module.exports = { CONFIG };
