
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const authMiddleware = require("../src/middlewares/authMiddleware");

const segredo = "chave-ficticia-exclusiva-para-testes-jwt";
const segredoAnterior = process.env.JWT_SECRET;

before(() => {
  process.env.JWT_SECRET = segredo;
});

after(() => {
  if (segredoAnterior === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = segredoAnterior;
  }
});

function executar(authorization) {
  const req = {
    headers: { authorization },
  };

  const res = {
    statusCode: 200,
    body: null,

    status(codigo) {
      this.statusCode = codigo;
      return this;
    },

    json(dados) {
      this.body = dados;
      return this;
    },
  };

  let autorizado = false;

  authMiddleware(req, res, () => {
    autorizado = true;
  });

  return { req, res, autorizado };
}

test("Bloqueia requisicao sem token", () => {
  const resultado = executar(undefined);

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Bloqueia token sem prefixo Bearer", () => {
  const resultado = executar("token-invalido");

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Bloqueia formato de autenticacao incorreto", () => {
  const resultado = executar("Basic token");

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Bloqueia token malformado", () => {
  const resultado = executar("Bearer token-invalido");

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Bloqueia token com assinatura incorreta", () => {
  const token = jwt.sign(
    { id: "usuario-teste" },
    "outra-chave-de-teste"
  );

  const resultado = executar(`Bearer ${token}`);

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Bloqueia token expirado", () => {
  const token = jwt.sign(
    { id: "usuario-teste" },
    segredo,
    { expiresIn: -1 }
  );

  const resultado = executar(`Bearer ${token}`);

  assert.equal(resultado.res.statusCode, 401);
  assert.equal(resultado.autorizado, false);
});

test("Autoriza requisicao com token valido", () => {
  const token = jwt.sign(
    { id: "usuario-teste" },
    segredo,
    { expiresIn: "1h" }
  );

  const resultado = executar(`Bearer ${token}`);

  assert.equal(resultado.autorizado, true);
  assert.equal(resultado.req.userId, "usuario-teste");
  assert.equal(resultado.res.statusCode, 200);
});
