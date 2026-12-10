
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
  consultarDisponibilidade,
} = require("../controllers/agendamentoController");

const router = express.Router();

// Consulta pública dos horários disponíveis.
// Deve ficar antes da rota /:id.
router.get("/disponibilidade", consultarDisponibilidade);

router.post(
  "/",
  authMiddleware,
  roleMiddleware("cliente"),
  criarAgendamento
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  listarAgendamentos
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  buscarAgendamento
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  atualizarAgendamento
);

router.patch(
  "/:id/cancelar",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  cancelarAgendamento
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "cliente"),
  excluirAgendamento
);

module.exports = router;
