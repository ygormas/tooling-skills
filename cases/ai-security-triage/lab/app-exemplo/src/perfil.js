// LABORATÓRIO: vulnerável de propósito.
function saudacao(req, res) {
  res.send("<h1>Olá, " + req.query.nome + "</h1>");
}

function mostrarNomeNaTela(nome) {
  document.getElementById("saudacao").innerHTML = "Olá, " + nome;
}

module.exports = { saudacao, mostrarNomeNaTela };
