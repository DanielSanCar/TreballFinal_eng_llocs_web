const jwt = require('jsonwebtoken');

// Middleware que protege una ruta: solo deja pasar peticiones con un token válido.
// El cliente lo envía en la cabecera:   Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Falta el token de autenticación' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET); // lanza error si es falso o ha caducado
    req.playerId = payload.sub; // los controladores usan este id: ya no se fían del cuerpo de la petición
    next();
  } catch {
    res.status(401).json({ error: 'Token no válido o caducado' });
  }
}

module.exports = requireAuth;
