const express = require("express");

const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const {
  consultarPerfil,
  atualizarPerfil,
  alterarSenha,
} = require("../controllers/perfilController");

const router = express.Router();

// Todas as rotas exigem autenticação e perfil de cliente.
router.use(authMiddleware, roleMiddleware("cliente"));

router.get("/", consultarPerfil);
router.put("/", atualizarPerfil);
router.patch("/senha", alterarSenha);

module.exports = router;