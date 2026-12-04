// All balance numbers live here. Rebalance by editing this file, not the engine.
const CONFIG = {
  daily: { coinsPerTask: 1, expPerTask: 10 },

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

  // team members (other than your partner) get this share of daily-task EXP
  expShare: 0.4,
  teamSize: 6,

  startLevel: 1,
  maxLevel: 100,
  expToNext: (level) => 10 + 3 * level,
};

if (typeof module !== "undefined") module.exports = { CONFIG };
