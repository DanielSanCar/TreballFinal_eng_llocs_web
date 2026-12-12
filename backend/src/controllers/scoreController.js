const Player = require('../models/Player');
const Score = require('../models/Score');

// POST /api/scores   (requiere token: Authorization: Bearer <token>)
// Lo llama el videojuego cuando el jugador termina una partida.
// Body: { "score": 4200, "durationSeconds": 95 }
async function createScore(req, res) {
  const { score, durationSeconds } = req.body;

  // El jugador es el del token, no el que diga el cuerpo: nadie puede guardar puntos a nombre de otro.
  const player = await Player.findById(req.playerId);
  if (!player) {
    // Pasa, por ejemplo, si se ejecutó el seed después de crear la cuenta (el seed borra los jugadores).
    return res.status(401).json({ error: 'El jugador de este token ya no existe' });
  }

  const game = await Score.create({
    player: player._id,
    value: score,
    durationSeconds: durationSeconds || 0,
  });

  res.status(201).json({
    id: game._id,
    player: { id: player._id, name: player.name },
    score: game.value,
    createdAt: game.createdAt,
  });
}

module.exports = { createScore };
