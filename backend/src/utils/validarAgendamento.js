
function validarData(data) {
  if (
    typeof data !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    return false;
  }

  const dataConvertida = new Date(`${data}T00:00:00Z`);

  if (Number.isNaN(dataConvertida.getTime())) {
    return false;
  }

  return dataConvertida.toISOString().slice(0, 10) === data;
}

function validarHorario(horario) {
  return (
    typeof horario === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(horario)
  );
}

function agendamentoNoPassado(data, horario, agora = new Date()) {
  if (!validarData(data) || !validarHorario(horario)) {
    return false;
  }

  const formato = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const momentoAtual = formato.format(agora);
  const momentoAgendamento = `${data} ${horario}`;

  return momentoAgendamento <= momentoAtual;
}

module.exports = {
  validarData,
  validarHorario,
  agendamentoNoPassado,
};
