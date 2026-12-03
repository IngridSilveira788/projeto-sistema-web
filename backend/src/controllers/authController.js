
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function senhaValida(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72 &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        mensagem: "Nome, e-mail e senha são obrigatórios",
      });
    }

    const nomeNormalizado = name.trim();
    const emailNormalizado = email.trim().toLowerCase();

    if (!emailValido(emailNormalizado)) {
      return res.status(400).json({
        mensagem: "Formato de e-mail inválido",
      });
    }

    if (!senhaValida(password)) {
      return res.status(400).json({
        mensagem:
          "A senha deve possuir pelo menos 8 caracteres, letras e números, com limite de 72 bytes.",
      });
    }

    const usuarioExistente = await User.findOne({
      email: emailNormalizado,
    });

    if (usuarioExistente) {
      return res.status(400).json({
        mensagem: "E-mail já cadastrado",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const usuario = await User.create({
      name: nomeNormalizado,
      email: emailNormalizado,
      password: passwordHash,
      role: "cliente",
    });

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso",
      usuario: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role,
      },
    });
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(400).json({
        mensagem: "E-mail já cadastrado",
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar usuário",
      
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        mensagem: "E-mail e senha são obrigatórios",
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    if (!emailValido(emailNormalizado)) {
      return res.status(400).json({
        mensagem: "Formato de e-mail inválido",
      });
    }

    const usuario = await User.findOne({
      email: emailNormalizado,
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos",
      });
    }

    const senhaCorreta = await bcrypt.compare(
      password,
      usuario.password
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos",
      });
    }

    const role = usuario.role || "cliente";

    const token = jwt.sign(
      {
        id: usuario._id,
        role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role,
      },
    });
  } catch (erro) {
    return res.status(500).json({
      mensagem: "Erro ao realizar login",
      
    });
  }
}

module.exports = {
  register,
  login,
};
