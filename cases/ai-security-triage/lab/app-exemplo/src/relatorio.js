// LABORATÓRIO: vulnerável de propósito.
const { exec } = require("child_process");

function gerarRelatorio(req, res) {
  exec("gerar-relatorio --mes " + req.query.mes, (erro, saida) => {
    res.send(erro ? "falhou" : saida);
  });
}

function versaoDoGerador(_req, res) {
  exec("gerar-relatorio --versao", (erro, saida) => {
    res.send(erro ? "desconhecida" : saida);
  });
}

module.exports = { gerarRelatorio, versaoDoGerador };
