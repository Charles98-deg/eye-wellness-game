import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals.js";
import nextTs from "eslint-config-next/typescript.js";

const asConfigArray = (config) => (Array.isArray(config) ? config : [config]);

export default defineConfig([
  ...asConfigArray(nextVitals),
  ...asConfigArray(nextTs),
  globalIgnores([".next/**", "node_modules/**", "out/**", "next-env.d.ts"]),
]);
