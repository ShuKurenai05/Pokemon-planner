// Gen 1 roster (with regional forms + Megas).
// Evolution methods: "level" (automatic) | "stone" | "trade" | "mega" (optional, bought with coins).
// A Pokemon nobody evolves into is a first stage, so it's the only kind you can unlock.
const EVOLUTIONS = [
  ["Bulbasaur", "Ivysaur", "level", 16], ["Ivysaur", "Venusaur", "level", 32], ["Venusaur", "Venusaur (Mega)", "mega"],
  ["Charmander", "Charmeleon", "level", 16], ["Charmeleon", "Charizard", "level", 36],
  ["Charizard", "Charizard (Mega X)", "mega"], ["Charizard", "Charizard (Mega Y)", "mega"],
  ["Squirtle", "Wartortle", "level", 16], ["Wartortle", "Blastoise", "level", 36], ["Blastoise", "Blastoise (Mega)", "mega"],
  ["Caterpie", "Metapod", "level", 7], ["Metapod", "Butterfree", "level", 10],
  ["Weedle", "Kakuna", "level", 7], ["Kakuna", "Beedrill", "level", 10], ["Beedrill", "Beedrill (Mega)", "mega"],
  ["Pidgey", "Pidgeotto", "level", 18], ["Pidgeotto", "Pidgeot", "level", 36], ["Pidgeot", "Pidgeot (Mega)", "mega"],
  ["Rattata", "Raticate", "level", 20], ["Rattata (Alolan)", "Raticate (Alolan)", "level", 20],
  ["Spearow", "Fearow", "level", 20], ["Ekans", "Arbok", "level", 22],
  ["Pikachu", "Raichu", "stone"], ["Pikachu", "Raichu (Alolan)", "stone"],
  ["Sandshrew", "Sandslash", "level", 22], ["Sandshrew (Alolan)", "Sandslash (Alolan)", "stone"],
  ["Nidoran (Female)", "Nidorina", "level", 16], ["Nidorina", "Nidoqueen", "stone"],
  ["Nidoran (Male)", "Nidorino", "level", 16], ["Nidorino", "Nidoking", "stone"],
  ["Clefairy", "Clefable", "stone"],
  ["Vulpix", "Ninetales", "stone"], ["Vulpix (Alolan)", "Ninetales (Alolan)", "stone"],
  ["Jigglypuff", "Wigglytuff", "stone"],
  ["Zubat", "Golbat", "level", 22], ["Oddish", "Gloom", "level", 21], ["Gloom", "Vileplume", "stone"],
  ["Paras", "Parasect", "level", 24], ["Venonat", "Venomoth", "level", 31],
  ["Diglett", "Dugtrio", "level", 26], ["Diglett (Alolan)", "Dugtrio (Alolan)", "level", 26],
  ["Meowth", "Persian", "level", 28], ["Meowth (Alolan)", "Persian (Alolan)", "level", 28],
  ["Psyduck", "Golduck", "level", 33], ["Mankey", "Primeape", "level", 28],
  ["Growlithe", "Arcanine", "stone"], ["Growlithe (Hisuian)", "Arcanine (Hisuian)", "stone"],
  ["Poliwag", "Poliwhirl", "level", 25], ["Poliwhirl", "Poliwrath", "stone"],
  ["Abra", "Kadabra", "level", 16], ["Kadabra", "Alakazam", "trade"], ["Alakazam", "Alakazam (Mega)", "mega"],
  ["Machop", "Machoke", "level", 28], ["Machoke", "Machamp", "trade"],
  ["Bellsprout", "Weepinbell", "level", 21], ["Weepinbell", "Victreebel", "stone"],
  ["Tentacool", "Tentacruel", "level", 30],
  ["Geodude", "Graveler", "level", 25], ["Graveler", "Golem", "trade"],
  ["Geodude (Alolan)", "Graveler (Alolan)", "level", 25], ["Graveler (Alolan)", "Golem (Alolan)", "trade"],
  ["Ponyta", "Rapidash", "level", 40], ["Ponyta (Galarian)", "Rapidash (Galarian)", "level", 40],
  ["Slowpoke", "Slowbro", "level", 37], ["Slowbro", "Slowbro (Mega)", "mega"], ["Slowpoke (Galarian)", "Slowbro (Galarian)", "stone"],
  ["Magnemite", "Magneton", "level", 30], ["Doduo", "Dodrio", "level", 31], ["Seel", "Dewgong", "level", 34],
  ["Grimer", "Muk", "level", 38], ["Grimer (Alolan)", "Muk (Alolan)", "level", 38],
  ["Shellder", "Cloyster", "stone"],
  ["Gastly", "Haunter", "level", 25], ["Haunter", "Gengar", "trade"], ["Gengar", "Gengar (Mega)", "mega"],
  ["Drowzee", "Hypno", "level", 26], ["Krabby", "Kingler", "level", 28],
  ["Voltorb", "Electrode", "level", 30], ["Voltorb (Hisuian)", "Electrode (Hisuian)", "level", 30],
  ["Exeggcute", "Exeggutor", "stone"], ["Exeggcute", "Exeggutor (Alolan)", "stone"],
  ["Cubone", "Marowak", "level", 28], ["Cubone", "Marowak (Alolan)", "stone"],
  ["Koffing", "Weezing", "level", 35], ["Koffing", "Weezing (Galarian)", "stone"],
  ["Rhyhorn", "Rhydon", "level", 42], ["Kangaskhan", "Kangaskhan (Mega)", "mega"],
  ["Horsea", "Seadra", "level", 32], ["Goldeen", "Seaking", "level", 33], ["Staryu", "Starmie", "stone"],
  ["Pinsir", "Pinsir (Mega)", "mega"],
  ["Magikarp", "Gyarados", "level", 20], ["Gyarados", "Gyarados (Mega)", "mega"],
  ["Eevee", "Vaporeon", "stone"], ["Eevee", "Jolteon", "stone"], ["Eevee", "Flareon", "stone"],
  ["Omanyte", "Omastar", "level", 40], ["Kabuto", "Kabutops", "level", 40], ["Aerodactyl", "Aerodactyl (Mega)", "mega"],
  ["Dratini", "Dragonair", "level", 30], ["Dragonair", "Dragonite", "level", 55],
  ["Mewtwo", "Mewtwo (Mega X)", "mega"], ["Mewtwo", "Mewtwo (Mega Y)", "mega"],
];

