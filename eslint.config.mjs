import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // This application intentionally loads remote data from effects across
      // its client dashboards. The request resolves asynchronously before any
      // state update, so the compiler rule does not match the established flow.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["**/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    files: ["lib/ems-arcade/sim/**/*.ts"],
    rules: {
      "no-restricted-globals": ["error", ...("window document screen navigator globalThis self performance Date crypto process Intl location localStorage sessionStorage requestAnimationFrame setTimeout setInterval".split(" "))],
      "no-restricted-syntax": ["error",
        { selector: "ImportDeclaration:not([source.value=/^\\.\\/[a-z-]+$/])", message: "Simulation imports must stay in the simulation folder." },
        { selector: "ImportExpression, BinaryExpression[operator='**'], AssignmentExpression[operator='**=']", message: "No dynamic imports or powers in the replay engine." },
        { selector: "Identifier[name='Math']:not(MemberExpression[computed=false][property.name=/^(sqrt|floor|ceil|min|max|imul|abs|round|trunc)$/] > Identifier.object)", message: "Use only exact Math helpers and the aim table." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-*/**",
    ".next-financials-build/**",
    ".next-financials-test/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
