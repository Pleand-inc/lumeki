import assert from "node:assert/strict";

import {
  type Element,
  HTMLFormElement,
  HTMLSelectElement,
  HTMLTemplateElement,
  parse,
} from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };

const interfaces = new Map(Object.entries(members.interfaces));

const pageWithATagOfHtml = new Map([
  ...["html", "head", "body"].map((tag) => [tag, ""] as const),
  ...["frame", "frameset"].map(
    (tag) => [tag, "<frameset><frame></frameset>"] as const,
  ),
  ...[
    "caption",
    "colgroup",
    "col",
    "tbody",
    "thead",
    "tfoot",
    "tr",
    "td",
    "th",
  ].map((tag) => [tag, `<table><${tag}>`] as const),
]);

const pageAround = {
  html: (tag: string) =>
    pageWithATagOfHtml.get(tag) ?? (`<body><${tag}>` as const),
  svg: (tag: string) => `<svg><${tag}/></svg>` as const,
  mathml: (tag: string) => `<math><${tag}/></math>` as const,
};

const kindsOfATag = ["html", "svg", "mathml"] as const;

export function tagsOfEachKind() {
  return kindsOfATag.flatMap((kind) =>
    Object.entries(members.interfaceOfATag[kind]).map(([tag, type]) => ({
      kind,
      tag,
      type,
    })),
  );
}

type TagOfAKind = Pick<ReturnType<typeof tagsOfEachKind>[0], "kind" | "tag">;

export function elementOf({ kind, tag }: TagOfAKind) {
  const found = Array.from(
    parse(pageAround[kind](tag)).querySelectorAll("*"),
  ).findLast((element: Element) => element.localName === tag);
  assert.ok(found, `no page makes ${tag}`);
  return found;
}

export function everyMemberOf(name: string) {
  const reached = new Set([name]);
  for (const each of reached)
    for (const parent of interfaces.get(each)?.parents ?? [])
      reached.add(parent);
  return new Set(
    [...reached].flatMap((each) => interfaces.get(each)?.members ?? []),
  );
}

export function contentOf(template: Element | null | undefined) {
  return template instanceof HTMLTemplateElement ? template.content : undefined;
}

export function formWithFieldsUnderNames() {
  const form = parse(
    '<form><input name="mail"><input id="code"></form>',
  ).querySelector("form");
  assert.ok(form instanceof HTMLFormElement);
  return [form, form.elements];
}

function listsOfFields() {
  const document = parse("<form><select><option>a</option></select></form>");
  const form = document.querySelector("form");
  const select = document.querySelector("select");
  assert.ok(form instanceof HTMLFormElement);
  assert.ok(select instanceof HTMLSelectElement);
  return [
    {
      type: "HTMLFormControlsCollection",
      kind: "a list of fields",
      holder: form.elements,
    },
    {
      type: "HTMLOptionsCollection",
      kind: "a list of options",
      holder: select.options,
    },
  ];
}

export function holdersBesideTheElements() {
  const document = parse(
    '<!doctype html><p class="a">b<!--c--></p><template></template>',
  );
  const { doctype } = document;
  const paragraph = document.querySelector("p");
  const fragment = contentOf(document.querySelector("template"));
  assert.ok(doctype);
  assert.ok(paragraph);
  assert.ok(fragment);
  const { firstChild, lastChild } = paragraph;
  assert.ok(firstChild);
  assert.ok(lastChild);
  return [
    ...listsOfFields(),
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
