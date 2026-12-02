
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

router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  criarServico
);

router.get("/", authMiddleware, listarServicos);

router.get("/:id", authMiddleware, buscarServico);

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
