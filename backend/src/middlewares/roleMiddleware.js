
const User = require("../models/User");

function roleMiddleware(...rolesPermitidas) {
  return async (req, res, next) => {
    try {
      const usuario = await User.findById(req.userId);

      if (!usuario) {
        return res.status(401).json({
          mensagem: "Usuario nao encontrado",
        });
      }

      const role = usuario.role || "cliente";

      if (!rolesPermitidas.includes(role)) {
        return res.status(403).json({
          mensagem: "Acesso negado",
        });
      }

      req.userRole = role;
      next();
    } catch (erro) {
      return res.status(500).json({
        mensagem: "Erro ao verificar permissao",
      });
    }
  };
}

module.exports = roleMiddleware;
