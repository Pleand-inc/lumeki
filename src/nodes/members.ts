import data from "lumeki/src/members-of-the-dom.json" with { type: "json" };

const interfaces = new Map(Object.entries(data.interfaces));

const interfaceOfATag = {
  html: new Map(Object.entries(data.interfaceOfATag.html)),
  svg: new Map(Object.entries(data.interfaceOfATag.svg)),
  mathml: new Map(Object.entries(data.interfaceOfATag.mathml)),
};

export type KindOfAnElement = keyof typeof interfaceOfATag;

export function isKindOfAnElement(kind: string): kind is KindOfAnElement {
  return Object.hasOwn(interfaceOfATag, kind);
}

export function interfaceOf(kind: KindOfAnElement, tag: string) {
  return interfaceOfATag[kind].get(tag) ?? data.interfaceOfAnotherTag[kind];
}

function parentsOf(name: string) {
  return interfaces.get(name)?.parents ?? [];
}

export function membersOf(name: string) {
  const reached = new Set([name]);
  for (const each of reached)
    for (const parent of parentsOf(each)) reached.add(parent);
  return new Set(
    [...reached].flatMap((each) => interfaces.get(each)?.members ?? []),
  );
}

export function interfacesUpToTheElement(name: string) {
  const line = [name];
  while (line[0] !== "Element") line.unshift(parentsOf(line[0])[0]);
  return line;
}
