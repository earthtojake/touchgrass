import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends(
    "next/core-web-vitals",
    "next/typescript",
    "prettier",
    "plugin:react-hooks/recommended"
  ),
  ...compat.plugins("unused-imports", "simple-import-sort", "react-perf"),
  ...compat.config({
    rules: {
      "simple-import-sort/imports": "error",
      "unused-imports/no-unused-imports": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "all",
          varsIgnorePattern: "^_",
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      // React performance rules
      "react/jsx-no-constructed-context-values": "error",
      "react-perf/jsx-no-new-object-as-prop": [
        "error",
        { nativeAllowList: "all" },
      ],
      "react-perf/jsx-no-new-array-as-prop": [
        "error",
        { nativeAllowList: "all" },
      ],
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  }),
];

export default eslintConfig;
