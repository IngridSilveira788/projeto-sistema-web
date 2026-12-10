
const {
  validarData,
  validarHorario,
  agendamentoNoPassado,
} = require("../utils/validarAgendamento");

const {
  horarioDentroDoExpediente,
  converterHorarioParaMinutos,
  intervalosSobrepostos,
} = require("../utils/regrasAgenda");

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

// Verifica se o novo horário se sobrepõe a outro agendamento.
async function existeSobreposicao({
  data,
  horario,
  duracaoMinutos,
  ignorarId = null,
}) {
  const filtro = {
    data,
    status: { $ne: "cancelado" },
  };

  if (ignorarId) {
    filtro._id = { $ne: ignorarId };
  }

  const agendamentosDoDia = await Agendamento.find(filtro);

  const inicioNovo = converterHorarioParaMinutos(horario);
  const fimNovo = inicioNovo + duracaoMinutos;

  return agendamentosDoDia.some((existente) => {
    const inicioExistente = converterHorarioParaMinutos(
      existente.horario
    );

    if (inicioExistente === null) {
      return false;
    }

    const duracaoExistente =
      existente.duracaoMinutos ||
      existente.servico?.duracaoMinutos ||
      60;

    const fimExistente = inicioExistente + duracaoExistente;

    return intervalosSobrepostos(
      inicioNovo,
      fimNovo,
      inicioExistente,
      fimExistente
    );
  });
}

// Cria um novo agendamento.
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

    const duracaoMinutos = servicoExiste.duracaoMinutos || 60;

    // Valida expediente, dia da semana, duração e intervalo de 15 minutos.
    if (!horarioDentroDoExpediente(data, horario, duracaoMinutos)) {
      return res.status(400).json({
        mensagem:
          "Horário indisponível. Atendemos de segunda a sábado, das 08h às 17h, com intervalos de 15 minutos.",
      });
    }

    // Verifica conflitos considerando a duração dos atendimentos.
    const conflito = await existeSobreposicao({
      data,
      horario,
      duracaoMinutos,
    });

    if (conflito) {
      return res.status(409).json({
        mensagem:
          "Este horário está ocupado ou se sobrepõe a outro atendimento",
      });
    }

    const agendamento = await Agendamento.create({
      usuario: req.userId,
      servico,
      data,
      horario,
      duracaoMinutos,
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

// Lista os agendamentos conforme a permissão do usuário.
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

// Busca um agendamento específico.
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

// Atualiza um agendamento existente.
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
        mensagem:
          "Não é possível atualizar para uma data ou horário passado",
      });
    }

    let novaDuracaoMinutos =
      agendamento.duracaoMinutos ||
      agendamento.servico?.duracaoMinutos ||
      60;

    let novoServico = null;

    // Se o serviço for alterado, recupera sua duração atual.
    if (body.servico) {
      novoServico = await Servico.findById(body.servico);

      if (!novoServico) {
        return res.status(404).json({
          mensagem: "Serviço não encontrado",
        });
      }

      novaDuracaoMinutos = novoServico.duracaoMinutos || 60;
    }

    // Valida as regras de expediente.
    if (
      !horarioDentroDoExpediente(
        novaData,
        novoHorario,
        novaDuracaoMinutos
      )
    ) {
      return res.status(400).json({
        mensagem:
          "Horário indisponível. Atendemos de segunda a sábado, das 08h às 17h, com intervalos de 15 minutos.",
      });
    }

    // Ignora o próprio agendamento ao verificar conflitos.
    const conflito = await existeSobreposicao({
      data: novaData,
      horario: novoHorario,
      duracaoMinutos: novaDuracaoMinutos,
      ignorarId: agendamento._id,
    });

    if (conflito) {
      return res.status(409).json({
        mensagem:
          "Este horário está ocupado ou se sobrepõe a outro atendimento",
      });
    }

    if (novoServico) {
      agendamento.servico = novoServico._id;
    }

    agendamento.data = novaData;
    agendamento.horario = novoHorario;
    agendamento.duracaoMinutos = novaDuracaoMinutos;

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

// Consulta os horários disponíveis para um serviço em uma data.
async function consultarDisponibilidade(req, res) {
  try {
    const { data, servico } = req.query;

    if (!data || !servico) {
      return res.status(400).json({
        mensagem: "Data e serviço são obrigatórios",
      });
    }

    if (!validarData(data)) {
      return res.status(400).json({
        mensagem: "Data inválida. Utilize o formato AAAA-MM-DD",
      });
    }

    const servicoExiste = await Servico.findById(servico);

    if (!servicoExiste) {
      return res.status(404).json({
        mensagem: "Serviço não encontrado",
      });
    }

    const duracaoMinutos = servicoExiste.duracaoMinutos || 60;

    const horariosDisponiveis = [];
    const horariosOcupados = [];

    const agendamentosDoDia = await Agendamento.find({
      data,
      status: { $in: ["agendado", "concluido"] },
    });

    const abertura = 8 * 60;
    const fechamento = 17 * 60;

    for (
      let inicio = abertura;
      inicio + duracaoMinutos <= fechamento;
      inicio += 15
    ) {
      const hora = String(Math.floor(inicio / 60)).padStart(2, "0");
      const minuto = String(inicio % 60).padStart(2, "0");
      const horario = `${hora}:${minuto}`;

      if (!horarioDentroDoExpediente(data, horario, duracaoMinutos)) {
        continue;
      }

      if (agendamentoNoPassado(data, horario)) {
        continue;
      }

      const fim = inicio + duracaoMinutos;

      const ocupado = agendamentosDoDia.some((existente) => {
        const inicioExistente = converterHorarioParaMinutos(
          existente.horario
        );

        if (inicioExistente === null) {
          return false;
        }

        const duracaoExistente = existente.duracaoMinutos || 60;
        const fimExistente = inicioExistente + duracaoExistente;

        return intervalosSobrepostos(
          inicio,
          fim,
          inicioExistente,
          fimExistente
        );
      });

      if (ocupado) {
        horariosOcupados.push(horario);
      } else {
        horariosDisponiveis.push(horario);
      }
    }

    return res.json({
      data,
      servico: {
        id: servicoExiste._id,
        nome: servicoExiste.nome,
        duracaoMinutos,
      },
      horariosDisponiveis,
      horariosOcupados,
    });
  } catch (erro) {
    console.error("Erro ao consultar disponibilidade:", erro);

    return res.status(500).json({
      mensagem: "Erro ao consultar disponibilidade",
    });
  }
}

// Cancela um agendamento.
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

// Exclui um agendamento.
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
  consultarDisponibilidade,
};
