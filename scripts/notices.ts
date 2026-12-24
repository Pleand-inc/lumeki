import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { z } from "zod";

const crateOfCargo = z.object({
  name: z.string(),
  version: z.string(),
  license: z.string().nullable(),
  repository: z.string().nullable(),
  source: z.string().nullable(),
  manifest_path: z.string(),
});

const metadataOfCargo = z.object({ packages: z.array(crateOfCargo) });

export type Crate = z.infer<typeof crateOfCargo>;

const root = join(import.meta.dirname, "..");
const parser = join(root, "parser");
const targetOfTheParser = "wasm32-unknown-unknown";

export const pathOfTheNotices = join(root, "THIRD-PARTY-NOTICES.md");

export const folderOfLicenceTexts = join(parser, "licences");

type CommandOfRust = "cargo" | "rustc";

function answerOf(command: CommandOfRust, given: string[]) {
  const { error, status, stdout } = spawnSync(command, given, {
    cwd: parser,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "inherit"],
  });
  if (error !== undefined) throw error;
  if (status !== 0)
    throw new Error(`${command} ${given[0]} failed for the parser`);
  return stdout;
}

function titleOf({ name, version }: Pick<Crate, "name" | "version">) {
  return `${name} ${version}` as const;
}

function titlesOfTheLinkedCrates() {
  return new Set(
    answerOf("cargo", [
      "tree",
      "--locked",
      "--package",
      "lumeki-parser",
      "--edges",
      "normal",
      "--target",
      targetOfTheParser,
      "--prefix",
      "none",
      "--format",
      "{p}",
    ])
      .split("\n")
      .map((line) => line.split(" ", 2).join(" ").replace(" v", " ")),
  );
}

function cratesOfTheParser() {
  const linked = titlesOfTheLinkedCrates();
  return metadataOfCargo
    .parse(
      JSON.parse(
        answerOf("cargo", [
          "metadata",
          "--locked",
          "--format-version",
          "1",
          "--filter-platform",
          targetOfTheParser,
        ]),
      ),
    )
    .packages.filter(
      (crate) => crate.source !== null && linked.has(titleOf(crate)),
    )
    .toSorted((one, other) => titleOf(one).localeCompare(titleOf(other), "en"));
}

const startOfALicenceFile =
  /^(?:licen[cs]e|copying|notice|unlicense|copyright)/iu;

interface LicenceFile {
  name: string;
  text: string;
}

function licenceFilesIn(folder: string) {
  return readdirSync(folder)
    .filter((name) => startOfALicenceFile.test(name))
    .toSorted()
    .map(
      (name) =>
        ({
          name,
          text: readFileSync(join(folder, name), "utf8"),
        }) satisfies LicenceFile,
    );
}

type StatedPart = "license" | "repository";

function statedBy(crate: Crate, part: StatedPart) {
  const stated = crate[part];
  if (stated === null) throw new Error(`${titleOf(crate)} states no ${part}`);
  return stated;
}

function fileOfTheLicence(crate: Crate, texts: string) {
  const license = statedBy(crate, "license");
  const name = `${license}.txt` as const;
  const path = join(texts, name);
  if (!existsSync(path))
    throw new Error(
      `${titleOf(crate)} carries no licence file, and ${texts} holds no text of ${license}`,
    );
  return [{ name, text: readFileSync(path, "utf8") } satisfies LicenceFile];
}

interface Library {
  title: string;
  stated: string[];
  files: LicenceFile[];
}

export function libraryOf(crate: Crate, texts: string) {
  const carried = licenceFilesIn(dirname(crate.manifest_path));
  return {
    title: titleOf(crate),
    stated: [
      `- Licence: ${statedBy(crate, "license")}` as const,
      `- Source: ${statedBy(crate, "repository")}` as const,
      `- Crate: https://crates.io/crates/${crate.name}/${crate.version}` as const,
    ],
    files: carried.length > 0 ? carried : fileOfTheLicence(crate, texts),
  } satisfies Library;
}

export function standardLibraryOfRust() {
  const [, version] = answerOf("rustc", ["--version"]).split(" ");
  return {
    title: `The standard library of Rust ${version}` as const,
    stated: [
      "- Licence: MIT OR Apache-2.0",
      "- Source: https://github.com/rust-lang/rust",
    ],
    files: licenceFilesIn(join(folderOfLicenceTexts, "standard-library")),
  } satisfies Library;
}

export function librariesOfTheParser() {
  return [
    ...cratesOfTheParser().map((crate) =>
      libraryOf(crate, folderOfLicenceTexts),
    ),
    standardLibraryOfRust(),
  ];
}

function asACodeBlock(text: string) {
  return text
    .trimEnd()
    .split(/\r?\n/u)
    .map((line) =>
      line.trim() === "" ? "" : (`    ${line.trimEnd()}` as const),
    )
    .join("\n");
}

function blockOf({ title, stated, files }: Library) {
  return [
    `## ${title}` as const,
    "",
    ...stated,
    ...files.flatMap(({ name, text }) => [
      "",
      `### ${name} of ${title}` as const,
      "",
      asACodeBlock(text),
    ]),
    "",
  ].join("\n");
}

const head = [
  "# Third-party notices",
  "",
  "The WebAssembly file of the parser of lumeki (`parser/out/parser_bg.wasm`) is built from the crates below and from the standard library of Rust. Each block gives the licence as its crate states it, where the source is, and the licence files that the crate carries.",
  "",
  "`pnpm run notices:write` writes this file.",
  "",
  "",
].join("\n");

export function noticesFor(libraries: Library[]) {
  return `${head}${libraries.map(blockOf).join("\n")}` as const;
}

function blocksOf(notices: string) {
  return new Map(
    notices
      .split(/^## /mu)
      .slice(1)
      .map((block) => [block.slice(0, block.indexOf("\n")), block]),
  );
}

function headOf(notices: string) {
  return notices.split(/^## /mu)[0];
}

interface Notices {
  written: string;
  kept: string;
}

export function differencesBetween({ written, kept }: Notices) {
  const expected = blocksOf(written);
  const found = blocksOf(kept);
  return [
    ...(headOf(written) === headOf(kept)
      ? []
      : ["the head of the notices is another"]),
    ...Array.from(expected).flatMap(([title, block]) => {
      if (!found.has(title))
        return [`the notices do not hold ${title}` as const];
      return found.get(title) === block
        ? []
        : [
            `the notices of ${title} are not what it states and carries` as const,
          ];
    }),
    ...Array.from(found.keys())
      .filter((title) => !expected.has(title))
      .map(
        (title) =>
          `the notices hold ${title}, which the parser is not built from` as const,
      ),
  ];
}
