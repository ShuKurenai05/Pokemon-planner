// Kanto trainers (FireRed/LeafGreen-style teams). team = [species, level].
// Rewards are given on the first win: gyms pay coins, Elite 4 pays pseudo tokens, the Champion pays legendary tokens.
// Add more regions later as more files with the same shape.
const KANTO = {
  name: "Kanto",
  gyms: [
    { id: "brock", name: "Brock", city: "Pewter City", badge: "Boulder Badge", team: [["Geodude", 12], ["Onix", 14]], reward: { currency: "coins", amount: 20 } },
    { id: "misty", name: "Misty", city: "Cerulean City", badge: "Cascade Badge", team: [["Staryu", 18], ["Starmie", 21]], reward: { currency: "coins", amount: 25 } },
    { id: "surge", name: "Lt. Surge", city: "Vermilion City", badge: "Thunder Badge", team: [["Voltorb", 21], ["Pikachu", 18], ["Raichu", 24]], reward: { currency: "coins", amount: 30 } },
    { id: "erika", name: "Erika", city: "Celadon City", badge: "Rainbow Badge", team: [["Victreebel", 29], ["Tangela", 24], ["Vileplume", 29]], reward: { currency: "coins", amount: 40 } },
    { id: "koga", name: "Koga", city: "Fuchsia City", badge: "Soul Badge", team: [["Koffing", 37], ["Muk", 39], ["Koffing", 37], ["Weezing", 43]], reward: { currency: "coins", amount: 50 } },
    { id: "sabrina", name: "Sabrina", city: "Saffron City", badge: "Marsh Badge", team: [["Kadabra", 38], ["Mr. Mime", 37], ["Venomoth", 38], ["Alakazam", 43]], reward: { currency: "coins", amount: 60 } },
    { id: "blaine", name: "Blaine", city: "Cinnabar Island", badge: "Volcano Badge", team: [["Growlithe", 42], ["Ponyta", 40], ["Rapidash", 42], ["Arcanine", 47]], reward: { currency: "coins", amount: 70 } },
    { id: "giovanni", name: "Giovanni", city: "Viridian City", badge: "Earth Badge", team: [["Rhyhorn", 50], ["Dugtrio", 51], ["Nidoqueen", 53], ["Nidoking", 55], ["Rhydon", 55]], reward: { currency: "coins", amount: 90 } },
  ],
  // needs all 8 badges; beat all four back to back, then the Champion
  elite4: [
    { id: "lorelei", name: "Lorelei", team: [["Dewgong", 54], ["Cloyster", 53], ["Slowbro", 54], ["Jynx", 56], ["Lapras", 56]], reward: { currency: "pseudo", amount: 60 } },
    { id: "bruno", name: "Bruno", team: [["Onix", 53], ["Hitmonchan", 55], ["Hitmonlee", 55], ["Onix", 56], ["Machamp", 58]], reward: { currency: "pseudo", amount: 70 } },
    { id: "agatha", name: "Agatha", team: [["Gengar", 56], ["Golbat", 56], ["Haunter", 55], ["Arbok", 58], ["Gengar", 60]], reward: { currency: "pseudo", amount: 80 } },
    { id: "lance", name: "Lance", team: [["Gyarados", 58], ["Dragonair", 56], ["Dragonair", 56], ["Aerodactyl", 60], ["Dragonite", 62]], reward: { currency: "pseudo", amount: 90 } },
  ],
  champion: { id: "blue", name: "Champion Blue", team: [["Pidgeot", 59], ["Alakazam", 57], ["Rhydon", 59], ["Gyarados", 59], ["Exeggutor", 61], ["Blastoise", 63]], reward: { currency: "legendary", amount: 300 } },
};

if (typeof module !== "undefined") module.exports = KANTO;
