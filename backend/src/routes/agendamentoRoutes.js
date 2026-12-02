
const express = require("express");

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const {
  criarAgendamento,
  listarAgendamentos,
  buscarAgendamento,
  atualizarAgendamento,
  cancelarAgendamento,
  excluirAgendamento,
} = require("../controllers/agendamentoController");

const router = express.Router();

// Clientes podem criar seus próprios agendamentos.
router.post(
  "/",
  authMiddleware,
  roleMiddleware("cliente"),
  criarAgendamento
);

// Clientes e administradores podem listar.
// O controller diferencia os registros por perfil.
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  listarAgendamentos
);

// Consulta individual.
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  buscarAgendamento
);

// Atualização.
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  atualizarAgendamento
);

// Cancelamento.
router.patch(
  "/:id/cancelar",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  cancelarAgendamento
);

// Exclusão.
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  excluirAgendamento
);

module.exports = router;
