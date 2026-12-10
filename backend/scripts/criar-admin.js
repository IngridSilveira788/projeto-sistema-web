require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../src/models/User");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function perguntar(texto) {
  return new Promise((resolve) => {
    rl.question(texto, resolve);
  });
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "test"
    });

    console.log("Banco conectado:", mongoose.connection.name);

    const email = (await perguntar("E-mail do administrador: "))
      .trim()
      .toLowerCase();

    const senha = await perguntar("Senha do administrador: ");

    if (!email || senha.length < 8) {
      throw new Error("Informe um e-mail e uma senha com pelo menos 8 caracteres.");
    }

    const existente = await User.findOne({ email });

    if (existente) {
      throw new Error("Esse e-mail já está cadastrado. Nenhuma alteração foi feita.");
    }

    const password = await bcrypt.hash(senha, 10);

    const admin = await User.create({
      name: "Administrador",
      email,
      password,
      role: "admin"
    });

    console.log("\nAdministrador criado com sucesso!");
    console.log("ID:", admin._id.toString());
    console.log("Perfil:", admin.role);
  } catch (erro) {
    console.error("\nErro:", erro.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

main();
