// Script de seed: rellena la base de datos con jugadores y partidas ficticios
// para que el ranking se vea "vivo" aunque aún no juegue nadie.
//
// Uso:
//   npm run seed                 -> tema Pokémon (por defecto)
//   node scripts/seed.js starwars -> tema Star Wars
//
// ATENCIÓN: borra los jugadores y partidas que haya antes de insertar los de prueba.

require('dotenv').config();
const mongoose = require('mongoose');
const Player = require('../src/models/Player');
const Score = require('../src/models/Score');

const THEMES = {
  pokemon: {
    titles: ['Entrenador', 'Campeón', 'Rival', 'Líder', 'Ranger', 'Doctor'],
    names: [
      'Pikachu', 'Charizard', 'Gengar', 'Eevee', 'Snorlax', 'Mewtwo', 'Lucario', 'Bulbasaur',
      'Squirtle', 'Jigglypuff', 'Gyarados', 'Dragonite', 'Umbreon', 'Garchomp', 'Blaziken',
      'Greninja', 'Machamp', 'Alakazam', 'Mimikyu', 'Togepi', 'Psyduck', 'Magikarp',
    ],
  },
  starwars: {
    titles: ['Capitán', 'Piloto', 'Maestro', 'Contrabandista', 'Cazarrecompensas', 'General'],
    names: [
      'Tatooine', 'Endor', 'Hoth', 'Naboo', 'Corellia', 'Kashyyyk', 'Dagobah', 'Mustafar',
      'Coruscant', 'Alderaan', 'Jakku', 'Yavin', 'Kamino', 'Geonosis', 'Lothal', 'Bespin',
      'Mandalore', 'Scarif', 'Ahch-To', 'Crait', 'Utapau', 'Felucia',
    ],
  },
};

const NUM_PLAYERS = 60;

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (list) => list[rand(0, list.length - 1)];

function buildPlayerNames(theme) {
  const names = new Set();
  while (names.size < NUM_PLAYERS) {
    const base = `${pick(theme.titles)} ${pick(theme.names)}`;
    // Si el nombre ya existe, se le añade un número para que sea único
    names.add(names.has(base) ? `${base} ${rand(2, 99)}` : base);
  }
  return [...names];
}

async function main() {
  const themeName = (process.argv[2] || 'pokemon').toLowerCase();
  const theme = THEMES[themeName];
  if (!theme) {
    throw new Error(`Tema desconocido "${themeName}". Opciones: ${Object.keys(THEMES).join(', ')}`);
  }
  if (!process.env.MONGODB_URI) {
    throw new Error('Falta MONGODB_URI en el archivo .env');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Borrando datos anteriores...');
  await Promise.all([Player.deleteMany({}), Score.deleteMany({})]);

  const players = await Player.insertMany(buildPlayerNames(theme).map((name) => ({ name })));

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const scores = [];

  for (const player of players) {
    // Cada jugador tiene un "nivel de habilidad" distinto, así el ranking no es uniforme
    const skill = rand(500, 6000);
    const games = rand(1, 15);
    for (let i = 0; i < games; i++) {
      const value = Math.max(0, Math.round(skill * (0.4 + Math.random() * 0.9)));
      scores.push({
        player: player._id,
        value,
        durationSeconds: Math.max(10, Math.round(value / rand(20, 60))),
        // Partidas repartidas en los últimos 14 días (las estadísticas por fecha se ven mejor)
        createdAt: new Date(now - rand(0, 14 * DAY)),
      });
    }
  }

  // timestamps: false evita que Mongoose sobrescriba createdAt con la fecha actual
  await Score.insertMany(scores, { timestamps: false });
  console.log(`Seed completado (${themeName}): ${players.length} jugadores y ${scores.length} partidas.`);
}

main()
  .catch((err) => {
    console.error('Error en el seed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
