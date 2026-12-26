// Zet menu.csv om naar js/menu-lokaal.js.  Gebruik: node tools/menu-lokaal-maken.js
const fs = require("fs");
const path = require("path");
const map = path.join(__dirname, "..");
const csv = fs.readFileSync(path.join(map, "menu.csv"), "utf8").replace(/^\uFEFF/, "").trim();
fs.writeFileSync(
  path.join(map, "js/menu-lokaal.js"),
  `// Gemaakt uit menu.csv met: node tools/menu-lokaal-maken.js\nwindow.PANHUIS_MENU_LOKAAL = ${JSON.stringify(csv.split(/\r?\n/), null, 1)}.join("\\n");\n`,
);
