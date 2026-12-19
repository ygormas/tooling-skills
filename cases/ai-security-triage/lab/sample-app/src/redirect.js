// LAB: vulnerable on purpose.
function goBack(req, res) {
  res.redirect(req.query.target);
}

module.exports = { goBack };
