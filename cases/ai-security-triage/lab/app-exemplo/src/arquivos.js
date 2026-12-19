// LABORATÓRIO: vulnerável de propósito.
const fs = require("fs");
const path = require("path");

const BASE = "/srv/anexos";

function baixarAnexo(req, res) {
  const caminho = path.join(BASE, req.query.nome);
  fs.readFile(caminho, (erro, dados) => (erro ? res.status(404).end() : res.send(dados)));
}

module.exports = { baixarAnexo };
