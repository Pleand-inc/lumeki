import type { Element } from "lumeki/src/nodes/element";
import type { Node } from "lumeki/src/nodes/node";
import { wordsOf } from "lumeki/src/words";

const waysOverAList = {
  forEach: Array.prototype.forEach,
  entries: Array.prototype.entries,
  keys: Array.prototype.keys,
  values: Array.prototype.values,
};

export interface HTMLCollection<Item> extends ArrayLike<Item>, Iterable<Item> {}

export interface NodeList<Item>
  extends
    ArrayLike<Item>,
    Iterable<Item>,
    Pick<readonly Item[], keyof typeof waysOverAList> {}

export interface DOMTokenList extends NodeList<string> {
  contains: (word: string) => boolean;
  toString: () => string;
}

export class Attr {
  readonly name: string;
  readonly value: string;

  constructor(name: string, value: string) {
    this.name = name;
    this.value = value;
    Object.freeze(this);
  }
}

export type NamedNodeMap = HTMLCollection<Attr>;

function prototypeNamed(name: string, members: object) {
  const { [name]: List } = { [name]: function () {} };
  const prototype = Object.defineProperties(
    {},
    {
      constructor: { value: List },
      ...Object.getOwnPropertyDescriptors(members),
      [Symbol.iterator]: { value: Array.prototype.values },
      [Symbol.toStringTag]: { value: name },
    },
  );
  List.prototype = prototype;
  return prototype;
}

const prototypeOfNodes = prototypeNamed("NodeList", waysOverAList);

export const prototypesOfTheLists = {
  childNodes: prototypeOfNodes,
  found: prototypeOfNodes,
  children: prototypeNamed("HTMLCollection", {}),
  classes: prototypeNamed("DOMTokenList", {
    ...waysOverAList,
    contains: Array.prototype.includes,
  }),
  attributes: prototypeNamed("NamedNodeMap", {}),
};

interface Lists {
  childNodes: NodeList<Node>;
  found: NodeList<Element>;
  children: HTMLCollection<Element>;
  classes: DOMTokenList;
  attributes: NamedNodeMap;
}

function isTheList<Name extends keyof Lists>(
  items: object,
  name: Name,
): items is Lists[Name] {
  return Object.getPrototypeOf(items) === prototypesOfTheLists[name];
}

function madeInto<Name extends keyof Lists>(items: object, name: Name) {
  Object.setPrototypeOf(items, prototypesOfTheLists[name]);
  Object.freeze(items);
  if (!isTheList(items, name)) throw new TypeError(`this is no list: ${name}`);
  return items;
}

export function listOf<Name extends keyof Lists>(
  name: Name,
  items: readonly Lists[Name][0][],
) {
  return madeInto(items, name);
}

export function classesIn(text: string) {
  const words = [...new Set(wordsOf(text))];
  Object.defineProperty(words, "toString", { value: () => text });
  return listOf("classes", words);
}
