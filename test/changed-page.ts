import type { Document } from "lumeki";
import { called, memberOf } from "lumeki/test/fields";
import type { Change } from "lumeki/test/random-changes";
import { type AnyNode, everyNodeIn } from "lumeki/test/relations";

function isANode(value: unknown): value is AnyNode {
  return typeof value === "object" && value !== null && "childNodes" in value;
}

const settersOfAText = new Set(["textContent", "nodeValue"]);
const membersThatTakeOut = new Set(["textContent", "remove"]);

export class ChangedPage {
  readonly #document: AnyNode;
  readonly #html: AnyNode;
  readonly #partsThatStay: Set<unknown>;
  readonly #nodes = new Array<AnyNode>();
  readonly #places = new Map<unknown, unknown>();

  constructor(document: Document | globalThis.Document) {
    const { documentElement, head, body } = document;
    this.#document = document;
    this.#html = documentElement;
    this.#partsThatStay = new Set([documentElement, head, body]);
    this.#know(document);
  }

  #know(root: AnyNode) {
    for (const node of everyNodeIn(root)) {
      if (!this.#places.has(node)) {
        this.#places.set(node, this.#nodes.length);
        this.#nodes.push(node);
      }
      const content =
        node.nodeName === "TEMPLATE" ? memberOf(node, "content") : null;
      if (isANode(content)) this.#know(content);
    }
  }

  #thatMove(nodes: Iterable<AnyNode>) {
    return Array.from(nodes).filter((node) => !this.#partsThatStay.has(node));
  }

  #holderOf({ member, holder }: Change) {
    if (member.startsWith("create")) return this.#document;
    const nodes = membersThatTakeOut.has(member)
      ? this.#thatMove(this.#nodes)
      : this.#nodes;
    const holders = nodes.filter((node) => member in node);
    const inTheDocument = new Set(everyNodeIn(this.#document));
    const isAnywhere = holder % 4 === 0 || membersThatTakeOut.has(member);
    const chosen = isAnywhere
      ? holders
      : holders.filter((node) => inTheDocument.has(node));
    return chosen[holder % chosen.length];
  }

  #argumentOf(given: Change["given"][number], holder: AnyNode) {
    if ("value" in given) return given.value;
    if ("child" in given) {
      const children = this.#thatMove(holder.childNodes);
      return children.at(given.child % (children.length || 1)) ?? null;
    }
    const nodes = this.#thatMove(this.#nodes);
    return nodes[given.node % nodes.length];
  }

  #answerOf(change: Change, holder: AnyNode) {
    const { member, given } = change;
    const values = given.map((each) => this.#argumentOf(each, holder));
    try {
      if (settersOfAText.has(member))
        return Reflect.set(holder, member, values[0]);
      const answer = called(holder, member, values);
      if (!isANode(answer)) return answer;
      this.#know(answer);
      return this.#places.get(answer);
    } catch (error) {
      return typeof error === "object" && error !== null
        ? memberOf(error, "name")
        : error;
    }
  }

  outcomeOf(change: Change) {
    const holder = this.#holderOf(change);
    const answer = this.#answerOf(change, holder);
    this.#know(holder);
    return {
      holder: this.#places.get(holder),
      answer,
      html: memberOf(this.#html, "outerHTML"),
    };
  }
}
