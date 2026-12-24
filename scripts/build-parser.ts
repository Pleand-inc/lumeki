import { spawnSync } from "node:child_process";
import { join } from "node:path";

const crate = join(import.meta.dirname, "..", "parser");
const target = "wasm32-unknown-unknown";

function runCargo(given: string[]) {
  const { error, status } = spawnSync("cargo", given, {
    cwd: crate,
    stdio: "inherit",
  });
  if (error !== undefined) throw error;
  if (status !== 0) {
    console.error(
      "The parser was not built. It needs the cargo of rustup, which reads parser/rust-toolchain.toml and brings the target for WebAssembly. The cargo of Homebrew has no such target.",
    );
    process.exit(1);
  }
}

runCargo([
  "build",
  "--release",
  "--locked",
  "--target",
  target,
  "--package",
  "lumeki-parser",
]);
runCargo([
  "run",
  "--quiet",
  "--locked",
  "--package",
  "lumeki-parser-bindings",
  "--",
  join("target", target, "release", "lumeki_parser.wasm"),
  "out",
]);
