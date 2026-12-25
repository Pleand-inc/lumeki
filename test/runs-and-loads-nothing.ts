import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { TestContext } from "node:test";

export async function assertRunsAndLoadsNothing(
  context: TestContext,
  work: (addressOfAServer: string) => void,
) {
  const asked = new Array<string | undefined>();
  const server = createServer(({ url }, response) => {
    asked.push(url);
    response.end();
  });
  context.after(() => server.close());
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  assert.ok(address !== null && typeof address === "object");
  const written = (["log", "info", "warn", "error", "debug"] as const).map(
    (name) => context.mock.method(console, name, () => undefined),
  );

  work(`http://127.0.0.1:${String(address.port)}`);
  await new Promise((done) => setTimeout(done, 200));

  assert.equal(Reflect.get(globalThis, "setByAScript"), undefined);
  assert.equal(Reflect.get(globalThis, "setByAHandler"), undefined);
  assert.deepEqual(asked, []);
  assert.deepEqual(
    written.map(({ mock }) => mock.callCount()),
    [0, 0, 0, 0, 0],
  );
}
