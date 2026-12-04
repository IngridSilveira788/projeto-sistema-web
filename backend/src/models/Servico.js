
const mongoose = require("mongoose");

const servicoSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    descricao: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    preco: {
      type: Number,
      required: true,
      min: 0,
    },

    duracaoMinutos: {
      type: Number,
      required: true,
      default: 60,
      min: 15,
      max: 480,
      validate: {
        validator: Number.isInteger,
        message: "A duração deve ser um número inteiro de minutos",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Servico", servicoSchema);
