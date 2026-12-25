// LAB: vulnerable on purpose.
const fs = require("fs");
const path = require("path");

const BASE = "/srv/attachments";

function downloadAttachment(req, res) {
  const target = path.join(BASE, req.query.name);
  fs.readFile(target, (error, data) => (error ? res.status(404).end() : res.send(data)));
}

module.exports = { downloadAttachment };
