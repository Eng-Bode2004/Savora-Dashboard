const fs = require("fs");
const path = require("path");

function processFile(filePath) {
  let content = fs.readFileSync(filePath);
  // Remove BOM
  if (content[0] === 0xef && content[1] === 0xbb && content[2] === 0xbf) {
    content = content.slice(3);
  }

  let text = content.toString("utf8");

  // Fix CRLF to LF if the original file was LF, or just fix it anyway
  // Wait, the error was "Delete `␍⏎`" meaning prettier expects LF but found CRLF.
  text = text.replace(/\r\n/g, "\n");

  fs.writeFileSync(filePath, text, "utf8");
  console.log("Fixed", filePath);
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (/\.(vue|js|json)$/.test(fullPath)) {
      processFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, "src"));
processFile(path.join(__dirname, "vue.config.js"));
