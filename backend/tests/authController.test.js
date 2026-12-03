
const { test } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const User = require("../src/models/User");

const {
  register,
  login,
} = require("../src/controllers/authController");

async function executar(controller, body) {
  let status = 200;
  let dados;

  const req = { body };

  const res = {
    status(codigo) {
      status = codigo;
      return this;
    },
    json(resposta) {
      dados = resposta;
      return this;
    },
  };

  await controller(req, res);

  return { status, dados };
}

test("Bloqueia cadastro sem campos obrigatorios", async () => {
  const resultado = await executar(register, {});

  assert.equal(resultado.status, 400);
});

test("Bloqueia cadastro com email invalido", async () => {
  const resultado = await executar(register, {
    name: "Usuario Teste",
    email: "email-invalido",
    password: "Senha123",
  });

  assert.equal(resultado.status, 400);
  assert.equal(
    resultado.dados.mensagem,
    "Formato de e-mail inválido"
  );
});

test("Bloqueia cadastro com senha fraca", async () => {
  const resultado = await executar(register, {
    name: "Usuario Teste",
    email: "teste@example.com",
    password: "123",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia senha acima de 72 bytes", async () => {
  const resultado = await executar(register, {
    name: "Usuario Teste",
    email: "teste@example.com",
    password: "A1".repeat(40),
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia email duplicado", async (t) => {
  t.mock.method(User, "findOne", async () => ({
    email: "teste@example.com",
  }));

  const resultado = await executar(register, {
    name: "Usuario Teste",
    email: "teste@example.com",
    password: "Senha123",
  });

  assert.equal(resultado.status, 400);
  assert.equal(
    resultado.dados.mensagem,
    "E-mail já cadastrado"
  );
});

test("Normaliza email antes do cadastro", async (t) => {
  let emailConsultado;

  t.mock.method(User, "findOne", async (filtro) => {
    emailConsultado = filtro.email;
    return null;
  });

  t.mock.method(bcrypt, "hash", async () => "hash-teste");

  t.mock.method(User, "create", async (dados) => ({
    _id: "usuario-teste",
    ...dados,
  }));

  const resultado = await executar(register, {
    name: " Usuario Teste ",
    email: " TESTE@EXAMPLE.COM ",
    password: "Senha123",
  });

  assert.equal(resultado.status, 201);
  assert.equal(emailConsultado, "teste@example.com");
  assert.equal(
    resultado.dados.usuario.email,
    "teste@example.com"
  );
});

test("Cadastro publico nao permite perfil admin", async (t) => {
  t.mock.method(User, "findOne", async () => null);

  t.mock.method(bcrypt, "hash", async () => "hash-teste");

  t.mock.method(User, "create", async (dados) => ({
    _id: "usuario-teste",
    ...dados,
  }));

  const resultado = await executar(register, {
    name: "Usuario Teste",
    email: "teste@example.com",
    password: "Senha123",
    role: "admin",
  });

  assert.equal(resultado.status, 201);
  assert.equal(resultado.dados.usuario.role, "cliente");
});

test("Bloqueia login sem credenciais", async () => {
  const resultado = await executar(login, {});

  assert.equal(resultado.status, 400);
});

test("Bloqueia login com email invalido", async () => {
  const resultado = await executar(login, {
    email: "email-invalido",
    password: "Senha123",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia login de usuario inexistente", async (t) => {
  t.mock.method(User, "findOne", async () => null);

  const resultado = await executar(login, {
    email: "teste@example.com",
    password: "Senha123",
  });

  assert.equal(resultado.status, 401);
});

test("Bloqueia login com senha incorreta", async (t) => {
  t.mock.method(User, "findOne", async () => ({
    email: "teste@example.com",
    password: "hash-teste",
  }));

  t.mock.method(bcrypt, "compare", async () => false);

  const resultado = await executar(login, {
    email: "teste@example.com",
    password: "SenhaIncorreta123",
  });

  assert.equal(resultado.status, 401);
});
