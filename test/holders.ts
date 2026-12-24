import assert from "node:assert/strict";

import { parse } from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };

const interfaces = new Map(Object.entries(members.interfaces));

export function everyMemberOf(name: string) {
  const reached = new Set([name]);
  for (const each of reached)
    for (const parent of interfaces.get(each)?.parents ?? [])
      reached.add(parent);
  return new Set(
    [...reached].flatMap((each) => interfaces.get(each)?.members ?? []),
  );
}

export function holdersBesideTheElements() {
  const document = parse(
    '<!doctype html><p class="a">b<!--c--></p><template></template>',
  );
  const { doctype } = document;
  const paragraph = document.querySelector("p");
  const fragment = document.querySelector("template")?.content;
  assert.ok(doctype);
  assert.ok(paragraph);
  assert.ok(fragment);
  const { firstChild, lastChild } = paragraph;
  assert.ok(firstChild);
  assert.ok(lastChild);
  return [
    { type: "Document", kind: "a document", holder: document },
    { type: "DocumentType", kind: "a doctype", holder: doctype },
    { type: "DocumentFragment", kind: "a fragment", holder: fragment },
    { type: "Text", kind: "a text", holder: firstChild },
    { type: "Comment", kind: "a comment", holder: lastChild },
    {
      type: "NodeList",
      kind: "a list of nodes",
      holder: document.querySelectorAll("p"),
    },
    {
      type: "HTMLCollection",
      kind: "a list of elements",
      holder: paragraph.children,
    },
    {
      type: "DOMTokenList",
      kind: "a list of classes",
      holder: paragraph.classList,
    },
    {
      type: "NamedNodeMap",
      kind: "a list of attributes",
      holder: paragraph.attributes,
    },
    { type: "Attr", kind: "an attribute", holder: paragraph.attributes[0] },
  ];
}
