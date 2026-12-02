const fs = require("node:fs");
const path = require("node:path");

module.exports = function engineSource(file = path.join(__dirname, "..", "index.html")) {
  const html = fs.readFileSync(file, "utf8");
  const dependencies = ["unique-items.js", "chronicle.js", "campaign.js"]
    .filter(name => html.includes(`src="${name}"`))
    .map(name => fs.readFileSync(path.join(path.dirname(file), name), "utf8"));
  return dependencies.join("\n") + "\n" + html.split("/*ENGINE*/")[1].split("/*END*/")[0];
};
