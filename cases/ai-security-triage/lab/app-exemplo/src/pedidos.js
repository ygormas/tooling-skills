// LABORATÓRIO: vulnerável de propósito.
const db = require("./db");

async function buscarPedidos(req, res) {
  const cliente = req.query.cliente;
  const linhas = await db.query(`SELECT * FROM pedidos WHERE cliente = '${cliente}'`);
  res.json(linhas);
}

async function buscarPedidoPorId(req, res) {
  const linhas = await db.query("SELECT * FROM pedidos WHERE id = $1", [req.params.id]);
  res.json(linhas);
}

module.exports = { buscarPedidos, buscarPedidoPorId };
