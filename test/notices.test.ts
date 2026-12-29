import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import {
  type Crate,
  folderOfLicenceTexts,
  libraryOf,
  noticesFor,
  pathOfTheNotices,
  standardLibraryOfRust,
} from "lumeki/scripts/notices";

const root = join(import.meta.dirname, "..");
const folder = mkdtempSync(join(tmpdir(), "lumeki-notices-"));

after(() => {
  rmSync(folder, { recursive: true });
});

interface WrittenCrate {
  name: string;
  license: string;
  files: Record<string, string>;
}

function noticesOfACrate({ name, license, files }: WrittenCrate) {
  const source = join(folder, name);
  mkdirSync(source);
  for (const [file, text] of Object.entries(files))
    writeFileSync(join(source, file), text);
  const crate = {
    name,
    version: "1.2.3",
    license,
    repository: `https://code.example/${name}`,
    source: "registry",
    manifest_path: join(source, "Cargo.toml"),
  } satisfies Crate;
  return noticesFor([libraryOf(crate, folderOfLicenceTexts)]);
}

function checkOf(notices: string) {
  const kept = join(mkdtempSync(join(folder, "kept-")), "notices.md");
  writeFileSync(kept, notices);
  const { status, stderr } = spawnSync(
    process.execPath,
    ["scripts/check-notices.ts", kept],
    { cwd: root, encoding: "utf8" },
  );
  return { status, stderr };
}

test("package: The notices as they stand", () => {
  const { status, stderr } = checkOf(readFileSync(pathOfTheNotices, "utf8"));
  assert.equal(status, 0, stderr);
});

const linesOfMit = [
  "Copyright (c) 2014 The Authors of Dual",
  "",
  "Permission is hereby granted, free of charge, to any person",
];
const linesOfApache = ["Apache License", "Version 2.0, January 2004"];

