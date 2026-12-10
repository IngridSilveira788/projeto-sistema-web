
const { test } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const User = require("../src/models/User");

const {
  consultarPerfil,
  atualizarPerfil,
  alterarSenha,
} = require("../src/controllers/perfilController");

function criarResposta() {
  return {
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
}

function criarUsuario() {
  return {
    _id: "123",
    name: "Cliente Teste",
    email: "cliente@email.com",
    password: "hash-teste",
    role: "cliente",
    save: async () => {},
  };
}

function dadosSenha() {
  return {
    senhaAtual: "Senha123",
    novaSenha: "NovaSenha456",
    confirmarSenha: "NovaSenha456",
  };
}

// CONSULTA DE PERFIL

test("Consulta perfil do cliente autenticado", async (t) => {
  const usuario = criarUsuario();

  const consulta = t.mock.method(User, "findById", () => ({
    select: async () => usuario,
  }));

  const res = criarResposta();

  await consultarPerfil({ userId: "123" }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.usuario.name, usuario.name);
  assert.equal(res.body.usuario.email, usuario.email);
  assert.equal(res.body.usuario.password, undefined);
  assert.equal(consulta.mock.calls[0].arguments[0], "123");
});

test("Retorna 404 ao consultar usuario inexistente", async (t) => {
  t.mock.method(User, "findById", () => ({
    select: async () => null,
  }));

  const res = criarResposta();

  await consultarPerfil({ userId: "123" }, res);

  assert.equal(res.statusCode, 404);
});

// ATUALIZACAO DE PERFIL

test("Bloqueia atualizacao sem campos obrigatorios", async () => {
  const res = criarResposta();

  await atualizarPerfil(
    { userId: "123", body: {} },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia atualizacao com email invalido", async () => {
  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "Cliente Teste",
        email: "email-invalido",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia atualizacao de usuario inexistente", async (t) => {
  t.mock.method(User, "findById", async () => null);

  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "Cliente Teste",
        email: "cliente@email.com",
      },
    },
    res
  );

  assert.equal(res.statusCode, 404);
});

test("Bloqueia atualizacao com email duplicado", async (t) => {
  t.mock.method(User, "findById", async () => criarUsuario());
  t.mock.method(User, "findOne", async () => ({
    _id: "456",
  }));

  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "Cliente Teste",
        email: "outro@email.com",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Atualiza e normaliza nome e email", async (t) => {
  const usuario = criarUsuario();

  t.mock.method(User, "findById", async () => usuario);
  const consulta = t.mock.method(User, "findOne", async () => null);
  const salvar = t.mock.method(usuario, "save", async () => {});

  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "  Novo Nome  ",
        email: "  NOVO@EMAIL.COM  ",
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(usuario.name, "Novo Nome");
  assert.equal(usuario.email, "novo@email.com");
  assert.equal(salvar.mock.callCount(), 1);

  assert.deepEqual(consulta.mock.calls[0].arguments[0], {
    email: "novo@email.com",
    _id: { $ne: "123" },
  });
});

test("Atualizacao de perfil nao permite alterar permissao", async (t) => {
  const usuario = criarUsuario();

  t.mock.method(User, "findById", async () => usuario);
  t.mock.method(User, "findOne", async () => null);

  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "Cliente Teste",
        email: "cliente@email.com",
        role: "admin",
      },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(usuario.role, "cliente");
});

test("Trata conflito simultaneo de email duplicado", async (t) => {
  const usuario = criarUsuario();

  usuario.save = async () => {
    const erro = new Error("Email duplicado");
    erro.code = 11000;
    throw erro;
  };

  t.mock.method(User, "findById", async () => usuario);
  t.mock.method(User, "findOne", async () => null);

  const res = criarResposta();

  await atualizarPerfil(
    {
      userId: "123",
      body: {
        name: "Cliente Teste",
        email: "novo@email.com",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

// ALTERACAO DE SENHA

test("Bloqueia alteracao sem campos de senha", async () => {
  const res = criarResposta();

  await alterarSenha(
    { userId: "123", body: {} },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia nova senha fraca", async () => {
  const res = criarResposta();

  await alterarSenha(
    {
      userId: "123",
      body: {
        senhaAtual: "Senha123",
        novaSenha: "123",
        confirmarSenha: "123",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia nova senha acima de 72 bytes", async () => {
  const senha = "A1".repeat(37);
  const res = criarResposta();

  await alterarSenha(
    {
      userId: "123",
      body: {
        senhaAtual: "Senha123",
        novaSenha: senha,
        confirmarSenha: senha,
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia confirmacao de senha diferente", async () => {
  const res = criarResposta();

  await alterarSenha(
    {
      userId: "123",
      body: {
        ...dadosSenha(),
        confirmarSenha: "OutraSenha123",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia alteracao de senha de usuario inexistente", async (t) => {
  t.mock.method(User, "findById", async () => null);

  const res = criarResposta();

  await alterarSenha(
    { userId: "123", body: dadosSenha() },
    res
  );

  assert.equal(res.statusCode, 404);
});

test("Bloqueia alteracao com senha atual incorreta", async (t) => {
  t.mock.method(User, "findById", async () => criarUsuario());
  t.mock.method(bcrypt, "compare", async () => false);

  const res = criarResposta();

  await alterarSenha(
    { userId: "123", body: dadosSenha() },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Bloqueia nova senha igual a senha atual", async (t) => {
  t.mock.method(User, "findById", async () => criarUsuario());
  t.mock.method(bcrypt, "compare", async () => true);

  const res = criarResposta();

  await alterarSenha(
    {
      userId: "123",
      body: {
        senhaAtual: "Senha123",
        novaSenha: "Senha123",
        confirmarSenha: "Senha123",
      },
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

test("Altera senha e armazena hash corretamente", async (t) => {
  const usuario = criarUsuario();
  usuario.password = await bcrypt.hash("Senha123", 10);

  t.mock.method(User, "findById", async () => usuario);

  const salvar = t.mock.method(usuario, "save", async () => {});
  const res = criarResposta();

  await alterarSenha(
    { userId: "123", body: dadosSenha() },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(salvar.mock.callCount(), 1);
  assert.notEqual(usuario.password, "NovaSenha456");
  assert.equal(
    await bcrypt.compare("NovaSenha456", usuario.password),
    true
  );
  assert.equal(
    await bcrypt.compare("Senha123", usuario.password),
    false
  );
  assert.equal(res.body.password, undefined);
});
