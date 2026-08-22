const fs = require("fs");
const path = require("path");

function removeBom(filePath) {
  let content = fs.readFileSync(filePath);
  if (content[0] === 0xef && content[1] === 0xbb && content[2] === 0xbf) {
    content = content.slice(3);
    fs.writeFileSync(filePath, content);
    console.log("Removed BOM from", filePath);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (/\.(vue|js|json)$/.test(fullPath)) {
      removeBom(fullPath);
    }
  }
}

walkDir(path.join(__dirname, "src"));
removeBom(path.join(__dirname, "vue.config.js"));
