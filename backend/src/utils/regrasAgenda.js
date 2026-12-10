
const HORA_ABERTURA = 8 * 60;
const HORA_FECHAMENTO = 17 * 60;
const INTERVALO_MINUTOS = 15;

function converterHorarioParaMinutos(horario) {
  if (typeof horario !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
    return null;
  }

  const [hora, minuto] = horario.split(":").map(Number);
  return hora * 60 + minuto;
}

function diaDaSemana(data) {
  const [ano, mes, dia] = data.split("-").map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay();
}

function horarioDentroDoExpediente(data, horario, duracaoMinutos) {
  if (!Number.isInteger(duracaoMinutos) || duracaoMinutos < 15 || duracaoMinutos > 480) {
    return false;
  }

  const inicio = converterHorarioParaMinutos(horario);

  if (inicio === null) return false;

  const fim = inicio + duracaoMinutos;

  return (
    diaDaSemana(data) !== 0 &&
    inicio >= HORA_ABERTURA &&
    inicio % INTERVALO_MINUTOS === 0 &&
    fim <= HORA_FECHAMENTO
  );
}

function intervalosSobrepostos(inicioA, fimA, inicioB, fimB) {
  return inicioA < fimB && fimA > inicioB;
}

module.exports = {
  HORA_ABERTURA,
  HORA_FECHAMENTO,
  INTERVALO_MINUTOS,
  converterHorarioParaMinutos,
  diaDaSemana,
  horarioDentroDoExpediente,
  intervalosSobrepostos,
};
