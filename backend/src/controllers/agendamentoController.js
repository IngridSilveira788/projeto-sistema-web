const {
  validarData,
  validarHorario,
  agendamentoNoPassado,
} = require("../utils/validarAgendamento");
const Agendamento = require("../models/Agendamento");
const Servico = require("../models/Servico");

// Define quais agendamentos o usuário pode acessar.
function filtroPorPermissao(req, id = null) {
  const filtro = {};

  if (id) {
    filtro._id = id;
  }

  // Administradores podem acessar todos os registros.
  if (req.userRole !== "admin") {
    filtro.usuario = req.userId;
  }

  return filtro;
}


async function criarAgendamento(req, res) {
  try {
    const { servico, data, horario } = req.body || {};

    if (!servico || !data || !horario) {
      return res.status(400).json({
        mensagem: "Serviço, data e horário são obrigatórios",
      });
    }

    if (!validarData(data)) {
      return res.status(400).json({
        mensagem: "Data inválida. Utilize o formato AAAA-MM-DD",
      });
    }

    if (!validarHorario(horario)) {
      return res.status(400).json({
        mensagem: "Horário inválido. Utilize o formato HH:mm",
      });
    }

    if (agendamentoNoPassado(data, horario)) {
      return res.status(400).json({
        mensagem: "Não é possível realizar agendamentos no passado",
      });
    }

    const servicoExiste = await Servico.findById(servico);

    if (!servicoExiste) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado",
      });
    }

    const conflito = await Agendamento.findOne({
      data,
      horario,
      status: { $ne: "cancelado" },
    });

    if (conflito) {
      return res.status(409).json({
        mensagem: "Este horário já está ocupado",
      });
    }

    const agendamento = await Agendamento.create({
      usuario: req.userId,
      servico,
      data,
      horario,
      
    });

    return res.status(201).json(agendamento);

    } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({
        mensagem: "Este horário já está ocupado",
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao criar agendamento",
      
    });
  }
}


async function listarAgendamentos(req, res) {
  try {
    const agendamentos = await Agendamento.find(
      filtroPorPermissao(req)
    )
      .populate("servico")
      .populate("usuario", "name email");

    return res.json(agendamentos);
  } catch (erro) {
    return res.status(500).json({
      mensagem: "Erro ao listar agendamentos",
    });
  }
}

async function buscarAgendamento(req, res) {
  try {
    const agendamento = await Agendamento.findOne(
      filtroPorPermissao(req, req.params.id)
    )
      .populate("servico")
      .populate("usuario", "name email");

    if (!agendamento) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado",
      });
    }

    return res.json(agendamento);
  } catch (erro) {
    return res.status(400).json({
      mensagem: "ID inválido",
    });
  }
}

async function atualizarAgendamento(req, res) {
  try {
    const agendamento = await Agendamento.findOne(
      filtroPorPermissao(req, req.params.id)
    );

    if (!agendamento) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado",
      });
    }

    if (agendamento.status === "cancelado") {
      return res.status(400).json({
        mensagem: "Não é possível atualizar um agendamento cancelado",
      });
    }

    
    const body = req.body || {};

    const novaData = Object.hasOwn(body, "data")
      ? body.data
      : agendamento.data;

    const novoHorario = Object.hasOwn(body, "horario")
      ? body.horario
      : agendamento.horario;

    if (!validarData(novaData)) {
      return res.status(400).json({
        mensagem: "Data inválida. Utilize o formato AAAA-MM-DD",
      });
    }

    if (!validarHorario(novoHorario)) {
      return res.status(400).json({
        mensagem: "Horário inválido. Utilize o formato HH:mm",
      });
    }

    if (agendamentoNoPassado(novaData, novoHorario)) {
      return res.status(400).json({
        mensagem: "Não é possível atualizar para uma data ou horário passado",
      });
    }


    if (req.body.servico) {
      const servicoExiste = await Servico.findById(req.body.servico);

      if (!servicoExiste) {
        return res.status(404).json({
          mensagem: "Serviço não encontrado",
        });
      }

      agendamento.servico = req.body.servico;
    }

    const conflito = await Agendamento.findOne({
      _id: { $ne: agendamento._id },
      data: novaData,
      horario: novoHorario,
      status: { $ne: "cancelado" },
    });

    if (conflito) {
      return res.status(409).json({
        mensagem: "Este horário já está ocupado",
      });
    }

    agendamento.data = novaData;
    agendamento.horario = novoHorario;

    await agendamento.save();

    await agendamento.populate([
      { path: "servico" },
      { path: "usuario", select: "name email" },
    ]);

    return res.json({
      mensagem: "Agendamento atualizado com sucesso",
      agendamento,
    });
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({
        mensagem: "Este horário já está ocupado",
      });
    }

    return res.status(400).json({
      mensagem: "Erro ao atualizar agendamento",
      
    });
  }
}

async function cancelarAgendamento(req, res) {
  try {
    const agendamento = await Agendamento.findOne(
      filtroPorPermissao(req, req.params.id)
    );

    if (!agendamento) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado",
      });
    }

    if (agendamento.status === "cancelado") {
      return res.status(400).json({
        mensagem: "Este agendamento já está cancelado",
      });
    }

    agendamento.status = "cancelado";

    await agendamento.save();

    return res.json({
      mensagem: "Agendamento cancelado com sucesso",
      agendamento,
    });
  } catch (erro) {
    return res.status(400).json({
      mensagem: "Erro ao cancelar agendamento",
    });
  }
}

async function excluirAgendamento(req, res) {
  try {
    const agendamento = await Agendamento.findOneAndDelete(
      filtroPorPermissao(req, req.params.id)
    );

    if (!agendamento) {
      return res.status(404).json({
        mensagem: "Agendamento não encontrado",
      });
    }

    return res.json({
      mensagem: "Agendamento excluído com sucesso",
    });
  } catch (erro) {
    return res.status(400).json({
      mensagem: "ID inválido",
    });
  }
}

module.exports = {
  criarAgendamento,
  listarAgendamentos,
  buscarAgendamento,
  atualizarAgendamento,
  cancelarAgendamento,
  excluirAgendamento,
};
