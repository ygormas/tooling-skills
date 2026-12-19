// LAB: uses lodash.template with user text (GHSA-35jh-r3h4-6jhm).
const _ = require("lodash");

function card(req, res) {
  const compile = _.template(req.body.template);
  res.send(compile({ name: "Made-up Person" }));
}

module.exports = { card };
