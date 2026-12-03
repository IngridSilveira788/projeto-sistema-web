
const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
  register,
  login,
} = require("../controllers/authController");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    mensagem:
      "Muitas tentativas de login. Tente novamente em 15 minutos.",
  },
});

router.post("/register", register);
router.post("/login", loginLimiter, login);

module.exports = router;