// Roster members with no evolutions (and no mega) in this list
const SINGLES = [
  "Meowth (Galarian)", "Farfetch'd", "Farfetch'd (Galarian)", "Onix", "Hitmonlee", "Hitmonchan", "Lickitung",
  "Chansey", "Tangela", "Mr. Mime", "Mr. Mime (Galarian)", "Scyther", "Jynx", "Electabuzz", "Magmar",
  "Tauros", "Tauros (Paldean, Combat)", "Tauros (Paldean, Blaze)", "Tauros (Paldean, Aqua)",
  "Lapras", "Ditto", "Porygon", "Snorlax",
  "Articuno", "Articuno (Galarian)", "Zapdos", "Zapdos (Galarian)", "Moltres", "Moltres (Galarian)", "Mew",
];

// Everything not listed here is "standard". Evolutions/Megas inherit the tier of their line.
const TIER_OF_ROOT = {
  Dratini: "pseudo",
  Mew: "mythical",
  Mewtwo: "legendary",
  Articuno: "legendary", "Articuno (Galarian)": "legendary",
  Zapdos: "legendary", "Zapdos (Galarian)": "legendary",
  Moltres: "legendary", "Moltres (Galarian)": "legendary",
};

const SPECIES = {};
function _sp(n) {
  if (!SPECIES[n]) SPECIES[n] = { name: n, from: null, evolutions: [], tier: "standard" };
  return SPECIES[n];
}
SINGLES.forEach(_sp);
EVOLUTIONS.forEach(function (e) {
  _sp(e[0]).evolutions.push({ to: e[1], method: e[2], level: e[3] });
  _sp(e[1]).from = e[0];
});
Object.keys(SPECIES).forEach(function (n) {
  var r = SPECIES[n];
  while (r.from) r = SPECIES[r.from];
  SPECIES[n].tier = TIER_OF_ROOT[r.name] || "standard";
});

// Names you can unlock in the shop for a tier (first stages only)
const unlockable = (tier) => Object.keys(SPECIES).filter((n) => !SPECIES[n].from && SPECIES[n].tier === tier);

if (typeof module !== "undefined") module.exports = { SPECIES, unlockable };
