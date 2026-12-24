import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  folderOfLicenceTexts,
  type MetadataOfCargo,
  noticesFor,
  pathOfTheNotices,
} from "lumeki/scripts/notices";

const root = join(import.meta.dirname, "..");
const folder = mkdtempSync(join(tmpdir(), "lumeki-notices-"));

interface WrittenCrate {
  name: string;
  license: string;
  files: Record<string, string>;
}

function crateWritten({ name, license, files }: WrittenCrate) {
  const source = join(folder, name);
  mkdirSync(source);
  for (const [file, text] of Object.entries(files))
    writeFileSync(join(source, file), text);
  return {
    id: name,
    name,
    version: "1.2.3",
    license,
    repository: `https://code.example/${name}`,
    manifest_path: join(source, "Cargo.toml"),
  } satisfies MetadataOfCargo["packages"][number];
}

function metadataOf(crate: MetadataOfCargo["packages"][number]) {
  return {
    packages: [crate],
    resolve: {
      root: "parser",
      nodes: [
        {
          id: "parser",
          deps: [{ pkg: crate.id, dep_kinds: [{ kind: null }] }],
        },
      ],
    },
  } satisfies MetadataOfCargo;
}

const linesOfMit = [
  "Copyright (c) 2014 The Authors of Dual",
  "",
  "Permission is hereby granted, free of charge, to any person",
];
const linesOfApache = ["Apache License", "Version 2.0, January 2004"];

test("package: The notices as they stand", () => {
  const { status, stderr } = checkOf(readFileSync(pathOfTheNotices, "utf8"));
  assert.equal(status, 0, stderr);
});

test("package: The licence files of a crate", () => {
  const notices = noticesFor(
    metadataOf(
      crateWritten({
        name: "dual",
        license: "MIT OR Apache-2.0",
        files: {
          "Cargo.toml": "",
          "LICENSE-MIT": linesOfMit.join("\n"),
          "LICENSE-APACHE": linesOfApache.join("\n"),
          "README.md": "A crate",
        },
      }),
    ),
    folderOfLicenceTexts,
  );
  const [, block] = notices.split(/^## /mu);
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

test("package: A crate without a licence file", () => {
  const notices = noticesFor(
    metadataOf(
      crateWritten({
        name: "bare",
        license: "MPL-2.0",
        files: { "Cargo.toml": "" },
      }),
    ),
    folderOfLicenceTexts,
  );
  const [first, second] = readFileSync(
    join(folderOfLicenceTexts, "MPL-2.0.txt"),
    "utf8",
  ).split("\n");
  assert.ok(
    notices.includes(
      [
        "### MPL-2.0.txt of bare 1.2.3",
        "",
        `    ${first}`,
        `    ${second}`,
      ].join("\n"),
    ),
    notices,
  );
  assert.throws(
    () =>
      noticesFor(
        metadataOf(
          crateWritten({
            name: "other",
            license: "Zlib",
            files: { "Cargo.toml": "" },
          }),
        ),
        folderOfLicenceTexts,
      ),
    /other 1\.2\.3 carries no licence file, and .+ holds no text of Zlib/u,
  );
});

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

function partsOfTheNotices() {
  const notices = readFileSync(pathOfTheNotices, "utf8");
  const [head, first, ...rest] = notices.split(/^## /mu);
  const [heading] = first.split("\n");
  const [name, version] = heading.split(" ");
  return { head, first, rest, heading, name, version };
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
    "the notices hold left-out 9.9.9, which the parser does not depend on",
  );
});

test("package: A licence that is another", () => {
  const { head, first, rest, heading } = partsOfTheNotices();
  const refusal =
    `the notices of ${heading} are not what the crate states and carries` as const;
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
