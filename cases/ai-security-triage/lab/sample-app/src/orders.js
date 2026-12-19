// LAB: vulnerable on purpose.
const db = require("./db");

async function findOrders(req, res) {
  const customer = req.query.customer;
  const rows = await db.query(`SELECT * FROM orders WHERE customer = '${customer}'`);
  res.json(rows);
}

async function findOrderById(req, res) {
  const rows = await db.query("SELECT * FROM orders WHERE id = $1", [req.params.id]);
  res.json(rows);
}

module.exports = { findOrders, findOrderById };
