
const { test } = require("node:test");
const assert = require("node:assert/strict");

const Agendamento = require("../src/models/Agendamento");
const Servico = require("../src/models/Servico");

const {
  criarAgendamento,
  atualizarAgendamento,
} = require("../src/controllers/agendamentoController");

async function executar(controller, body) {
  let status = 200;
  let dados;

  const req = {
    body,
    userId: "usuario-teste",
    userRole: "cliente",
    params: { id: "agendamento-teste" },
  };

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

const agendamentoValido = {
  servico: "servico-teste",
  data: "2099-12-21",
  horario: "14:00",
};

test("Bloqueia agendamento sem campos obrigatorios", async () => {
  const resultado = await executar(criarAgendamento, {});

  assert.equal(resultado.status, 400);
});

test("Bloqueia agendamento com data invalida", async () => {
  const resultado = await executar(criarAgendamento, {
    ...agendamentoValido,
    data: "2099-02-30",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia agendamento com horario invalido", async () => {
  const resultado = await executar(criarAgendamento, {
    ...agendamentoValido,
    horario: "25:00",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia agendamento em data passada", async () => {
  const resultado = await executar(criarAgendamento, {
    ...agendamentoValido,
    data: "2020-01-01",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia agendamento com servico inexistente", async (t) => {
  t.mock.method(Servico, "findById", async () => null);

  const resultado = await executar(
    criarAgendamento,
    agendamentoValido
  );

  assert.equal(resultado.status, 404);
});

test("Bloqueia horario ocupado", async (t) => {
  t.mock.method(Servico, "findById", async () => ({
    _id: "servico-teste",
  }));

  t.mock.method(Agendamento, "find", async () => [
  {
    horario: "14:00",
    duracaoMinutos: 60,
  },
  ]);

  const resultado = await executar(
    criarAgendamento,
    agendamentoValido
  );

  assert.equal(resultado.status, 409);
});

test("Cria agendamento valido", async (t) => {
  t.mock.method(Servico, "findById", async () => ({
    _id: "servico-teste",
  }));

  t.mock.method(Agendamento, "find", async () => []);

  t.mock.method(Agendamento, "create", async (dados) => ({
    _id: "novo-agendamento",
    ...dados,
  }));

  const resultado = await executar(
    criarAgendamento,
    agendamentoValido
  );

  

  assert.equal(resultado.status, 201);
  assert.equal(resultado.dados.usuario, "usuario-teste");
});

test("Retorna 409 em conflito simultaneo", async (t) => {
  t.mock.method(Servico, "findById", async () => ({
    _id: "servico-teste",
  }));

  t.mock.method(Agendamento, "find", async () => []);

  t.mock.method(Agendamento, "create", async () => {
    const erro = new Error("Horario duplicado");
    erro.code = 11000;
    throw erro;
  });

  const resultado = await executar(
    criarAgendamento,
    agendamentoValido
  );

  assert.equal(resultado.status, 409);
});

test("Bloqueia atualizacao para data passada", async (t) => {
  t.mock.method(Agendamento, "findOne", async () => ({
    ...agendamentoValido,
    status: "agendado",
  }));

  const resultado = await executar(atualizarAgendamento, {
    data: "2020-01-01",
  });

  assert.equal(resultado.status, 400);
});

test("Bloqueia atualizacao para horario invalido", async (t) => {
  t.mock.method(Agendamento, "findOne", async () => ({
    ...agendamentoValido,
    status: "agendado",
  }));

  const resultado = await executar(atualizarAgendamento, {
    horario: "25:00",
  });

  assert.equal(resultado.status, 400);
});
