// Tests con el ejecutor de pruebas que trae Node (no hace falta instalar nada).
// Se lanzan con:  npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const validateScore = require('../src/middleware/validateScore');

// Ejecuta el middleware con un cuerpo falso y devuelve qué ha pasado
function run(body) {
  const result = { status: null, nextCalled: false };
  const res = {
    status(code) {
      result.status = code;
      return { json() {} };
    },
  };
  validateScore({ body }, res, () => {
    result.nextCalled = true;
  });
  return result;
}

test('acepta una puntuación válida', () => {
  const result = run({ score: 4200, durationSeconds: 95 });
  assert.equal(result.nextCalled, true);
  assert.equal(result.status, null);
});

test('acepta una puntuación sin duración (es opcional)', () => {
  assert.equal(run({ score: 0 }).nextCalled, true);
});

test('rechaza una puntuación negativa con un 400', () => {
  const result = run({ score: -1 });
  assert.equal(result.status, 400);
  assert.equal(result.nextCalled, false);
});

test('rechaza una puntuación que no es un entero', () => {
  assert.equal(run({ score: '100' }).status, 400);
  assert.equal(run({ score: 10.5 }).status, 400);
});

test('rechaza una puntuación por encima del máximo', () => {
  assert.equal(run({ score: 1_000_001 }).status, 400);
});

test('rechaza una duración negativa', () => {
  assert.equal(run({ score: 10, durationSeconds: -5 }).status, 400);
});

test('rechaza una petición sin cuerpo', () => {
  assert.equal(run(undefined).status, 400);
});
