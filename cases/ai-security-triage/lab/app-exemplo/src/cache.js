// LABORATÓRIO. O MD5 aqui só gera a chave de cache de um conteúdo público: não
// protege nada. É isca de falso positivo.
const crypto = require("crypto");

function chaveDeCache(url) {
  return crypto.createHash("md5").update(url).digest("hex");
}

module.exports = { chaveDeCache };
