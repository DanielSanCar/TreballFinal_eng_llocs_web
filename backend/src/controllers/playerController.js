const mongoose = require('mongoose');
const Player = require('../models/Player');
const Score = require('../models/Score');

// GET /api/players/:id
// Perfil de un jugador: sus estadísticas, su posición en el ranking y sus últimas partidas.
async function getPlayer(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'El id del jugador no es válido' });
  }

  const player = await Player.findById(id);
  if (!player) {
    return res.status(404).json({ error: 'Jugador no encontrado' });
  }

  // Resumen de todas sus partidas
  const [summary] = await Score.aggregate([
    { $match: { player: player._id } },
    {
      $group: {
        _id: null,
        bestScore: { $max: '$value' },
        avgScore: { $avg: '$value' },
        games: { $sum: 1 },
        totalSeconds: { $sum: '$durationSeconds' },
      },
    },
  ]);

  // Posición en el ranking = 1 + número de jugadores con una mejor puntuación que la suya
  let rank = null;
  if (summary) {
    const [better] = await Score.aggregate([
      { $group: { _id: '$player', best: { $max: '$value' } } },
      { $match: { best: { $gt: summary.bestScore } } },
      { $count: 'n' },
    ]);
    rank = (better ? better.n : 0) + 1;
  }

  const recentGames = await Score.find({ player: player._id })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('value durationSeconds createdAt -_id');

  res.json({
    id: player._id,
    name: player.name,
    memberSince: player.createdAt,
    rank,
    bestScore: summary ? summary.bestScore : 0,
    avgScore: summary ? Math.round(summary.avgScore) : 0,
    games: summary ? summary.games : 0,
    totalSeconds: summary ? summary.totalSeconds : 0,
    recentGames,
  });
}

module.exports = { getPlayer };
