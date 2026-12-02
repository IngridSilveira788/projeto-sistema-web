
const { test } = require("node:test");
const assert = require("node:assert/strict");

const User = require("../src/models/User");
const roleMiddleware = require("../src/middlewares/roleMiddleware");

async function verificarAcesso(t, usuario, esperado) {
  t.mock.method(User, "findById", async () => usuario);

  let status = 200;
  let autorizado = false;

  const req = {
    userId: "usuario-teste",
  };

  const res = {
    status(codigo) {
      status = codigo;
      return this;
    },
    json(dados) {
      return dados;
    },
  };

  await roleMiddleware("admin")(req, res, () => {
    autorizado = true;
  });

  assert.equal(status, esperado);
  assert.equal(autorizado, esperado === 200);
}

test("Permite acesso ao administrador", async (t) => {
  await verificarAcesso(t, { role: "admin" }, 200);
});

test("Bloqueia acesso do cliente", async (t) => {
  await verificarAcesso(t, { role: "cliente" }, 403);
});

test("Bloqueia usuario inexistente", async (t) => {
  await verificarAcesso(t, null, 401);
});

test("Usuario sem perfil recebe permissao de cliente", async (t) => {
  await verificarAcesso(t, {}, 403);
});

test("Retorna erro quando a consulta falha", async (t) => {
  t.mock.method(User, "findById", async () => {
    throw new Error("Falha no banco");
  });

  let status;

  const res = {
    status(codigo) {
      status = codigo;
      return this;
    },
    json(dados) {
      return dados;
    },
  };

  await roleMiddleware("admin")(
    { userId: "teste" },
    res,
    () => assert.fail("Acesso nao deveria ser permitido")
  );

  assert.equal(status, 500);
});
