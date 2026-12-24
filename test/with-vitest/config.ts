import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["test/with-vitest/{equality,failures}.ts"] },
});
