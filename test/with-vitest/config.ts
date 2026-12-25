import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const lumekiOfThisRun = fileURLToPath(import.meta.resolve("lumeki"));

export default defineConfig({
  resolve: { alias: [{ find: /^lumeki$/u, replacement: lumekiOfThisRun }] },
  test: { include: ["test/with-vitest/{equality,failures}.ts"] },
});
