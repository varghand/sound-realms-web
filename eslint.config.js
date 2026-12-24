import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";

export default [
  js.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    languageOptions: {
      globals: { ...globals.browser, __SENTRY_RELEASE__: "readonly" },
    },
    rules: {
      "max-len": "off",
    },
  },
];
