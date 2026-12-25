import { randomUUID } from "node:crypto";

import type { Placed } from "lumeki/test/relations";

interface ReadNode {
  nodeType: PropertyKey;
  nodeName: string;
  childNodes: Iterable<ReadNode>;
}

interface ParentToChange<Each> {
  appendChild: (child: Each) => unknown;
  insertBefore: (child: Each, before: Each) => unknown;
}

export interface ElementToChange<Each> extends ParentToChange<Each> {
  textContent: string | null;
  firstChild: { nodeValue: string | null } | null;
  lastChild: unknown;
  parentNode: ParentToChange<Each> | null;
  setAttribute: (name: string, value: string) => void;
  remove: () => void;
}

interface ListToChange<Each>
  extends Placed<Each>, Pick<ParentToChange<Each>, "appendChild"> {
  firstElementChild: Placed<Each> | null;
}

interface BodyToChange<Each> extends ParentToChange<Each> {
  firstElementChild: ListToChange<Each> | null;
  innerHTML: string;
}

export interface DocumentToChange<
  Each extends ElementToChange<Each>,
> extends ReadNode {
  body: BodyToChange<Each>;
  createElement: (name: string) => Each;
  getElementById: (id: string) => unknown;
  querySelector: (selector: string) => unknown;
  querySelectorAll: (selector: string) => ArrayLike<unknown>;
}

function countOfTheNodes(root: ReadNode) {
  const nodes = [root];
  for (const node of nodes)
    for (const child of node.childNodes)
      if (child.nodeType !== 0 && child.nodeName !== "") nodes.push(child);
  return nodes.length;
}

function everyPlace(length: ArrayLike<unknown>["length"]) {
  return Array.from({ length }, (_, place) => place);
}

const childrenOfAnElement = 4;

function loadOfChanges<Each extends ElementToChange<Each>>(
  document: DocumentToChange<Each>,
) {
  const elements = new Array<Each>();
  for (const place of everyPlace(5000)) {
    const element = document.createElement(place % 5 === 0 ? "section" : "div");
    element.setAttribute("class", `item item-${String(place % 7)}`);
    element.setAttribute("data-n", String(place));
    element.textContent = `Item ${String(place)}`;
    const parent =
      place < childrenOfAnElement
        ? document.body
        : elements[Math.floor(place / childrenOfAnElement) - 1];
    parent.appendChild(element);
    elements.push(element);
  }
  for (const [place, element] of elements.entries()) {
    const { firstChild } = element;
    const text = `Changed ${String(place)} & <more>` as const;
    if (place % 2 !== 0 || firstChild === null) continue;
    if (firstChild === element.lastChild) element.textContent = text;
    else firstChild.nodeValue = text;
  }
  for (const [place, element] of elements.entries())
    if (place % 3 === 2) element.remove();
  for (const place of everyPlace(1000)) {
    const sibling = elements[place * 3];
    const inserted = document.createElement("p");
    inserted.setAttribute("id", `new-${String(place)}`);
    inserted.setAttribute("title", 'a "quoted" title');
    inserted.textContent = `New ${String(place)}`;
    sibling.parentNode?.insertBefore(inserted, sibling);
  }
}

function changesAndReadsInTurn<Each extends ElementToChange<Each>>(
  document: DocumentToChange<Each>,
) {
  const list = document.body.firstElementChild;
  const first = list?.firstElementChild;
  if (!list || !first) throw new Error("the page has no list with an item");
  return everyPlace(300).map((turn) => {
    const id = `added-${String(turn)}` as const;
    const item = document.createElement("li");
    item.setAttribute("class", "added");
    item.setAttribute("id", id);
    item.textContent = `Added ${String(turn)}`;
    list.appendChild(item);
    const answers = [
      document.querySelector(`#${id}`) === item,
      document.getElementById(id) === item,
      document.querySelectorAll(".added").length,
      first.compareDocumentPosition(item),
      list.contains(item),
    ];
    if (turn % 3 === 2) item.remove();
    return answers;
  });
}

function elementsPutInAndTakenOut<Each extends ElementToChange<Each>>(
  document: DocumentToChange<Each>,
) {
  for (const time of everyPlace(20)) {
    const elements = everyPlace(1000).map((place) => {
      const element = document.createElement("div");
      element.setAttribute("data-n", String(place));
      element.textContent = `Item ${String(place)} of ${String(time)}`;
      document.body.appendChild(element);
      return element;
    });
    for (const element of elements) element.remove();
  }
}

interface OwnerOfFields {
  elements: ArrayLike<unknown>;
}

function ownsFields(element: object): element is OwnerOfFields {
  return "elements" in element;
}

function fieldsOfFormsPutInAndTakenOut<Each extends ElementToChange<Each>>(
  document: DocumentToChange<Each>,
) {
  return everyPlace(2000).filter(() => {
    const field = document.createElement("input");
    field.setAttribute("name", randomUUID());
    const form = document.createElement("form");
    form.appendChild(field);
    document.body.appendChild(form);
    const isRead = ownsFields(form) && form.elements[0] === field;
    form.remove();
    return isRead;
  }).length;
}

export function worksOn<Each extends ElementToChange<Each>>(
  document: DocumentToChange<Each>,
) {
  return {
    read: () => countOfTheNodes(document),
    appendAndRead: () => {
      document.body.appendChild(document.createElement("p"));
      return countOfTheNodes(document);
    },
    makeAndRead: () => {
      document.createElement("p");
      return countOfTheNodes(document);
    },
    makeALoadOfChanges: () => {
      loadOfChanges(document);
      return "changed";
    },
    changeAndReadInTurn: () => changesAndReadsInTurn(document),
    putInAndTakeOut: () => {
      elementsPutInAndTakenOut(document);
      return "taken out";
    },
    putFormsInAndTakeOut: () => fieldsOfFormsPutInAndTakenOut(document),
  };
}
