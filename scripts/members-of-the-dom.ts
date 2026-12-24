import {
  interfacesOfTheDom,
  tagsOf,
} from "lumeki/scripts/interfaces-of-the-dom";

const interfacesOfTheOtherKinds = [
  "Document",
  "DocumentFragment",
  "DocumentType",
  "Text",
  "Comment",
  "NodeList",
  "HTMLCollection",
  "HTMLFormControlsCollection",
  "HTMLOptionsCollection",
  "DOMTokenList",
  "NamedNodeMap",
  "Attr",
];

const mapsOfTheTags = {
  html: ["HTMLElementTagNameMap", "HTMLElementDeprecatedTagNameMap"],
  svg: ["SVGElementTagNameMap"],
  mathml: ["MathMLElementTagNameMap"],
};

const interfacesOfOtherTags = {
  html: "HTMLElement",
  svg: "SVGElement",
  mathml: "MathMLElement",
};

export function membersOfTheDom() {
  const interfaces = interfacesOfTheDom();
  const tags = Object.fromEntries(
    Object.entries(mapsOfTheTags).map(([kind, maps]) => [
      kind,
      Object.fromEntries(
        maps
          .flatMap((map) => tagsOf(interfaces, map))
          .map((entry) => [entry.tag, entry.interface]),
      ),
    ]),
  );
  const reached = new Set([
    ...interfacesOfTheOtherKinds,
    ...Object.values(interfacesOfOtherTags),
    ...Object.values(tags).flatMap((map) => Object.values(map)),
  ]);
  for (const name of reached)
    for (const parent of interfaces.get(name)?.parents ?? [])
      reached.add(parent);
  const members = Object.fromEntries(
    [...reached].toSorted().map((name) => [
      name,
      {
        parents: [...(interfaces.get(name)?.parents ?? [])],
        members: [...(interfaces.get(name)?.members ?? [])].toSorted(),
      },
    ]),
  );
  return {
    interfaceOfATag: tags,
    interfaceOfAnotherTag: interfacesOfOtherTags,
    interfaces: members,
  };
}
