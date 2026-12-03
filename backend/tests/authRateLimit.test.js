
const { test } = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const User = require("../src/models/User");
const authRoutes = require("../src/routes/authRoutes");

test("Bloqueia login apos cinco tentativas invalidas", async (t) => {
  t.mock.method(User, "findOne", async () => null);

  const app = express();

  app.use(express.json());
  app.use("/auth", authRoutes);

  const server = app.listen(0, "127.0.0.1");

  t.after(() => {
    return new Promise((resolve, reject) => {
      server.close((erro) => {
        if (erro) reject(erro);
        else resolve();
      });
    });
  });

  if (!server.listening) {
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
  }

  const porta = server.address().port;
  const url = `http://127.0.0.1:${porta}/auth/login`;

  async function tentarLogin() {
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "teste@example.com",
        password: "SenhaIncorreta123",
      }),
    });
  }

  for (let tentativa = 1; tentativa <= 5; tentativa++) {
    const resposta = await tentarLogin();

    assert.equal(resposta.status, 401);
    await resposta.json();
  }

  const respostaBloqueada = await tentarLogin();

  assert.equal(respostaBloqueada.status, 429);

  const dados = await respostaBloqueada.json();

  assert.match(dados.mensagem, /Muitas tentativas/);
});
