const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Player = require('../models/Player');

// Crea el token JWT. Dentro guarda el id del jugador ("sub"), firmado con JWT_SECRET.
// Cualquiera puede LEER un token, pero nadie puede modificarlo sin que la firma deje de valer.
function signToken(player) {
  return jwt.sign({ sub: player._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// bcrypt solo usa los primeros 72 bytes de la contraseña, por eso ese es el máximo.
function credentialErrors(body) {
  const { name, password } = body || {};
  const errors = [];
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 24) {
    errors.push('name debe ser un texto de entre 2 y 24 caracteres');
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 72) {
    errors.push('password debe tener entre 6 y 72 caracteres');
  }
  return errors;
}

// POST /api/auth/register
// Body: { "name": "Ash", "password": "secreto123" }
async function register(req, res) {
  const errors = credentialErrors(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Datos no válidos', details: errors });
  }

  const name = req.body.name.trim();
  if (await Player.exists({ name })) {
    return res.status(409).json({ error: 'Ese nombre ya está en uso' });
  }

  // Nunca se guarda la contraseña: solo su hash. El 10 es el "coste" (cuánto tarda en calcularse,
  // lo que hace muy lento probar contraseñas por fuerza bruta).
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const player = await Player.create({ name, passwordHash });

  res.status(201).json({ token: signToken(player), player: { id: player._id, name: player.name } });
}

// POST /api/auth/login
// Body: { "name": "Ash", "password": "secreto123" }
async function login(req, res) {
  const { name, password } = req.body || {};
  if (typeof name !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Datos no válidos', details: ['name y password son obligatorios'] });
  }

  // +passwordHash: aquí SÍ pedimos el hash, porque hay que compararlo.
  const player = await Player.findOne({ name: name.trim() }).select('+passwordHash');
  const valid = player && player.passwordHash && (await bcrypt.compare(password, player.passwordHash));

  // El mismo mensaje si el nombre no existe o si la contraseña falla, para no revelar qué nombres existen.
  if (!valid) {
    return res.status(401).json({ error: 'Nombre o contraseña incorrectos' });
  }

  res.json({ token: signToken(player), player: { id: player._id, name: player.name } });
}

module.exports = { register, login };
