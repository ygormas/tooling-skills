// LABORATÓRIO: vulnerável de propósito.
function voltar(req, res) {
  res.redirect(req.query.destino);
}

module.exports = { voltar };
