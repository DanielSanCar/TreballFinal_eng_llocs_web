const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const requireAuth = require('../middleware/requireAuth');
const validateScore = require('../middleware/validateScore');
const { register, login } = require('../controllers/authController');
const { createScore } = require('../controllers/scoreController');
const { getLeaderboard } = require('../controllers/leaderboardController');
const { getPlayer } = require('../controllers/playerController');
const { getStats } = require('../controllers/statsController');

const router = express.Router();

// Cuentas
router.post('/auth/register', asyncHandler(register));
router.post('/auth/login', asyncHandler(login));

// Escritura: la usa el videojuego. Primero se comprueba el token y luego los datos.
router.post('/scores', requireAuth, validateScore, asyncHandler(createScore));

// Lectura: las usa la web Angular (públicas)
router.get('/leaderboard', asyncHandler(getLeaderboard));
router.get('/players/:id', asyncHandler(getPlayer));
router.get('/stats', asyncHandler(getStats));

module.exports = router;
