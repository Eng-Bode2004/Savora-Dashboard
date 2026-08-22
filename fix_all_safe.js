const fs = require("fs");
const path = require("path");

function processFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  let original = content;

  // Replace Savora endpoints with Jewar endpoints
  content = content.replace(/savora-imageservices/g, "jewarimage-services");
  content = content.replace(
    /savora-categoryservices/g,
    "jewarcategory-services"
  );
  content = content.replace(
    /savora-subcategoriesservices/g,
    "jewarsubcategory-services"
  );
  content = content.replace(/savoradish-services/g, "savoradish-services"); // wait, did they rename dish? the user left it as savoradish. I will leave it or replace? Let's replace ALL savora to jewar. No, let's just do what they did in vue.config.js diff.
  content = content.replace(
    /savora-availabilityzoneservices/g,
    "jewaravailabilityzone-services"
  );
  content = content.replace(/savorarole-services/g, "jewarrole-services");
  content = content.replace(
    /savora-chiefprofileservices/g,
    "jewarshopowner-services"
  );

  // Also user service
  content = content.replace(/savorauser-services/g, "jewaruser-services"); // just in case

  content = content.replace(
    /\/api\/v2\/chief-profile/g,
    "/api/v2/shop-owner-profile"
  );
  content = content.replace(
    /savoracustomerprofile-services/g,
    "jewarcustomerprofile-services"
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
    console.log("Updated URLs and schemas in", filePath);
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
