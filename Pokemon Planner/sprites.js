// Uses the FireRed/LeafGreen sheet as-is (no slicing): 16 columns x 10 rows of 64px cells, in Pokedex order.
// Put firered-leafgreen.png next to index.html.
const SHEET = { file: "firered-leafgreen.png", cell: 64, cols: 16, width: 1024, height: 640 };

// Galarian forms sheet: 5 columns x 4 rows of 96px cells, shown at `fit` x size to sit well next to the 64px sprites.
const FORM_SHEET = { file: "galarian-forms.png", cell: 96, cols: 5, width: 480, height: 384, fit: 0.75 };
const FORM_CELLS = [
  "Meowth (Galarian)", "Ponyta (Galarian)", "Rapidash (Galarian)", "Slowpoke (Galarian)", "Slowbro (Galarian)",
  "Farfetch'd (Galarian)", "Weezing (Galarian)", "Mr. Mime (Galarian)", "Articuno (Galarian)", "Zapdos (Galarian)", "Moltres (Galarian)",
];

const DEX = [
  "Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie",
  "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate",
  "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran (Female)", "Nidorina",
  "Nidoqueen", "Nidoran (Male)", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff",
  "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett",
  "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag",
  "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell",
  "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro",
  "Magnemite", "Magneton", "Farfetch'd", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder",
  "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb",
  "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing",
  "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu",
  "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados",
  "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto",
  "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo",
  "Mew",
];

// "Raichu (Alolan)" -> base "Raichu", form "Alolan". Nidoran's brackets are part of its name.
function parseName(name) {
  const m = name.match(/^(.*?) \((.*)\)$/);
  if (!m || name.indexOf("Nidoran") === 0) return { base: name, form: null };
  return { base: m[1], form: m[2] };
}

// Regional forms and Megas have no sprite in this sheet yet, so they show the base Pokemon
// plus a form label (form !== null) until we add real art for them.
function spriteInfo(name, scale) {
  scale = scale || 2;
  const k = FORM_CELLS.indexOf(name);
  if (k >= 0) {
    const f = FORM_SHEET, px = f.cell * f.fit * scale;
    return {
      style: "display:inline-block;width:" + px + "px;height:" + px + "px;" +
        "background:url(" + f.file + ") -" + (k % f.cols) * px + "px -" + Math.floor(k / f.cols) * px + "px / " +
        f.width * f.fit * scale + "px " + f.height * f.fit * scale + "px no-repeat;image-rendering:pixelated;",
      form: null,
    };
  }
  const p = parseName(name);
  const i = DEX.indexOf(p.base);
  if (i < 0) throw new Error("No sprite for " + name);
  const px = SHEET.cell * scale;
  const style =
    "display:inline-block;width:" + px + "px;height:" + px + "px;" +
    "background:url(" + SHEET.file + ") -" + (i % SHEET.cols) * px + "px -" + Math.floor(i / SHEET.cols) * px + "px / " +
    SHEET.width * scale + "px " + SHEET.height * scale + "px no-repeat;image-rendering:pixelated;";
  return { style: style, form: p.form };
}

if (typeof module !== "undefined") module.exports = { DEX, spriteInfo, parseName };
