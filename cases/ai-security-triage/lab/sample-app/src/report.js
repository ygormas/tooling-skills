// LAB: vulnerable on purpose.
const { exec } = require("child_process");

function buildReport(req, res) {
  exec("build-report --month " + req.query.month, (error, output) => {
    res.send(error ? "failed" : output);
  });
}

function generatorVersion(_req, res) {
  exec("build-report --version", (error, output) => {
    res.send(error ? "unknown" : output);
  });
}

module.exports = { buildReport, generatorVersion };
