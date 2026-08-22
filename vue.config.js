const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      "/api/v2/images": {
        target: "https://jewarimage-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/categories": {
        target: "https://jewarcategory-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/subcategories": {
        target:
          "https://jewarsubcategory-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/dishes": {
        target: "https://savoradish-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/az": {
        target:
          "https://jewaravailabilityzone-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/roles": {
        target: "https://jewarrole-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/users": {
        target: "https://jewaruser-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v1/payment-provider": {
        target:
          "https://savorapaymentprovider-services-production.up.railway.app",
        changeOrigin: true,
      },
      "/api/v2/shop-owner-profile": {
        target: "https://jewarshopowner-services-production.up.railway.app",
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

