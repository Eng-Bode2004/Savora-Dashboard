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
      "/api/v1/payment-provider": {
        target:
          "https://savorapaymentprovider-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v2/chief-profile": {
        target: "https://savora-chiefprofileservices-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v2/driver-profile": {
        target:
          "https://savoradriverprofile-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/address": {
        target: "https://savoraaddress-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/preferred-dishes-chief": {
        target: "https://savoradishprefered-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1": {
        target: "https://misschief-developing-2.onrender.com",
        changeOrigin: true,
      },
    },
  },
});
