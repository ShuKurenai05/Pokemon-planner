// Types for every roster entry (current-gen types: Fairy included) + the type chart.
const TYPE_GROUPS = {
  "Normal": ["Rattata", "Raticate", "Meowth", "Persian", "Lickitung", "Chansey", "Kangaskhan", "Kangaskhan (Mega)", "Tauros", "Ditto", "Eevee", "Porygon", "Snorlax"],
  "Fire": ["Charmander", "Charmeleon", "Vulpix", "Ninetales", "Growlithe", "Arcanine", "Ponyta", "Rapidash", "Magmar", "Flareon"],
  "Water": ["Squirtle", "Wartortle", "Blastoise", "Blastoise (Mega)", "Psyduck", "Golduck", "Poliwag", "Poliwhirl", "Krabby", "Kingler", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Shellder", "Seel", "Magikarp", "Vaporeon"],
  "Electric": ["Pikachu", "Raichu", "Voltorb", "Electrode", "Electabuzz", "Jolteon"],
  "Grass": ["Tangela"],
  "Ice": ["Vulpix (Alolan)"],
  "Fighting": ["Mankey", "Primeape", "Machop", "Machoke", "Machamp", "Hitmonlee", "Hitmonchan", "Tauros (Paldean, Combat)", "Farfetch'd (Galarian)"],
  "Poison": ["Ekans", "Arbok", "Nidoran (Female)", "Nidorina", "Nidoran (Male)", "Nidorino", "Grimer", "Muk", "Koffing", "Weezing"],
  "Ground": ["Sandshrew", "Sandslash", "Diglett", "Dugtrio", "Cubone", "Marowak"],
  "Psychic": ["Abra", "Kadabra", "Alakazam", "Alakazam (Mega)", "Drowzee", "Hypno", "Ponyta (Galarian)", "Slowpoke (Galarian)", "Mewtwo", "Mewtwo (Mega Y)", "Mew"],
  "Bug": ["Caterpie", "Metapod", "Pinsir"],
  "Dragon": ["Dratini", "Dragonair"],
  "Dark": ["Meowth (Alolan)", "Persian (Alolan)"],
  "Steel": ["Meowth (Galarian)"],
  "Fairy": ["Clefairy", "Clefable"],

  "Grass/Poison": ["Bulbasaur", "Ivysaur", "Venusaur", "Venusaur (Mega)", "Oddish", "Gloom", "Vileplume", "Bellsprout", "Weepinbell", "Victreebel"],
  "Fire/Flying": ["Charizard", "Charizard (Mega Y)", "Moltres"],
  "Fire/Dragon": ["Charizard (Mega X)"],
  "Fire/Rock": ["Growlithe (Hisuian)", "Arcanine (Hisuian)"],
  "Fire/Ghost": ["Marowak (Alolan)"],
  "Fighting/Fire": ["Tauros (Paldean, Blaze)"],
  "Fighting/Water": ["Tauros (Paldean, Aqua)"],
  "Fighting/Flying": ["Zapdos (Galarian)"],
  "Dark/Flying": ["Moltres (Galarian)"],
  "Psychic/Flying": ["Articuno (Galarian)"],
  "Bug/Flying": ["Butterfree", "Scyther", "Pinsir (Mega)"],
  "Bug/Poison": ["Weedle", "Kakuna", "Beedrill", "Beedrill (Mega)", "Venonat", "Venomoth"],
  "Bug/Grass": ["Paras", "Parasect"],
  "Normal/Flying": ["Pidgey", "Pidgeotto", "Pidgeot", "Pidgeot (Mega)", "Spearow", "Fearow", "Farfetch'd", "Doduo", "Dodrio"],
  "Dark/Normal": ["Rattata (Alolan)", "Raticate (Alolan)"],
  "Electric/Psychic": ["Raichu (Alolan)"],
  "Electric/Steel": ["Magnemite", "Magneton"],
  "Electric/Grass": ["Voltorb (Hisuian)", "Electrode (Hisuian)"],
  "Electric/Flying": ["Zapdos"],
  "Ice/Steel": ["Sandshrew (Alolan)", "Sandslash (Alolan)"],
  "Ice/Fairy": ["Ninetales (Alolan)"],
  "Ice/Flying": ["Articuno"],
  "Ice/Psychic": ["Jynx", "Mr. Mime (Galarian)"],
  "Water/Ice": ["Dewgong", "Cloyster", "Lapras"],
  "Water/Poison": ["Tentacool", "Tentacruel"],
  "Water/Psychic": ["Slowpoke", "Slowbro", "Slowbro (Mega)", "Starmie"],
  "Water/Fighting": ["Poliwrath"],
  "Water/Flying": ["Gyarados"],
  "Water/Dark": ["Gyarados (Mega)"],
  "Rock/Water": ["Omanyte", "Omastar", "Kabuto", "Kabutops"],
  "Rock/Ground": ["Geodude", "Graveler", "Golem", "Onix"],
  "Rock/Electric": ["Geodude (Alolan)", "Graveler (Alolan)", "Golem (Alolan)"],
  "Rock/Flying": ["Aerodactyl", "Aerodactyl (Mega)"],
  "Ground/Rock": ["Rhyhorn", "Rhydon"],
  "Ground/Steel": ["Diglett (Alolan)", "Dugtrio (Alolan)"],
  "Poison/Ground": ["Nidoqueen", "Nidoking"],
  "Poison/Flying": ["Zubat", "Golbat"],
  "Poison/Dark": ["Grimer (Alolan)", "Muk (Alolan)"],
  "Poison/Fairy": ["Weezing (Galarian)"],
  "Poison/Psychic": ["Slowbro (Galarian)"],
  "Ghost/Poison": ["Gastly", "Haunter", "Gengar", "Gengar (Mega)"],
  "Grass/Psychic": ["Exeggcute", "Exeggutor"],
  "Grass/Dragon": ["Exeggutor (Alolan)"],
  "Normal/Fairy": ["Jigglypuff", "Wigglytuff"],
  "Psychic/Fairy": ["Mr. Mime", "Rapidash (Galarian)"],
  "Dragon/Flying": ["Dragonite"],
  "Psychic/Fighting": ["Mewtwo (Mega X)"],
};

// name -> ["Grass", "Poison"]
const TYPES = {};
Object.keys(TYPE_GROUPS).forEach(function (combo) {
  TYPE_GROUPS[combo].forEach(function (n) { TYPES[n] = combo.split("/"); });
});
if (typeof SPECIES !== "undefined") Object.keys(SPECIES).forEach(function (n) { if (!TYPES[n]) console.warn("No type for " + n); });

// attacker type -> only the non-1x matchups (defender:multiplier)
const CHART_SRC = {
  Normal: "Rock:.5 Steel:.5 Ghost:0",
  Fire: "Fire:.5 Water:.5 Rock:.5 Dragon:.5 Grass:2 Ice:2 Bug:2 Steel:2",
  Water: "Water:.5 Grass:.5 Dragon:.5 Fire:2 Ground:2 Rock:2",
  Electric: "Electric:.5 Grass:.5 Dragon:.5 Ground:0 Water:2 Flying:2",
  Grass: "Fire:.5 Grass:.5 Poison:.5 Flying:.5 Bug:.5 Dragon:.5 Steel:.5 Water:2 Ground:2 Rock:2",
  Ice: "Fire:.5 Water:.5 Ice:.5 Steel:.5 Grass:2 Ground:2 Flying:2 Dragon:2",
  Fighting: "Poison:.5 Flying:.5 Psychic:.5 Bug:.5 Fairy:.5 Ghost:0 Normal:2 Ice:2 Rock:2 Dark:2 Steel:2",
  Poison: "Poison:.5 Ground:.5 Rock:.5 Ghost:.5 Steel:0 Grass:2 Fairy:2",
  Ground: "Grass:.5 Bug:.5 Flying:0 Fire:2 Electric:2 Poison:2 Rock:2 Steel:2",
  Flying: "Electric:.5 Rock:.5 Steel:.5 Grass:2 Fighting:2 Bug:2",
  Psychic: "Psychic:.5 Steel:.5 Dark:0 Fighting:2 Poison:2",
  Bug: "Fire:.5 Fighting:.5 Poison:.5 Flying:.5 Ghost:.5 Steel:.5 Fairy:.5 Grass:2 Psychic:2 Dark:2",
  Rock: "Fighting:.5 Ground:.5 Steel:.5 Fire:2 Ice:2 Flying:2 Bug:2",
  Ghost: "Normal:0 Dark:.5 Ghost:2 Psychic:2",
  Dragon: "Steel:.5 Fairy:0 Dragon:2",
  Dark: "Fighting:.5 Dark:.5 Fairy:.5 Ghost:2 Psychic:2",
  Steel: "Fire:.5 Water:.5 Electric:.5 Steel:.5 Ice:2 Rock:2 Fairy:2",
  Fairy: "Fire:.5 Poison:.5 Steel:.5 Fighting:2 Dragon:2 Dark:2",
};
const CHART = {};
Object.keys(CHART_SRC).forEach(function (a) {
  CHART[a] = {};
  CHART_SRC[a].split(" ").forEach(function (p) { const kv = p.split(":"); CHART[a][kv[0]] = parseFloat(kv[1]); });
});

// One attack type vs a defender's types (dual types multiply): 0, .25, .5, 1, 2, 4
function typeMultiplier(atk, defTypes) {
  return defTypes.reduce(function (m, d) { return m * (CHART[atk][d] === undefined ? 1 : CHART[atk][d]); }, 1);
}
// A Pokemon's best hit against a defender, using its own types as attack types
function bestMultiplier(atkTypes, defTypes) {
  return Math.max.apply(null, atkTypes.map(function (a) { return typeMultiplier(a, defTypes); }));
}

if (typeof module !== "undefined") module.exports = { TYPES, CHART, typeMultiplier, bestMultiplier };
