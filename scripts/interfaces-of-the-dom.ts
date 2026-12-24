import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);

function pathOfTheTypes() {
  const packagesOfThePlatforms = join(
    dirname(require.resolve("tsrs/package.json")),
    "..",
    "@tsrs",
  );
  const types = readdirSync(packagesOfThePlatforms)
    .map((name) => join(packagesOfThePlatforms, name, "lib.dom.d.ts"))
    .find((path) => existsSync(path));
  if (types === undefined)
    throw new Error(
      `no package in ${packagesOfThePlatforms} holds lib.dom.d.ts` as const,
    );
  return types;
}

const header = /^interface (\w+)(?:<[^{]*?>)?(?: extends ([^{]+))? \{$/u;
const member = /^ {4}(?:(?:readonly|get|set) )*"?([\w$-]+)"?\??\s*[(:<]/u;
const memberOfATagMap = /^ {4}"([^"]+)": (\w+);$/u;

function namesIn(extended: string | undefined) {
  return (extended ?? "")
    .replace(/<[^<>]*>/gu, "")
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
}

function bodiesIn(types: string) {
  const lines = types.replace(/\/\*[\s\S]*?\*\//gu, "").split("\n");
  return lines.flatMap((line, place) => {
    const found = header.exec(line);
    if (found === null) return [];
    const end = lines.indexOf("}", place);
    return [
      {
        name: found[1],
        parents: namesIn(found[2]),
        body: lines.slice(place + 1, end),
      },
    ];
  });
}

export function interfacesOfTheDom() {
  const interfaces = new Map<
    string,
    { parents: Set<string>; members: Set<string>; body: string[] }
  >();
  for (const { name, parents, body } of bodiesIn(
    readFileSync(pathOfTheTypes(), "utf8"),
  )) {
    const known = interfaces.get(name) ?? {
      parents: new Set(),
      members: new Set(),
      body: [],
    };
    interfaces.set(name, known);
    for (const parent of parents) known.parents.add(parent);
    known.body.push(...body);
    for (const line of body) {
      const found = member.exec(line);
      if (found !== null) known.members.add(found[1]);
    }
  }
  return interfaces;
}

export type InterfacesOfTheDom = ReturnType<typeof interfacesOfTheDom>;

export function tagsOf(interfaces: InterfacesOfTheDom, map: string) {
  return (interfaces.get(map)?.body ?? []).flatMap((line) => {
    const found = memberOfATagMap.exec(line);
    return found === null ? [] : [{ tag: found[1], interface: found[2] }];
  });
}
