
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const perfilRoutes = require("./routes/perfilRoutes");

require("dotenv").config();


const variaveisObrigatorias = [
  "MONGODB_URI",
  "JWT_SECRET",
];

const variaveisAusentes = variaveisObrigatorias.filter(
  (variavel) => !process.env[variavel]?.trim()
);

if (variaveisAusentes.length > 0) {
  console.error(
    `Variáveis de ambiente obrigatórias ausentes: ${variaveisAusentes.join(", ")}`
  );

  process.exit(1);
}


const authRoutes = require("./routes/authRoutes");
const servicoRoutes = require("./routes/servicoRoutes");
const agendamentoRoutes = require("./routes/agendamentoRoutes");

const app = express();

const origensPermitidas = (
  process.env.CORS_ORIGINS || "http://localhost:5175"
)
  .split(",")
  .map((origem) => origem.trim())
  .filter(Boolean);

// Middlewares
app.use(
  cors({
    origin(origem, callback) {
      callback(
        null,
        !origem || origensPermitidas.includes(origem)
      );
    },
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/servicos", servicoRoutes);
app.use("/api/agendamentos", agendamentoRoutes);
app.use("/api/perfil", perfilRoutes);

// Rota inicial
app.get("/", (req, res) => {
  res.json({
    mensagem:
      "API do Sistema de Agenda de Serviços funcionando!",
  });
});

// Conexão com MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB conectado com sucesso!");

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(
        `Servidor rodando em http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error("Erro ao conectar ao MongoDB:", error);
  });
