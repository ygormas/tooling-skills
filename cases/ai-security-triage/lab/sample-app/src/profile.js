// LAB: vulnerable on purpose.
function greeting(req, res) {
  res.send("<h1>Hello, " + req.query.name + "</h1>");
}

function showNameOnScreen(name) {
  document.getElementById("greeting").innerHTML = "Hello, " + name;
}

module.exports = { greeting, showNameOnScreen };
