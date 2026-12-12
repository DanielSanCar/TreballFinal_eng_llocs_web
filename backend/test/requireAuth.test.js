// Tests del middleware que protege POST /api/scores. Usan la librería jsonwebtoken real.
const { test } = require('node:test');
const assert = require('node:assert/strict');

// La clave se fija ANTES de cargar el middleware, que la lee de process.env
process.env.JWT_SECRET = 'clave-solo-para-los-tests';
const jwt = require('jsonwebtoken');
const requireAuth = require('../src/middleware/requireAuth');

function run(authorization) {
  const req = { headers: authorization ? { authorization } : {} };
  const result = { status: null, nextCalled: false, playerId: null };
  const res = {
    status(code) {
      result.status = code;
      return { json() {} };
    },
  };
  requireAuth(req, res, () => {
    result.nextCalled = true;
    result.playerId = req.playerId;
  });
  return result;
}

test('deja pasar un token válido y guarda el id del jugador', () => {
  const token = jwt.sign({ sub: 'jugador-123' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const result = run(`Bearer ${token}`);
  assert.equal(result.nextCalled, true);
  assert.equal(result.playerId, 'jugador-123');
});

test('rechaza una petición sin cabecera Authorization', () => {
  const result = run(undefined);
  assert.equal(result.status, 401);
  assert.equal(result.nextCalled, false);
});

test('rechaza un esquema distinto de Bearer', () => {
  assert.equal(run('Basic abc').status, 401);
});

test('rechaza un token falso', () => {
  assert.equal(run('Bearer esto-no-es-un-token').status, 401);
});

test('rechaza un token firmado con otra clave', () => {
  const token = jwt.sign({ sub: 'jugador-123' }, 'otra-clave-distinta');
  assert.equal(run(`Bearer ${token}`).status, 401);
});

test('rechaza un token caducado', () => {
  const token = jwt.sign({ sub: 'jugador-123' }, process.env.JWT_SECRET, { expiresIn: -10 });
  assert.equal(run(`Bearer ${token}`).status, 401);
});
