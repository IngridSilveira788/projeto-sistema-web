const bcrypt = require("bcrypt");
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

// Consulta os dados do cliente autenticado.
async function consultarPerfil(req, res) {
  try {
    const usuario = await User.findById(req.userId).select(
      "name email role"
    );

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado",
      });
    }

    return res.json({
      usuario: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role || "cliente",
      },
    });
  } catch (erro) {
    console.error("Erro ao consultar perfil:", erro);

    return res.status(500).json({
      mensagem: "Erro ao consultar perfil",
    });
  }
}

// Atualiza nome e e-mail do cliente.
async function atualizarPerfil(req, res) {
  try {
    const { name, email } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        mensagem: "Nome e e-mail são obrigatórios",
      });
    }

    const nomeNormalizado = name.trim();
    const emailNormalizado = email.trim().toLowerCase();

    if (!emailValido(emailNormalizado)) {
      return res.status(400).json({
        mensagem: "Formato de e-mail inválido",
      });
    }

    const usuario = await User.findById(req.userId);

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado",
      });
    }

    const emailEmUso = await User.findOne({
      email: emailNormalizado,
      _id: { $ne: req.userId },
    });

    if (emailEmUso) {
      return res.status(400).json({
        mensagem: "Este e-mail já está cadastrado",
      });
    }

    usuario.name = nomeNormalizado;
    usuario.email = emailNormalizado;

    await usuario.save();

    return res.json({
      mensagem: "Perfil atualizado com sucesso",
      usuario: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role || "cliente",
      },
    });
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(400).json({
        mensagem: "Este e-mail já está cadastrado",
      });
    }

    console.error("Erro ao atualizar perfil:", erro);

    return res.status(500).json({
      mensagem: "Erro ao atualizar perfil",
    });
  }
}

// Altera a senha após conferir a senha atual.
async function alterarSenha(req, res) {
  try {
    const {
      senhaAtual,
      novaSenha,
      confirmarSenha,
    } = req.body || {};

    if (
      typeof senhaAtual !== "string" ||
      typeof novaSenha !== "string" ||
      typeof confirmarSenha !== "string" ||
      !senhaAtual ||
      !novaSenha ||
      !confirmarSenha
    ) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos de senha",
      });
    }

    if (!senhaValida(novaSenha)) {
      return res.status(400).json({
        mensagem:
          "A nova senha deve possuir pelo menos 8 caracteres, letras e números, com limite de 72 bytes.",
      });
    }

    if (novaSenha !== confirmarSenha) {
      return res.status(400).json({
        mensagem: "A confirmação da nova senha não corresponde",
      });
    }

    const usuario = await User.findById(req.userId);

    if (!usuario) {
      return res.status(404).json({
        mensagem: "Usuário não encontrado",
      });
    }

    const senhaAtualCorreta = await bcrypt.compare(
      senhaAtual,
      usuario.password
    );

    if (!senhaAtualCorreta) {
      return res.status(400).json({
        mensagem: "A senha atual está incorreta",
      });
    }

    if (senhaAtual === novaSenha) {
      return res.status(400).json({
        mensagem: "A nova senha deve ser diferente da senha atual",
      });
    }

    usuario.password = await bcrypt.hash(novaSenha, 10);

    await usuario.save();

    return res.json({
      mensagem: "Senha alterada com sucesso",
    });
  } catch (erro) {
    console.error("Erro ao alterar senha:", erro);

    return res.status(500).json({
      mensagem: "Erro ao alterar senha",
    });
  }
}

module.exports = {
  consultarPerfil,
  atualizarPerfil,
  alterarSenha,
};