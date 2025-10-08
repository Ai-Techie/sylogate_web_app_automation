const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: 'zn91ft',
  e2e: {
    baseUrl: "https://sylogate-estate-app-development.netlify.app/", //base URL
    viewportWidth: 1440,
    viewportHeight: 900,
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
