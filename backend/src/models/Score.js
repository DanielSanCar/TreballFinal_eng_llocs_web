const mongoose = require('mongoose');

// Cada documento es UNA partida terminada. Guardamos todas las partidas (no solo la
// mejor) porque así podemos sacar estadísticas: media, partidas por día, evolución...
const scoreSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      index: true,
    },
    value: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

// Índices: el ranking ordena por puntuación y las estadísticas filtran por fecha.
// Sin índice, MongoDB tendría que recorrer todas las partidas en cada consulta.
scoreSchema.index({ value: -1 });
scoreSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Score', scoreSchema);
