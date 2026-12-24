import { CharacterData, Comment, Text } from "lumeki/src/nodes/character-data";
import { Document } from "lumeki/src/nodes/document";
import { DocumentFragment } from "lumeki/src/nodes/document-fragment";
import { DocumentType } from "lumeki/src/nodes/document-type";
import { Element } from "lumeki/src/nodes/element";
import { holdOnly } from "lumeki/src/nodes/hold";
import { Attr, prototypesOfTheLists } from "lumeki/src/nodes/lists";
import { interfacesUpToTheElement, membersOf } from "lumeki/src/nodes/members";
import { Node } from "lumeki/src/nodes/node";
import { ParentNode } from "lumeki/src/nodes/parent-node";

const nameOfAType = new Map([
  [3, "a text"],
  [8, "a comment"],
  [9, "a document"],
  [10, "a doctype"],
  [11, "a fragment"],
]);

function nameOf(holder: unknown) {
  if (!Node.isNode(holder)) return "a node";
  return (
    nameOfAType.get(holder.nodeType) ??
    (`<${holder.nodeName.toLowerCase()}>` as const)
  );
}

for (const [prototype, name] of [
  [Node.prototype, "Node"],
  [ParentNode.prototype, "ParentNode"],
  [CharacterData.prototype, "CharacterData"],
  [Element.prototype, "Element"],
  [Document.prototype, "Document"],
  [DocumentFragment.prototype, "DocumentFragment"],
  [DocumentType.prototype, "DocumentType"],
  [Text.prototype, "Text"],
  [Comment.prototype, "Comment"],
] as const)
  holdOnly(prototype, {
    interfaceName: name,
    members: membersOf(name),
    nameOf,
  });

for (const [prototype, name, words] of [
  [prototypesOfTheLists.found, "NodeList", "a list of nodes"],
  [prototypesOfTheLists.children, "HTMLCollection", "a list of elements"],
  [prototypesOfTheLists.classes, "DOMTokenList", "a list of classes"],
  [prototypesOfTheLists.attributes, "NamedNodeMap", "a list of attributes"],
  [Attr.prototype, "Attr", "an attribute"],
] as const)
  holdOnly(prototype, {
    interfaceName: name,
    members: membersOf(name),
    nameOf: () => words,
  });

const membersOfOneInterface = new Map([["HTMLTemplateElement", ["content"]]]);

const descriptorsOfOneInterface = new Map(
  [...membersOfOneInterface].map(([name, members]) => [
    name,
    members.map((member) => {
      const held = Object.getOwnPropertyDescriptor(Element.prototype, member);
      Reflect.deleteProperty(Element.prototype, member);
      return { member, held };
    }),
  ]),
);

const classes = new Map([["Element", Element]]);

function classBelow(Above: typeof Element, name: string) {
  const Class = class extends Above {};
  Reflect.deleteProperty(Class.prototype, "constructor");
  for (const { member, held } of descriptorsOfOneInterface.get(name) ?? [])
    if (held !== undefined)
      Object.defineProperty(Class.prototype, member, held);
  holdOnly(Class.prototype, {
    interfaceName: name,
    members: membersOf(name),
    nameOf,
  });
  classes.set(name, Class);
  return Class;
}

export function classOf(name: string) {
  const known = classes.get(name);
  if (known !== undefined) return known;
  let Class = Element;
  for (const each of interfacesUpToTheElement(name))
    Class = classes.get(each) ?? classBelow(Class, each);
  return Class;
}
