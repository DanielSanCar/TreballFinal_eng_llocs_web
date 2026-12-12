// Valida el cuerpo del POST /scores ANTES de llegar al controlador.
// Nunca hay que fiarse de lo que envía el cliente (el juego, Postman o un tramposo).
// El jugador YA NO viene en el cuerpo: sale del token (ver requireAuth).
const MAX_SCORE = 1_000_000; // ajusta este tope a tu juego

function validateScore(req, res, next) {
  const { score, durationSeconds } = req.body || {};
  const errors = [];

  if (!Number.isInteger(score) || score < 0 || score > MAX_SCORE) {
    errors.push(`score debe ser un entero entre 0 y ${MAX_SCORE}`);
  }
  if (durationSeconds !== undefined && (typeof durationSeconds !== 'number' || durationSeconds < 0)) {
    errors.push('durationSeconds, si se envía, debe ser un número mayor o igual que 0');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Datos no válidos', details: errors });
  }

  next();
}

module.exports = validateScore;
