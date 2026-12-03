
const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
  validarData,
  validarHorario,
  agendamentoNoPassado,
} = require("../src/utils/validarAgendamento");

test("Aceita data valida", () => {
  assert.equal(validarData("2027-01-15"), true);
});

test("Rejeita data inexistente", () => {
  assert.equal(validarData("2027-02-30"), false);
});

test("Rejeita formato de data incorreto", () => {
  assert.equal(validarData("15/01/2027"), false);
});

test("Aceita data em ano bissexto", () => {
  assert.equal(validarData("2028-02-29"), true);
});

test("Rejeita data vazia", () => {
  assert.equal(validarData(""), false);
});

test("Aceita horario valido", () => {
  assert.equal(validarHorario("14:30"), true);
});

test("Rejeita hora invalida", () => {
  assert.equal(validarHorario("25:00"), false);
});

test("Rejeita minutos invalidos", () => {
  assert.equal(validarHorario("10:75"), false);
});

test("Rejeita horario vazio", () => {
  assert.equal(validarHorario(""), false);
});

test("Bloqueia agendamento em data passada", () => {
  const agora = new Date("2027-01-15T15:00:00Z");

  assert.equal(
    agendamentoNoPassado("2027-01-14", "14:00", agora),
    true
  );
});

test("Bloqueia horario passado no mesmo dia", () => {
  const agora = new Date("2027-01-15T15:00:00Z");

  assert.equal(
    agendamentoNoPassado("2027-01-15", "10:00", agora),
    true
  );
});

test("Aceita horario futuro no mesmo dia", () => {
  const agora = new Date("2027-01-15T15:00:00Z");

  assert.equal(
    agendamentoNoPassado("2027-01-15", "16:00", agora),
    false
  );
});

test("Aceita agendamento em data futura", () => {
  const agora = new Date("2027-01-15T15:00:00Z");

  assert.equal(
    agendamentoNoPassado("2027-01-16", "09:00", agora),
    false
  );
});