test("package: The licence files of a crate", () => {
  const [, block] = noticesOfACrate({
    name: "dual",
    license: "MIT OR Apache-2.0",
    files: {
      "Cargo.toml": "",
      "LICENSE-MIT": linesOfMit.join("\n"),
      "LICENSE-APACHE": linesOfApache.join("\n"),
      "README.md": "A crate",
    },
  }).split(/^## /mu);
  assert.deepEqual(block.split("\n"), [
    "dual 1.2.3",
    "",
    "- Licence: MIT OR Apache-2.0",
    "- Source: https://code.example/dual",
    "- Crate: https://crates.io/crates/dual/1.2.3",
    "",
    "### LICENSE-APACHE of dual 1.2.3",
    "",
    ...linesOfApache.map((line) => `    ${line}` as const),
    "",
    "### LICENSE-MIT of dual 1.2.3",
    "",
    "    Copyright (c) 2014 The Authors of Dual",
    "",
    "    Permission is hereby granted, free of charge, to any person",
    "",
  ]);
});

function titlesOfTheNotices() {
  return Array.from(
    readFileSync(pathOfTheNotices, "utf8").matchAll(/^## (.+)$/gmu),
    ([, title]) => title,
  );
}

test("package: The crates that the parser names", () => {
  const named = Array.from(
    readFileSync(join(root, "parser", "Cargo.toml"), "utf8")
      .split("[dependencies]\n")[1]
      .split("\n\n")[0]
      .matchAll(/^(\S+) = .*?"=([\d.]+)"/gmu),
    ([, name, version]) => `${name} ${version}` as const,
  );
  assert.equal(named.length, 4);
  const titles = titlesOfTheNotices();
  for (const title of named) assert.ok(titles.includes(title), title);
});

test("package: A crate of a build script", () => {
  const names = titlesOfTheNotices().map((title) => title.split(" ")[0]);
  assert.ok(names.includes("phf"));
  for (const name of ["phf_codegen", "lumeki-parser"])
    assert.equal(names.includes(name), false, name);
});

test("package: A licence file of another name", () => {
  const notices = noticesOfACrate({
    name: "named",
    license: "MIT",
    files: {
      "Cargo.toml": "",
      LICENSE: "a",
      "licence.txt": "b",
      COPYING: "c",
      NOTICE: "d",
      UNLICENSE: "e",
      COPYRIGHT: "f",
      "README.md": "g",
    },
  });
  assert.deepEqual(
    Array.from(
      notices.matchAll(/^### (.+) of named 1\.2\.3$/gmu),
      ([, file]) => file,
    ),
    ["COPYING", "COPYRIGHT", "LICENSE", "NOTICE", "UNLICENSE", "licence.txt"],
  );
});

test("package: A crate that only another crate of the workspace asks for", () => {
  const names = titlesOfTheNotices().map((title) => title.split(" ")[0]);
  assert.equal(names.includes("serde"), false);
});

function startOf(file: string) {
  return readFileSync(join(folderOfLicenceTexts, file), "utf8")
    .split("\n")
    .slice(0, 2)
    .map((line) => (line === "" ? "" : (`    ${line.trimEnd()}` as const)));
}

test("package: A crate without a licence file", () => {
  const notices = noticesOfACrate({
    name: "bare",
    license: "MPL-2.0",
    files: { "Cargo.toml": "" },
  });
  assert.ok(
    notices.includes(
      ["### MPL-2.0.txt of bare 1.2.3", "", ...startOf("MPL-2.0.txt")].join(
        "\n",
      ),
    ),
    notices,
  );
  assert.throws(
    () =>
      noticesOfACrate({
        name: "other",
        license: "Zlib",
        files: { "Cargo.toml": "" },
      }),
    /other 1\.2\.3 carries no licence file, and .+ holds no text of Zlib/u,
  );
});

test("package: The standard library of Rust", () => {
  const [, version] =
    /^channel = "(.+)"$/mu.exec(
      readFileSync(join(root, "parser", "rust-toolchain.toml"), "utf8"),
    ) ?? [];
  const title = `The standard library of Rust ${version}`;
  const notices = noticesFor([standardLibraryOfRust()]);
  for (const part of [
    [
      `## ${title}`,
      "",
      "- Licence: MIT OR Apache-2.0",
      "- Source: https://github.com/rust-lang/rust",
    ],
    [
      `### LICENSE-APACHE of ${title}`,
      "",
      ...startOf("standard-library/LICENSE-APACHE"),
    ],
    [
      `### LICENSE-MIT of ${title}`,
      "",
      ...startOf("standard-library/LICENSE-MIT"),
    ],
  ])
    assert.ok(notices.includes(part.join("\n")), part.join("\n"));
  assert.ok(
    readFileSync(pathOfTheNotices, "utf8").endsWith(notices.split(/^## /mu)[1]),
  );
});

function partsOfTheNotices() {
  const notices = readFileSync(pathOfTheNotices, "utf8");
  const [head, first, ...rest] = notices.split(/^## /mu);
  const [heading] = first.split("\n");
  const [name] = heading.split(" ");
  return { head, first, rest, heading, name };
}

function noticesOf(head: string, blocks: string[]) {
  return [head, ...blocks].join("## ");
}

function assertRefusedWith(notices: string, line: string) {
  const { status, stderr } = checkOf(notices);
  assert.equal(status, 1, stderr);
  assert.ok(stderr.split("\n").includes(line), stderr);
}

test("package: A crate that the notices do not name", () => {
  const { head, first, rest, heading, name } = partsOfTheNotices();
  assertRefusedWith(
    noticesOf(head, rest),
    `the notices do not hold ${heading}`,
  );
  assertRefusedWith(
    noticesOf(head, [first.replaceAll(heading, `${name} 0.0.1`), ...rest]),
    `the notices do not hold ${heading}`,
  );
});

test("package: A crate that is not built in", () => {
  const { head, first, rest, heading } = partsOfTheNotices();
  assertRefusedWith(
    noticesOf(head, [
      first,
      first.replaceAll(heading, "left-out 9.9.9"),
      ...rest,
    ]),
    "the notices hold left-out 9.9.9, which the parser is not built from",
  );
});

test("package: A licence that is another", () => {
  const { head, first, rest, heading } = partsOfTheNotices();
  const refusal =
    `the notices of ${heading} are not what it states and carries` as const;
  assertRefusedWith(
    noticesOf(head, [
      first.replace(/^- Licence: .+$/mu, "- Licence: 0BSD"),
      ...rest,
    ]),
    refusal,
  );
  assertRefusedWith(
    noticesOf(head, [
      first.replace(/^ {4}\S.*$/mu, "    Another line"),
      ...rest,
    ]),
    refusal,
  );
});
