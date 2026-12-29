import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { folderOfCargo } from "lumeki/scripts/folder-of-cargo";
import { z } from "zod";

const root = join(import.meta.dirname, "..");
const outside = mkdtempSync(join(tmpdir(), "lumeki-package-"));
const project = join(outside, "project");

after(() => {
  rmSync(outside, { recursive: true });
});

function run(command: string, given: string[], folder: string) {
  const { error, status, stderr, stdout } = spawnSync(command, given, {
    cwd: folder,
    encoding: "utf8",
  });
  if (error !== undefined) throw error;
  return { status, output: `${stdout}${stderr}` as const, stdout };
}

function ran(command: string, given: string[], folder: string) {
  const { output, status, stdout } = run(command, given, folder);
  assert.equal(status, 0, output);
  return stdout;
}

const filesOfAnEarlierBuild = ["gone.js", "gone.d.ts"].map((name) =>
  join(root, "dist", "src", name),
);

function buildAfterAnEarlierOne() {
  mkdirSync(join(root, "dist", "src"), { recursive: true });
  for (const path of filesOfAnEarlierBuild) writeFileSync(path, "");
  ran("pnpm", ["run", "--silent", "build:dist"], root);
}

function packed() {
  ran("pnpm", ["pack", "--pack-destination", outside], root);
  const [name] = readdirSync(outside).filter((each) => each.endsWith(".tgz"));
  return join(outside, name);
}

function installed(file: string) {
  mkdirSync(project);
  writeFileSync(
    join(project, "package.json"),
    JSON.stringify({ name: "project", private: true, type: "module" }),
  );
  ran(
    "npm",
    [
      "install",
      "--offline",
      "--no-audit",
      "--no-fund",
      "--cache",
      join(outside, "cache"),
      file,
    ],
    project,
  );
  return file;
}

buildAfterAnEarlierOne();
const packedFile = installed(packed());

const packageJson = z.object({
  private: z.boolean().optional(),
  version: z.string(),
  repository: z.object({ url: z.string() }).optional(),
  scripts: z.record(z.string(), z.string()).optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
  peerDependencies: z.record(z.string(), z.string()).optional(),
  optionalDependencies: z.record(z.string(), z.string()).optional(),
  engines: z.record(z.string(), z.string()).optional(),
  os: z.unknown().optional(),
  cpu: z.unknown().optional(),
  exports: z.record(z.string(), z.unknown()),
});

function packageJsonIn(text: string) {
  return packageJson.parse(JSON.parse(text));
}

const ofTheRepository = packageJsonIn(
  readFileSync(join(root, "package.json"), "utf8"),
);
const ofThePackage = packageJsonIn(
  ran("tar", ["-xzOf", packedFile, "package/package.json"], outside),
);

const filesBuiltFromTheModules = globSync("src/**/*.ts", { cwd: root }).flatMap(
  (module) =>
    [".js", ".d.ts"].map(
      (ending) => `dist/${module.replace(/\.ts$/u, ending)}` as const,
    ),
);

const jsonFileOfTheBuild = "dist/src/members-of-the-dom.json";

test("package: A file of an earlier build", () => {
  assert.equal(
    ofTheRepository.scripts?.build,
    "pnpm run build:parser && pnpm run build:dist",
  );
  for (const path of filesOfAnEarlierBuild)
    assert.equal(existsSync(path), false, path);
  for (const file of [...filesBuiltFromTheModules, jsonFileOfTheBuild])
    assert.ok(existsSync(join(root, file)), file);
});

const page =
  '<h1>Hello</h1><form><input name="mail" type="email" required></form>';

test("package: A project that reads a page and fills its form", () => {
  writeFileSync(
    join(project, "use.js"),
    [
      'import { FormData, HTMLFormElement, HTMLInputElement, parse } from "lumeki";',
      `const document = parse(${JSON.stringify(page)});`,
      'const form = document.querySelector("form");',
      'const mail = document.querySelector("input");',
      "if (!(form instanceof HTMLFormElement && mail instanceof HTMLInputElement))",
      '  throw new Error("the form was not found");',
      'mail.value = "a@b.example";',
      "console.log(JSON.stringify([",
      '  document.querySelector("h1")?.textContent,',
      "  Array.from(new FormData(form)),",
      "]));",
    ].join("\n"),
  );
  assert.equal(
    ran(process.execPath, ["use.js"], project),
    '["Hello",[["mail","a@b.example"]]]\n',
  );
});

const linesOfATypedFile = [
  'import { HTMLInputElement, parse } from "lumeki";',
  `const mail = parse(${JSON.stringify(page)}).querySelector("input");`,
  'if (mail instanceof HTMLInputElement) mail.value = "a@b.example";',
];

