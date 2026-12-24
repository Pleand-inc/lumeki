import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { z } from "zod";

const metadataOfCargo = z.object({
  packages: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      version: z.string(),
      license: z.string().nullable(),
      repository: z.string().nullable(),
      manifest_path: z.string(),
    }),
  ),
  resolve: z.object({
    root: z.string(),
    nodes: z.array(
      z.object({
        id: z.string(),
        deps: z.array(
          z.object({
            pkg: z.string(),
            dep_kinds: z.array(z.object({ kind: z.string().nullable() })),
          }),
        ),
      }),
    ),
  }),
});

export type MetadataOfCargo = z.infer<typeof metadataOfCargo>;

type Crate = MetadataOfCargo["packages"][number];

const root = join(import.meta.dirname, "..");

export const pathOfTheNotices = join(root, "THIRD-PARTY-NOTICES.md");

export const folderOfLicenceTexts = join(root, "parser", "licences");

export function metadataOfTheParser() {
  const { error, status, stdout } = spawnSync(
    "cargo",
    [
      "metadata",
      "--format-version",
      "1",
      "--locked",
      "--filter-platform",
      "wasm32-unknown-unknown",
      "--manifest-path",
      join(root, "parser", "Cargo.toml"),
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  if (error !== undefined) throw error;
  if (status !== 0) throw new Error("cargo metadata failed for the parser");
  return metadataOfCargo.parse(JSON.parse(stdout));
}

function idsThatAreBuiltIn({ resolve }: MetadataOfCargo) {
  const depsOf = new Map(resolve.nodes.map(({ id, deps }) => [id, deps]));
  const found = new Set<string>();
  const waiting = [resolve.root];
  for (let id = waiting.pop(); id !== undefined; id = waiting.pop()) {
    if (found.has(id)) continue;
    found.add(id);
    for (const { pkg, dep_kinds: kinds } of depsOf.get(id) ?? [])
      if (kinds.some(({ kind }) => kind === null)) waiting.push(pkg);
  }
  found.delete(resolve.root);
  return found;
}

function cratesOf(metadata: MetadataOfCargo) {
  const ids = idsThatAreBuiltIn(metadata);
  return metadata.packages
    .filter(({ id }) => ids.has(id))
    .toSorted(
      (one, other) =>
        one.name.localeCompare(other.name, "en") ||
        one.version.localeCompare(other.version, "en"),
    );
}

const startOfALicenceFile =
  /^(?:licen[cs]e|copying|notice|unlicense|copyright)/iu;

interface LicenceFile {
  name: string;
  text: string;
}

function filesOfTheCrate({ manifest_path: manifest }: Crate) {
  const folder = dirname(manifest);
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
  if (stated === null)
    throw new Error(`${crate.name} ${crate.version} states no ${part}`);
  return stated;
}

function fileOfTheLicence(crate: Crate, texts: string) {
  const license = statedBy(crate, "license");
  const name = `${license}.txt` as const;
  const path = join(texts, name);
  if (!existsSync(path))
    throw new Error(
      `${crate.name} ${crate.version} carries no licence file, and ${texts} holds no text of ${license}`,
    );
  return [{ name, text: readFileSync(path, "utf8") } satisfies LicenceFile];
}

function licenceFilesOf(crate: Crate, texts: string) {
  const carried = filesOfTheCrate(crate);
  return carried.length > 0 ? carried : fileOfTheLicence(crate, texts);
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

function headingOf({ name, version }: Crate) {
  return `${name} ${version}` as const;
}

function blockOf(crate: Crate, texts: string) {
  return [
    `## ${headingOf(crate)}` as const,
    "",
    `- Licence: ${statedBy(crate, "license")}` as const,
    `- Source: ${statedBy(crate, "repository")}` as const,
    `- Crate: https://crates.io/crates/${crate.name}/${crate.version}` as const,
    ...licenceFilesOf(crate, texts).flatMap(({ name, text }) => [
      "",
      `### ${name} of ${headingOf(crate)}` as const,
      "",
      asACodeBlock(text),
    ]),
    "",
  ].join("\n");
}

const head = [
  "# Third-party notices",
  "",
  "The WebAssembly file of the parser of lumeki (`parser/out/parser_bg.wasm`) is built from the crates below. Each block gives the licence of a crate as the crate states it, where its source is, and the licence files that the crate carries.",
  "",
  "`pnpm run notices:write` writes this file.",
  "",
  "",
].join("\n");

export function noticesFor(metadata: MetadataOfCargo, texts: string) {
  return `${head}${cratesOf(metadata)
    .map((crate) => blockOf(crate, texts))
    .join("\n")}` as const;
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
    ...Array.from(expected).flatMap(([crate, block]) => {
      if (!found.has(crate))
        return [`the notices do not hold ${crate}` as const];
      return found.get(crate) === block
        ? []
        : [
            `the notices of ${crate} are not what the crate states and carries` as const,
          ];
    }),
    ...Array.from(found.keys())
      .filter((crate) => !expected.has(crate))
      .map(
        (crate) =>
          `the notices hold ${crate}, which the parser does not depend on` as const,
      ),
  ];
}
