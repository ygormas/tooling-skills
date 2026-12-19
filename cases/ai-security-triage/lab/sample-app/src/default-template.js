// LAB. Decoys: nothing here receives outside text.
const fs = require("fs");
const path = require("path");

const TEMPLATE_FILE = "default-template.html";
const DATE_FORMAT = "^\\d{4}-\\d{2}-\\d{2}$";

function readDefaultTemplate() {
  return fs.readFileSync(path.join(__dirname, TEMPLATE_FILE), "utf8");
}

function isValidDate(text) {
  return new RegExp(DATE_FORMAT).test(text);
}

module.exports = { readDefaultTemplate, isValidDate };