interface Check {
  file: string;
  lines: string[];
  libraries: string[];
}

function errorsOfTypeScript({ file, lines, libraries }: Check) {
  writeFileSync(join(project, file), lines.join("\n"));
  writeFileSync(
    join(project, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "esnext",
        module: "nodenext",
        lib: libraries,
        types: [],
        strict: true,
        noEmit: true,
        skipLibCheck: false,
      },
      include: [file],
    }),
  );
  return run(join(root, "node_modules", ".bin", "tsrs"), [], project)
    .output.split("\n")
    .filter((line) => line.includes("error TS"));
}

test("package: A project in TypeScript", () => {
  for (const library of ["dom", "webworker"])
    assert.deepEqual(
      errorsOfTypeScript({
        file: "typed.ts",
        lines: linesOfATypedFile,
        libraries: ["esnext", library],
      }),
      [],
      library,
    );
});

test("package: A use that the types refuse", () => {
  const errors = errorsOfTypeScript({
    file: "refused.ts",
    lines: [
      ...linesOfATypedFile,
      "if (mail instanceof HTMLInputElement) mail.value = 5;",
    ],
    libraries: ["esnext", "dom"],
  });
  assert.equal(errors.length, 1, errors.join("\n"));
  assert.match(errors[0], /^refused\.ts\(4,/u);
});

test("package: A project without a library that names FormData", () => {
  const errors = errorsOfTypeScript({
    file: "typed.ts",
    lines: linesOfATypedFile,
    libraries: ["esnext"],
  });
  assert.equal(errors.length, 1, errors.join("\n"));
  assert.match(
    errors[0],
    /^node_modules\/lumeki\/dist\/src\/forms\/form-data\.d\.ts\(/u,
  );
});

test("package: The files of the package", () => {
  const files = ran("tar", ["-tzf", packedFile], outside)
    .split("\n")
    .filter((file) => file !== "")
    .map((file) => file.replace(/^package\//u, ""))
    .toSorted();
  assert.deepEqual(
    files,
    [
      "LICENSE",
      "README.md",
      "THIRD-PARTY-NOTICES.md",
      "package.json",
      "parser/out/parser.d.ts",
      "parser/out/parser.js",
      "parser/out/parser_bg.wasm",
      "parser/out/parser_bg.wasm.d.ts",
      jsonFileOfTheBuild,
      ...filesBuiltFromTheModules,
    ].toSorted(),
  );
});

test("package: The folders of who built the package", () => {
  const files = readdirSync(join(project, "node_modules", "lumeki"), {
    recursive: true,
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  for (const folder of [homedir(), folderOfCargo, root])
    assert.deepEqual(
      files.filter((file) => readFileSync(file, "latin1").includes(folder)),
      [],
    );
});

test("package: The package.json of the package", () => {
  assert.equal(ofThePackage.dependencies, undefined);
  assert.equal(ofThePackage.peerDependencies, undefined);
  assert.equal(ofThePackage.optionalDependencies, undefined);
  for (const script of ["preinstall", "install", "postinstall"])
    assert.equal(ofThePackage.scripts?.[script], undefined, script);
  assert.deepEqual(ofThePackage.engines, { node: ">=26" });
  assert.equal(ofThePackage.os, undefined);
  assert.equal(ofThePackage.cpu, undefined);
  assert.deepEqual(ofThePackage.exports["."], {
    types: "./dist/src/lumeki.d.ts",
    default: "./dist/src/lumeki.js",
  });
});

test("release: The package.json of a release", () => {
  for (const { private: isPrivate, version, repository } of [
    ofTheRepository,
    ofThePackage,
  ])
    assert.deepEqual(
      [isPrivate, version, repository?.url],
      [undefined, "0.1.0", "git+https://github.com/Pleand-inc/lumeki.git"],
    );
});

test("package: The steps of the check", () => {
  const steps = readFileSync(
    join(root, ".github", "workflows", "check.yml"),
    "utf8",
  );
  const [parser, notices, tests] = [
    "run: pnpm run build:parser",
    "run: pnpm run notices:check",
    "run: pnpm run test",
  ].map((step) => steps.indexOf(`${step}\n`));
  assert.ok(parser >= 0 && notices > parser && tests > parser, steps);
  assert.equal(
    ofTheRepository.scripts?.test,
    'node --test "test/*.test.ts" && pnpm run test:linked-nodes',
  );
  for (const file of ["package.test.ts", "notices.test.ts"])
    assert.ok(existsSync(join(root, "test", file)), file);
});
