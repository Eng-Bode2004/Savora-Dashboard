const fs = require("fs");
const path = require("path");

function processFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  let original = content;

  // URL Updates
  content = content.replace(
    /savora-chiefprofileservices-production\.up\.railway\.app/g,
    "jewarshopowner-services-production.up.railway.app"
  );
  content = content.replace(
    /\/api\/v2\/chief-profile/g,
    "/api/v2/shop-owner-profile"
  );
  content = content.replace(
    /savoracustomerprofile-services-production\.up\.railway\.app/g,
    "jewarcustomerprofile-services-production.up.railway.app"
  );
  content = content.replace(
    /\/api\/v1\/customer-profile/g,
    "/api/v1/customer-profile"
  );

  // Schema field updates
  content = content.replace(/kitchen_open/g, "shop_open");
  content = content.replace(/kitchen_address/g, "shop_address");
  content = content.replace(/Items_Can_Make_Status/g, "Products_Status");
  content = content.replace(
    /Health_Certificate_Status/g,
    "Commercial_Register_Status"
  );
  content = content.replace(/Health_Certificate/g, "Commercial_Register");
  content = content.replace(/preferred_dishes/g, "favorite_items");

  if (original !== content) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("Updated", filePath);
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
      processFile(fullPath);
    }
  }
}

walkDir(path.join(__dirname, "src"));
processFile(path.join(__dirname, "vue.config.js"));
