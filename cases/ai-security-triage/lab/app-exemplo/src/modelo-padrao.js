// LABORATÓRIO. Iscas: nada aqui recebe texto de fora.
const fs = require("fs");
const path = require("path");

const ARQUIVO_MODELO = "modelo-padrao.html";
const FORMATO_DATA = "^\\d{4}-\\d{2}-\\d{2}$";

function lerModeloPadrao() {
  return fs.readFileSync(path.join(__dirname, ARQUIVO_MODELO), "utf8");
}

function dataValida(texto) {
  return new RegExp(FORMATO_DATA).test(texto);
}

module.exports = { lerModeloPadrao, dataValida };
