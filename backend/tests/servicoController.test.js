
const { test } = require("node:test");
const assert = require("node:assert/strict");

const Servico = require("../src/models/Servico");

const {
  criarServico,
  listarServicos,
  buscarServico,
  atualizarServico,
  excluirServico,
} = require("../src/controllers/servicoController");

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

test("Bloqueia cadastro de servico sem nome", async () => {
  const req = { body: { preco: 50 } };
  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Bloqueia cadastro de servico sem preco", async () => {
  const req = { body: { nome: "Manicure" } };
  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Bloqueia duracao inferior a 15 minutos", async () => {
  const req = {
    body: {
      nome: "Manicure",
      preco: 50,
      duracaoMinutos: 10,
    },
  };

  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Bloqueia duracao superior a 480 minutos", async () => {
  const req = {
    body: {
      nome: "Manicure",
      preco: 50,
      duracaoMinutos: 481,
    },
  };

  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Bloqueia duracao fracionada", async () => {
  const req = {
    body: {
      nome: "Manicure",
      preco: 50,
      duracaoMinutos: 30.5,
    },
  };

  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Cria servico valido com duracao padrao", async (t) => {
  t.mock.method(Servico, "create", async (dados) => {
    assert.equal(dados.duracaoMinutos, 60);
    return { _id: "123", ...dados };
  });

  const req = {
    body: {
      nome: "Manicure",
      preco: 50,
    },
  };

  const res = criarResposta();

  await criarServico(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.nome, "Manicure");
  assert.equal(res.body.duracaoMinutos, 60);
});

test("Lista servicos cadastrados", async (t) => {
  const servicos = [
    { nome: "Manicure", preco: 50 },
    { nome: "Pedicure", preco: 60 },
  ];

  t.mock.method(Servico, "find", async () => servicos);

  const res = criarResposta();

  await listarServicos({}, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, servicos);
});

test("Retorna erro quando a listagem falha", async (t) => {
  t.mock.method(Servico, "find", async () => {
    throw new Error("Falha interna");
  });

  const res = criarResposta();

  await listarServicos({}, res);

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.erro, undefined);
});

test("Busca servico existente", async (t) => {
  const servico = { _id: "123", nome: "Manicure" };

  t.mock.method(Servico, "findById", async () => servico);

  const res = criarResposta();

  await buscarServico({ params: { id: "123" } }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, servico);
});

test("Retorna 404 para servico inexistente", async (t) => {
  t.mock.method(Servico, "findById", async () => null);

  const res = criarResposta();

  await buscarServico({ params: { id: "123" } }, res);

  assert.equal(res.statusCode, 404);
});

test("Atualiza servico com dados validos", async (t) => {
  t.mock.method(
    Servico,
    "findByIdAndUpdate",
    async (id, dados, opcoes) => {
      assert.equal(id, "123");
      assert.equal(opcoes.runValidators, true);
      assert.equal(opcoes.new, true);
      assert.equal(dados.campoExtra, undefined);

      return { _id: id, ...dados };
    }
  );

  const req = {
    params: { id: "123" },
    body: {
      preco: 70,
      duracaoMinutos: 45,
      campoExtra: "ignorado",
    },
  };

  const res = criarResposta();

  await atualizarServico(req, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.preco, 70);
  assert.equal(res.body.duracaoMinutos, 45);
});

test("Bloqueia atualizacao com duracao invalida", async () => {
  const req = {
    params: { id: "123" },
    body: { duracaoMinutos: 5 },
  };

  const res = criarResposta();

  await atualizarServico(req, res);

  assert.equal(res.statusCode, 400);
});

test("Retorna 404 ao atualizar servico inexistente", async (t) => {
  t.mock.method(
    Servico,
    "findByIdAndUpdate",
    async () => null
  );

  const req = {
    params: { id: "123" },
    body: { preco: 80 },
  };

  const res = criarResposta();

  await atualizarServico(req, res);

  assert.equal(res.statusCode, 404);
});

test("Exclui servico existente", async (t) => {
  t.mock.method(
    Servico,
    "findByIdAndDelete",
    async () => ({ _id: "123" })
  );

  const res = criarResposta();

  await excluirServico({ params: { id: "123" } }, res);

  assert.equal(res.statusCode, 200);
  assert.equal(
    res.body.mensagem,
    "Serviço excluído com sucesso"
  );
});

test("Retorna 404 ao excluir servico inexistente", async (t) => {
  t.mock.method(
    Servico,
    "findByIdAndDelete",
    async () => null
  );

  const res = criarResposta();

  await excluirServico({ params: { id: "123" } }, res);

  assert.equal(res.statusCode, 404);
});
