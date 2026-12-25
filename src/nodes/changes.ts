import { holdTheFieldsOf } from "lumeki/src/forms/fields-of-a-table";
import {
  isTag,
  refuseToLeaveATypeThatIsNotHeld,
  rootOf,
} from "lumeki/src/forms/kinds";
import { linkedNodesOf } from "lumeki/src/linked-node";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { isKindOfAnElement } from "lumeki/src/nodes/members";
import { kindOfTheNamespace, nameOfAnAttribute } from "lumeki/src/nodes/names";
import type { Node } from "lumeki/src/nodes/node";
import { NotHeldError } from "lumeki/src/not-held-error";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import { PageOfATable } from "lumeki/src/page-of-a-table";
import type { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";
import { numbersInside, type Place } from "lumeki/src/parser";
import { lowerCased, textOf } from "lumeki/src/words";

const namesThatAreTaken = {
  "an element":
    /^(?:[A-Za-z][^\0\t\n\f\r />]*|[:_\u0080-\u{10ffff}][A-Za-z0-9\-.:_\u0080-\u{10ffff}]*)$/u,
  "an attribute": /^[^\0\t\n\f\r />=]+$/u,
  "a prefix": /^[^\0\t\n\f\r />]+$/u,
};

function refuseANameFor(part: keyof typeof namesThatAreTaken, name: string) {
  if (!namesThatAreTaken[part].test(name))
    throw new DOMException(
      `${JSON.stringify(name)} is no name for ${part}`,
      "InvalidCharacterError",
    );
}

function prefixIn(name: string) {
  const colon = name.indexOf(":");
  if (colon === -1) {
    refuseANameFor("an element", name);
    return undefined;
  }
  const prefix = name.slice(0, colon);
  refuseANameFor("a prefix", prefix);
  refuseANameFor("an element", name.slice(colon + 1));
  return prefix;
}

export function htmlElementMadeIn(document: Node, name: string) {
  const inLowerCase = lowerCased(name);
  refuseANameFor("an element", inLowerCase);
  const tree = document[treeOf];
  return tree.elementAt(tree.toChange().addElement("html", inLowerCase));
}

export function elementMadeIn(
  document: Node,
  namespace: string | null,
  name: string,
) {
  const prefix = prefixIn(name);
  const kind = kindOfTheNamespace(namespace);
  if (kind === undefined)
    throw new NotHeldError(`an element of the namespace ${String(namespace)}`);
  if (prefix !== undefined)
    throw new NotHeldError(`an element with the prefix ${prefix}`);
  const tree = document[treeOf];
  return tree.elementAt(tree.toChange().addElement(kind, name));
}

export function textMadeIn(node: Node, data: unknown) {
  const tree = node[treeOf];
  return tree.textAt(tree.toChange().addText(textOf(data)));
}

function refusedByTheHierarchy(message: string) {
  return new DOMException(message, "HierarchyRequestError");
}

function refuseAnotherDocument(parent: Node, children: readonly Node[]) {
  if (children.some((child) => child[treeOf] !== parent[treeOf]))
    throw new NotHeldError("a node of one document in another document");
}

function isAroundOrTheSame(page: Page, around: Row, row: Row) {
  let at = row;
  while (at !== around) {
    const above = page.parentOf(at) ?? page.templateOf(at);
    if (above === undefined) return false;
    at = above;
  }
  return true;
}

function refuseAParent(page: Page, parent: Row, child: Row) {
  const kind = page.kindOf(parent);
  if (!page.isElement(parent) && kind !== "document" && kind !== "fragment")
    throw refusedByTheHierarchy(`a ${kind} takes no children`);
  if (isAroundOrTheSame(page, child, parent))
    throw refusedByTheHierarchy("a node cannot stand inside itself");
}

interface Insertion {
  child: Row;
  parent: Row;
  next: Row | undefined;
}

function fitsIntoADocument(page: Page, { child, parent, next }: Insertion) {
  const isADoctype = (row: Row) => page.kindOf(row) === "doctype";
  const isAnElement = (row: Row) => page.isElement(row);
  const siblings = page.childrenOf(parent);
  const place = next === undefined ? siblings.length : siblings.indexOf(next);
  if (isADoctype(child))
    return (
      !siblings.some(isADoctype) && !siblings.slice(0, place).some(isAnElement)
    );
  const given =
    page.kindOf(child) === "fragment" ? page.childrenOf(child) : [child];
  if (given.some((row) => page.kindOf(row) === "text")) return false;
  const elements = given.filter(isAnElement).length;
  return (
    elements === 0 ||
    (elements === 1 &&
      !siblings.some(isAnElement) &&
      !siblings.slice(place).some(isADoctype))
  );
}

function refuseAChild(page: Page, insertion: Insertion) {
  const kind = page.kindOf(insertion.child);
  if (kind === "document")
    throw refusedByTheHierarchy("a document stands inside no node");
  if (page.kindOf(insertion.parent) === "document") {
    if (!fitsIntoADocument(page, insertion))
      throw refusedByTheHierarchy(
        `a document takes no ${kind} at this place, beside what it holds`,
      );
  } else if (kind === "doctype")
    throw refusedByTheHierarchy("a doctype stands in a document alone");
}

function refuseAnInsertion(child: Node, parent: Node, before: Node | null) {
  refuseAnotherDocument(parent, [child]);
  const { page } = parent[treeOf];
  refuseAParent(page, parent[rowOf], child[rowOf]);
  if (before !== null && before.parentNode !== parent)
    throw new DOMException(
      "the node to insert before is no child of this node",
      "NotFoundError",
    );
  refuseAChild(page, {
    child: child[rowOf],
    parent: parent[rowOf],
    next: before?.[rowOf],
  });
}

export function insert(child: Node, parent: Node, before: Node | null) {
  refuseAnInsertion(child, parent, before);
  const page = parent[treeOf].toChange();
  const row = child[rowOf];
  const next = before === child ? page.nextOf(row) : before?.[rowOf];
  const rows = page.kindOf(row) === "fragment" ? page.childrenOf(row) : [row];
  for (const each of rows) page.putIn(each, { parent: parent[rowOf], next });
}

export function append(parent: Node, children: readonly Node[]) {
  refuseAnotherDocument(parent, children);
  if (children.length === 1) insert(children[0], parent, null);
  if (children.length < 2) return;
  const tree = parent[treeOf];
  const fragment = tree.nodeAt(tree.toChange().addFragment());
  for (const child of children) insert(child, fragment, null);
  insert(fragment, parent, null);
}

export function takeOutOfItsParent(node: Node) {
  if (node.parentNode === null) return;
  const page = node[treeOf].toChange();
  page.takeOut([node[rowOf]]);
}

export function takeOut(child: Node, parent: Node) {
  if (child.parentNode !== parent)
    throw new DOMException(
      "the node to remove is no child of this node",
      "NotFoundError",
    );
  takeOutOfItsParent(child);
}

function replaceTheChildren(
  page: PageOfLinkedNodes,
  parent: Row,
  children: readonly Row[],
) {
  page.takeOut(page.childrenOf(parent));
  for (const child of children) page.putIn(child, { parent, next: undefined });
}

export function setTextInside(node: Node, text: unknown) {
  const data = textOf(text ?? "");
  const page = node[treeOf].toChange();
  replaceTheChildren(
    page,
    node[rowOf],
    data === "" ? [] : [page.addText(data)],
  );
}

function isInTheContentOfATemplate(page: Page, row: Row) {
  return page.templateOf(rootOf(page, row)) !== undefined;
}

function isAnAnnotationInHtml(page: Page, element: Row) {
  const encoding = lowerCased(page.attributeOf(element, "encoding") ?? "");
  return (
    page.kindOf(element) === "mathml" &&
    page.nameOf(element) === "annotation-xml" &&
    (encoding === "text/html" || encoding === "application/xhtml+xml")
  );
}

function contextOf(page: Page, element: Row) {
  if (isAnAnnotationInHtml(page, element))
    return { kind: "svg", name: "foreignObject" } as const;
  const kind = page.kindOf(element);
  if (!isKindOfAnElement(kind))
    throw new TypeError(`an element was wanted, and this is a ${kind}`);
  return { kind, name: page.nameOf(element) };
}

function placeInside(page: Page, element: Row) {
  return {
    ...contextOf(page, element),
    isInQuirksMode:
      page.isInQuirksMode && !isInTheContentOfATemplate(page, element),
    isInAForm: page
      .elementsFrom(element)
      .some((row) => isTag(page, row, "form")),
  } satisfies Place;
}

export function setHtmlInside(element: Node, html: unknown) {
  const text = html === null ? "" : textOf(html);
  const place = placeInside(element[treeOf].page, element[rowOf]);
  const table = new PageOfATable(numbersInside(place, text));
  const page = element[treeOf].toChange();
  const parent = page.contentOf(element[rowOf]) ?? element[rowOf];
  const linkedNodeOf = linkedNodesOf(table);
  holdTheFieldsOf(table, linkedNodeOf, page.fields);
  const fragment = linkedNodeOf(table.document);
  replaceTheChildren(page, parent, page.childrenOf(fragment));
}

export function setCharacterData(node: Node, data: unknown) {
  const page = node[treeOf].toChange();
  page.setCharacterData(node[rowOf], textOf(data ?? ""));
}

function refuseAnotherType(element: Node, type: string | undefined) {
  refuseToLeaveATypeThatIsNotHeld(element[treeOf].page, element[rowOf], type);
}

export function setAttribute(element: Node, name: string, value: unknown) {
  refuseANameFor("an attribute", name);
  const attribute = {
    name: nameOfAnAttribute(element, name),
    value: textOf(value),
  };
  if (attribute.name === "type") refuseAnotherType(element, attribute.value);
  const page = element[treeOf].toChange();
  page.setAttribute(element[rowOf], attribute);
}

export function removeAttribute(element: Node, name: string) {
  const written = nameOfAnAttribute(element, name);
  if (written === "type") refuseAnotherType(element, undefined);
  const page = element[treeOf].toChange();
  page.removeAttribute(element[rowOf], written);
}
