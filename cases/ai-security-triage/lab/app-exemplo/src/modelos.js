// LABORATÓRIO: usa lodash.template com texto do usuário (GHSA-35jh-r3h4-6jhm).
const _ = require("lodash");

function cartao(req, res) {
  const compilar = _.template(req.body.modelo);
  res.send(compilar({ nome: "Pessoa Inventada" }));
}

module.exports = { cartao };
