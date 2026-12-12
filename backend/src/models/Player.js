const mongoose = require('mongoose');

// Un jugador se identifica por su nombre (único).
// passwordHash solo existe en los jugadores que se han registrado: los del seed no tienen
// contraseña, así que no se puede entrar con ellos.
const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 24,
    },
    // select: false = las consultas NO devuelven este campo salvo que se pida expresamente.
    // Así el hash nunca se cuela por error en una respuesta de la API.
    passwordHash: { type: String, select: false },
  },
  { timestamps: true } // añade createdAt y updatedAt automáticamente
);

module.exports = mongoose.model('Player', playerSchema);
