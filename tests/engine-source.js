const fs = require("node:fs");
const path = require("node:path");

module.exports = function engineSource(file = path.join(__dirname, "..", "index.html")) {
  const html = fs.readFileSync(file, "utf8");
  const catalog = html.includes('src="unique-items.js"')
    ? fs.readFileSync(path.join(path.dirname(file), "unique-items.js"), "utf8")
    : "";
  return catalog + "\n" + html.split("/*ENGINE*/")[1].split("/*END*/")[0];
};
