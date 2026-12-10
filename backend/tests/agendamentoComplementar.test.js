
const { test } = require("node:test");
const assert = require("node:assert/strict");

const Agendamento = require("../src/models/Agendamento");
const Servico = require("../src/models/Servico");

const {
  listarAgendamentos,
  buscarAgendamento,
  atualizarAgendamento,
  cancelarAgendamento,
  excluirAgendamento,
  consultarDisponibilidade,
} = require("../src/controllers/agendamentoController");

async function executar(controller, dados = {}) {
  const req = {
    userId: "cliente-teste",
    userRole: "cliente",
    params: { id: "agendamento-teste" },
    body: {},
    query: {},
    ...dados,
  };

  const res = {
    statusCode: 200,
    body: null,

    status(codigo) {
      this.statusCode = codigo;
      return this;
    },

    json(resposta) {
      this.body = resposta;
      return this;
    },
  };

  await controller(req, res);

  return res;
}

function simularConsulta(resultado) {
  return {
    populate() {
      return this;
    },

    then(resolve, reject) {
      return Promise.resolve(resultado).then(resolve, reject);
    },
  };
}

function criarAgendamentoTeste() {
  return {
    _id: "agendamento-teste",
    usuario: "cliente-teste",
    servico: "servico-teste",
    data: "2099-12-21",
    horario: "14:00",
    duracaoMinutos: 60,
    status: "agendado",
    save: async () => {},
    populate: async () => {},
  };
}

// LISTAGEM E PERMISSOES

test("Cliente lista somente seus agendamentos", async (t) => {
  const registros = [criarAgendamentoTeste()];

  const consulta = t.mock.method(
    Agendamento,
    "find",
    () => simularConsulta(registros)
  );

  const res = await executar(listarAgendamentos);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, registros);
  assert.deepEqual(consulta.mock.calls[0].arguments[0], {
    usuario: "cliente-teste",
  });
});

test("Administrador lista todos os agendamentos", async (t) => {
  const consulta = t.mock.method(
    Agendamento,
    "find",
    () => simularConsulta([])
  );

  const res = await executar(listarAgendamentos, {
    userRole: "admin",
  });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(consulta.mock.calls[0].arguments[0], {});
});

test("Cliente nao acessa agendamento de terceiros", async (t) => {
  const consulta = t.mock.method(
    Agendamento,
    "findOne",
    () => simularConsulta(null)
  );

  const res = await executar(buscarAgendamento);

  assert.equal(res.statusCode, 404);
  assert.deepEqual(consulta.mock.calls[0].arguments[0], {
    _id: "agendamento-teste",
    usuario: "cliente-teste",
  });
});

// CANCELAMENTO

test("Cancela agendamento existente", async (t) => {
  const agendamento = criarAgendamentoTeste();

  t.mock.method(
    Agendamento,
    "findOne",
    async () => agendamento
  );

  const salvar = t.mock.method(
    agendamento,
    "save",
    async () => {}
  );

  const res = await executar(cancelarAgendamento);

  assert.equal(res.statusCode, 200);
  assert.equal(agendamento.status, "cancelado");
  assert.equal(salvar.mock.callCount(), 1);
});

test("Bloqueia cancelamento repetido", async (t) => {
  const agendamento = criarAgendamentoTeste();
  agendamento.status = "cancelado";

  t.mock.method(
    Agendamento,
    "findOne",
    async () => agendamento
  );

  const salvar = t.mock.method(
    agendamento,
    "save",
    async () => {}
  );

  const res = await executar(cancelarAgendamento);

  assert.equal(res.statusCode, 400);
  assert.equal(salvar.mock.callCount(), 0);
});

test("Retorna 404 ao cancelar agendamento inexistente", async (t) => {
  t.mock.method(
    Agendamento,
    "findOne",
    async () => null
  );

  const res = await executar(cancelarAgendamento);

  assert.equal(res.statusCode, 404);
});

// EXCLUSAO

