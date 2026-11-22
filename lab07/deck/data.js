// My deck: CARS (category = body type).
// Values: manufacturer figures for the version named in the title, rounded
// (power in hp/PS, top speed in km/h, 0–100 km/h in seconds). See README.md.
//
// statInfo lists WHICH fields are stats: label, unit and whether a HIGHER value wins.
// For the sprint 0–100 km/h the LOWER time wins (higherWins: false).

const statInfo = {
  power:        { label: "Power",      unit: "hp",   higherWins: true },
  topSpeed:     { label: "Top speed",  unit: "km/h", higherWins: true },
  acceleration: { label: "0–100 km/h", unit: "s",    higherWins: false },
};

const cards = [
  { id: 1,  title: "Volkswagen Golf GTI",      category: "Hatchback", emoji: "🚗", power: 245, topSpeed: 250, acceleration: 6.2 },
  { id: 2,  title: "Toyota GR Yaris",          category: "Hatchback", emoji: "🚗", power: 261, topSpeed: 230, acceleration: 5.5 },
  { id: 3,  title: "BMW M3 Competition",       category: "Sedan",     emoji: "🚘", power: 510, topSpeed: 250, acceleration: 3.9 },
  { id: 4,  title: "Toyota Corolla Hybrid",    category: "Sedan",     emoji: "🚘", power: 140, topSpeed: 180, acceleration: 9.2 },
  { id: 5,  title: "Audi RS 6 Avant",          category: "Estate",    emoji: "🚙", power: 600, topSpeed: 250, acceleration: 3.6 },
  { id: 6,  title: "Škoda Octavia RS Combi",   category: "Estate",    emoji: "🚙", power: 245, topSpeed: 250, acceleration: 6.7 },
  { id: 7,  title: "Mercedes-AMG G 63",        category: "SUV",       emoji: "🚙", power: 585, topSpeed: 220, acceleration: 4.5 },
  { id: 8,  title: "Volvo XC90 B5",            category: "SUV",       emoji: "🚙", power: 250, topSpeed: 180, acceleration: 7.7 },
  { id: 9,  title: "Toyota RAV4 Hybrid AWD",   category: "SUV",       emoji: "🚙", power: 222, topSpeed: 180, acceleration: 7.8 },
  { id: 10, title: "Porsche 911 Carrera",      category: "Coupé",     emoji: "🏎️", power: 385, topSpeed: 293, acceleration: 4.2 },
  { id: 11, title: "Ferrari 296 GTB",          category: "Coupé",     emoji: "🏎️", power: 830, topSpeed: 330, acceleration: 2.9 },
  { id: 12, title: "Mazda MX-5 2.0",           category: "Roadster",  emoji: "🏎️", power: 184, topSpeed: 219, acceleration: 6.5 },
  { id: 13, title: "BMW Z4 M40i",              category: "Roadster",  emoji: "🏎️", power: 340, topSpeed: 250, acceleration: 4.5 },
];
