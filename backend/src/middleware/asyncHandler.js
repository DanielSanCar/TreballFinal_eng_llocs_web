// Express 4 no captura los errores de las funciones async por sí solo.
// Este envoltorio los pasa a next() para que lleguen al errorHandler.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
