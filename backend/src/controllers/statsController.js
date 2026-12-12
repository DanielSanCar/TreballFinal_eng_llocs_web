const Player = require('../models/Player');
const Score = require('../models/Score');

// GET /api/stats
// Estadísticas globales para la web promocional.
async function getStats(req, res) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Las cuatro consultas son independientes, así que se lanzan a la vez.
  const [totalGames, totalPlayers, [totals], gamesLast24h] = await Promise.all([
    Score.countDocuments(),
    Player.countDocuments(),
    Score.aggregate([{ $group: { _id: null, avgScore: { $avg: '$value' }, topScore: { $max: '$value' } } }]),
    Score.countDocuments({ createdAt: { $gte: since } }),
  ]);

  res.json({
    totalGames,
    totalPlayers,
    avgScore: totals ? Math.round(totals.avgScore) : 0,
    topScore: totals ? totals.topScore : 0,
    gamesLast24h,
  });
}

module.exports = { getStats };
