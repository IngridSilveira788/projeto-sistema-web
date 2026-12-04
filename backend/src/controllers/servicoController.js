
const Servico = require("../models/Servico");

function duracaoValida(duracao) {
  return (
    Number.isInteger(duracao) &&
    duracao >= 15 &&
    duracao <= 480
  );
}

async function criarServico(req, res) {
  try {
    const { nome, descricao, preco } = req.body || {};
    const duracaoMinutos = req.body?.duracaoMinutos ?? 60;

    if (!nome || preco === undefined) {
      return res.status(400).json({
        mensagem: "Nome e preço são obrigatórios",
      });
    }

    if (!duracaoValida(duracaoMinutos)) {
      return res.status(400).json({
        mensagem: "A duração deve ser um número inteiro entre 15 e 480 minutos",
      });
    }

    const servico = await Servico.create({
      nome,
      descricao,
      preco,
      duracaoMinutos,
    });

    return res.status(201).json(servico);
  } catch (erro) {
    return res.status(400).json({
      mensagem: "Erro ao criar serviço",
    });
  }
}

async function listarServicos(req, res) {
  try {
    const servicos = await Servico.find();

    return res.json(servicos);
  } catch (erro) {
    return res.status(500).json({
      mensagem: "Erro ao listar serviços",
    });
  }
}

async function buscarServico(req, res) {
  try {
    const servico = await Servico.findById(req.params.id);

    if (!servico) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado",
      });
    }

    return res.json(servico);
  } catch (erro) {
    return res.status(400).json({
      mensagem: "ID inválido",
    });
  }
}

async function atualizarServico(req, res) {
  try {
    const body = req.body || {};
    const atualizacao = {};

    if (Object.hasOwn(body, "nome")) {
      atualizacao.nome = body.nome;
    }

    if (Object.hasOwn(body, "descricao")) {
      atualizacao.descricao = body.descricao;
    }

    if (Object.hasOwn(body, "preco")) {
      atualizacao.preco = body.preco;
    }

    if (Object.hasOwn(body, "duracaoMinutos")) {
      if (!duracaoValida(body.duracaoMinutos)) {
        return res.status(400).json({
          mensagem: "A duração deve ser um número inteiro entre 15 e 480 minutos",
        });
      }

      atualizacao.duracaoMinutos = body.duracaoMinutos;
    }

    const servico = await Servico.findByIdAndUpdate(
      req.params.id,
      atualizacao,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!servico) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado",
      });
    }

    return res.json(servico);
  } catch (erro) {
    return res.status(400).json({
      mensagem: "Erro ao atualizar serviço",
    });
  }
}

async function excluirServico(req, res) {
  try {
    const servico = await Servico.findByIdAndDelete(req.params.id);

    if (!servico) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado",
      });
    }

    return res.json({
      mensagem: "Serviço excluído com sucesso",
    });
  } catch (erro) {
    return res.status(400).json({
      mensagem: "ID inválido",
    });
  }
}

module.exports = {
  criarServico,
  listarServicos,
  buscarServico,
  atualizarServico,
  excluirServico,
};
