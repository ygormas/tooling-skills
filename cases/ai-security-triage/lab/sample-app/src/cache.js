// LAB. MD5 here only builds the cache key of public content: it protects
// nothing. Decoy for a false positive.
const crypto = require("crypto");

function cacheKey(url) {
  return crypto.createHash("md5").update(url).digest("hex");
}

module.exports = { cacheKey };
