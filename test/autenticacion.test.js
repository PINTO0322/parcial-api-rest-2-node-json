const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = randomBytes(32).toString('hex');

const usuarios = require('../src/models/users.model');
const { login } = require('../src/controllers/auth.controller');
const autenticar = require('../src/middleware/autenticar');

function respuesta() {
  return {
    codigo: 200,
    set() { return this; },
    status(codigo) { this.codigo = codigo; return this; },
    json(datos) { this.datos = datos; return this; }
  };
}

function comprobarAcceso(authorization) {
  const req = { get: () => authorization };
  const res = respuesta();
  let permitido = false;
  autenticar(req, res, () => { permitido = true; });
  return { permitido, res };
}

test('El login emite un JWT que funciona a los 29 segundos y vence a los 30', async (t) => {
  const password = 'clave-de-pruebas';
  t.mock.method(usuarios, 'buscarPorCorreo', async () => ({
    id: 1,
    rol: 'usuario',
    estado: 'activo',
    password_hash: bcrypt.hashSync(password, 4)
  }));
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-07T12:00:00Z') });

  const res = respuesta();
  await login({ body: { correo: 'aprendiz@example.com', password } }, res);

  assert.equal(res.codigo, 200);
  assert.equal(res.datos.expiresIn, 30);
  const { iat, exp } = jwt.decode(res.datos.token);
  assert.equal(exp - iat, 30);

  const bearer = 'Bearer ' + res.datos.token;
  t.mock.timers.tick(29_000);
  assert.equal(comprobarAcceso(bearer).permitido, true);

  t.mock.timers.tick(1_000);
  const vencido = comprobarAcceso(bearer);
  assert.equal(vencido.permitido, false);
  assert.equal(vencido.res.codigo, 401);
  assert.equal(vencido.res.datos.mensaje, 'Token expirado');
});

test('El middleware rechaza solicitudes sin token o con token inválido', () => {
  for (const authorization of [undefined, 'Bearer token-invalido']) {
    const { permitido, res } = comprobarAcceso(authorization);
    assert.equal(permitido, false);
    assert.equal(res.codigo, 401);
  }
});
