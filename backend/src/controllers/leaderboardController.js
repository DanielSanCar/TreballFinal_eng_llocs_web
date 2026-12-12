const Player = require('../models/Player');
const Score = require('../models/Score');

// GET /api/leaderboard?limit=10
// Ranking global: la MEJOR puntuación de cada jugador, de mayor a menor.
// Usa una "aggregation pipeline" de MongoDB: una cadena de etapas donde la salida
// de cada etapa es la entrada de la siguiente.
async function getLeaderboard(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const rows = await Score.aggregate([
    // 1. Agrupar las partidas por jugador y calcular su mejor puntuación y nº de partidas
    {
      $group: {
        _id: '$player',
        bestScore: { $max: '$value' },
        games: { $sum: 1 },
      },
    },
    // 2. Ordenar de mayor a menor (el _id desempata siempre igual)
    { $sort: { bestScore: -1, _id: 1 } },
    // 3. Quedarnos solo con los primeros N
    { $limit: limit },
    // 4. "Join" con la colección de jugadores para traer el nombre
    {
      $lookup: {
        from: Player.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'player',
      },
    },
    { $unwind: '$player' },
    // 5. Dar forma a la respuesta final
    {
      $project: {
        _id: 0,
        playerId: '$_id',
        name: '$player.name',
        bestScore: 1,
        games: 1,
      },
    },
  ]);

  res.json(rows.map((row, i) => ({ rank: i + 1, ...row })));
}

module.exports = { getLeaderboard };
