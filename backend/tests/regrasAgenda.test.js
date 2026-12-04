
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  horarioDentroDoExpediente,
  converterHorarioParaMinutos,
  intervalosSobrepostos,
  diaDaSemana,
} = require("../src/utils/regrasAgenda");

test("Aceita horário dentro do expediente", () => {
  assert.equal(horarioDentroDoExpediente("2099-12-21", "09:00", 60), true);
});

test("Rejeita agendamento antes das 08h", () => {
  assert.equal(horarioDentroDoExpediente("2099-12-20", "07:45", 60), false);
});

test("Rejeita agendamento que ultrapassa 17h", () => {
  assert.equal(horarioDentroDoExpediente("2099-12-20", "16:30", 60), false);
});

test("Aceita serviço que termina exatamente às 17h", () => {
  assert.equal(horarioDentroDoExpediente("2099-12-21", "16:00", 60), true);
});

test("Rejeita agendamento no domingo", () => {
  // 20/12/2099 é domingo.
  assert.equal(diaDaSemana("2099-12-20"), 0);
  assert.equal(horarioDentroDoExpediente("2099-12-20", "09:00", 60), false);
});

test("Rejeita início fora dos intervalos de 15 minutos", () => {
  assert.equal(horarioDentroDoExpediente("2099-12-21", "09:10", 60), false);
});

test("Converte horário para minutos", () => {
  assert.equal(converterHorarioParaMinutos("09:30"), 570);
});

test("Identifica horários sobrepostos", () => {
  assert.equal(intervalosSobrepostos(540, 600, 570, 630), true);
});

test("Aceita horários consecutivos sem sobreposição", () => {
  assert.equal(intervalosSobrepostos(540, 600, 600, 660), false);
});
