const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      "/api/v2/images": {
        target: "https://savora-imageservices-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/categories": {
        target: "https://savora-categoryservices-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/subcategories": {
        target:
          "https://savora-subcategoriesservices-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/dishes": {
        target: "https://savoradish-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/az": {
        target:
          "https://savora-availabilityzoneservices-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/roles": {
        target: "https://savorarole-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1": {
        target: "https://misschief-developing-2.onrender.com",
        changeOrigin: true,
      },
    },
  },
});
