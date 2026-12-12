// Ruta no encontrada (404)
function notFound(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// Manejador central de errores: todas las rutas acaban aquí si algo falla.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON mal formado en el cuerpo de la petición
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: 'Datos no válidos', details: Object.values(err.errors).map((e) => e.message) });
  }
  // Clave duplicada (por ejemplo, dos jugadores creados a la vez con el mismo nombre)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Ese registro ya existe' });
  }

  console.error(err); // el detalle solo se ve en el servidor, nunca se envía al cliente
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { notFound, errorHandler };
