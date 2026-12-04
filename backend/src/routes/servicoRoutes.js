
const express = require("express");

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const {
  criarServico,
  listarServicos,
  buscarServico,
  atualizarServico,
  excluirServico,
} = require("../controllers/servicoController");

const router = express.Router();

// Apenas administradores podem cadastrar serviços.
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  criarServico
);

// Consultas públicas para permitir visualizar os serviços na página inicial.
router.get("/", listarServicos);
router.get("/:id", buscarServico);

// Apenas administradores podem alterar ou excluir serviços.
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  atualizarServico
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  excluirServico
);

module.exports = router;