test("Cliente exclui somente agendamento proprio", async (t) => {
  const consulta = t.mock.method(
    Agendamento,
    "findOneAndDelete",
    async () => criarAgendamentoTeste()
  );

  const res = await executar(excluirAgendamento);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(consulta.mock.calls[0].arguments[0], {
    _id: "agendamento-teste",
    usuario: "cliente-teste",
  });
});

test("Retorna 404 ao excluir agendamento inexistente", async (t) => {
  t.mock.method(
    Agendamento,
    "findOneAndDelete",
    async () => null
  );

  const res = await executar(excluirAgendamento);

  assert.equal(res.statusCode, 404);
});

// REAGENDAMENTO

test("Bloqueia atualizacao de agendamento cancelado", async (t) => {
  const agendamento = criarAgendamentoTeste();
  agendamento.status = "cancelado";

  t.mock.method(
    Agendamento,
    "findOne",
    async () => agendamento
  );

  const res = await executar(atualizarAgendamento, {
    body: { horario: "15:00" },
  });

  assert.equal(res.statusCode, 400);
});

test("Reagenda atendimento para horario disponivel", async (t) => {
  const agendamento = criarAgendamentoTeste();

  t.mock.method(
    Agendamento,
    "findOne",
    async () => agendamento
  );

  const consulta = t.mock.method(
    Agendamento,
    "find",
    async () => []
  );

  const salvar = t.mock.method(
    agendamento,
    "save",
    async () => {}
  );

  const res = await executar(atualizarAgendamento, {
    body: { horario: "15:00" },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(agendamento.horario, "15:00");
  assert.equal(salvar.mock.callCount(), 1);

  assert.deepEqual(
    consulta.mock.calls[0].arguments[0]._id,
    { $ne: "agendamento-teste" }
  );
});

test("Bloqueia reagendamento com sobreposicao", async (t) => {
  t.mock.method(
    Agendamento,
    "findOne",
    async () => criarAgendamentoTeste()
  );

  t.mock.method(Agendamento, "find", async () => [
    {
      horario: "15:30",
      duracaoMinutos: 60,
    },
  ]);

  const res = await executar(atualizarAgendamento, {
    body: { horario: "15:00" },
  });

  assert.equal(res.statusCode, 409);
});

// DISPONIBILIDADE

test("Bloqueia consulta sem data e servico", async () => {
  const res = await executar(consultarDisponibilidade);

  assert.equal(res.statusCode, 400);
});

test("Bloqueia consulta com data invalida", async () => {
  const res = await executar(consultarDisponibilidade, {
    query: {
      data: "2099-02-30",
      servico: "servico-teste",
    },
  });

  assert.equal(res.statusCode, 400);
});

test("Retorna 404 na consulta de servico inexistente", async (t) => {
  t.mock.method(Servico, "findById", async () => null);

  const res = await executar(consultarDisponibilidade, {
    query: {
      data: "2099-12-21",
      servico: "servico-teste",
    },
  });

  assert.equal(res.statusCode, 404);
});

test("Separa horarios disponiveis e ocupados corretamente", async (t) => {
  t.mock.method(Servico, "findById", async () => ({
    _id: "servico-teste",
    nome: "Manicure",
    duracaoMinutos: 60,
  }));

  t.mock.method(Agendamento, "find", async () => [
    {
      horario: "10:00",
      duracaoMinutos: 60,
    },
  ]);

  const res = await executar(consultarDisponibilidade, {
    query: {
      data: "2099-12-21",
      servico: "servico-teste",
    },
  });

  assert.equal(res.statusCode, 200);

  assert.equal(res.body.horariosOcupados.includes("10:00"), true);
  assert.equal(res.body.horariosOcupados.includes("09:30"), true);
  assert.equal(res.body.horariosDisponiveis.includes("09:00"), true);
  assert.equal(res.body.horariosDisponiveis.includes("11:00"), true);
  assert.equal(res.body.horariosDisponiveis.includes("16:00"), true);
  assert.equal(res.body.horariosDisponiveis.includes("16:15"), false);

  assert.equal(res.body.horariosDisponiveis.length, 26);
  assert.equal(res.body.horariosOcupados.length, 7);
});
