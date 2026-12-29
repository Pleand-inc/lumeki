import { classOfATag } from "lumeki/src/forms/elements/classes-of-the-tags";
import { holdTheFieldsOf } from "lumeki/src/forms/fields-of-a-table";
import { StateOfTheNodes } from "lumeki/src/forms/state";
import { isLinked, linkedNodesOf } from "lumeki/src/linked-node";
import { Comment, Text } from "lumeki/src/nodes/character-data";
import { Document } from "lumeki/src/nodes/document";
import { DocumentFragment } from "lumeki/src/nodes/document-fragment";
import { DocumentType } from "lumeki/src/nodes/document-type";
import { Element } from "lumeki/src/nodes/element";
import { rowOf } from "lumeki/src/nodes/keys";
import { interfaceOf } from "lumeki/src/nodes/members";
import type { Node } from "lumeki/src/nodes/node";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";
import type { PageOfATable } from "lumeki/src/page-of-a-table";
import { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

type ClassOf<Kind> = abstract new (...values: never[]) => Kind;

export class NodesOfAPage implements Tree {
  readonly itself: Tree["itself"];
  page: PageOfATable | PageOfLinkedNodes;
  readonly document: Document;
  readonly #elementsOfTheTable = new Map<Row, Node>();
  readonly #otherNodesOfTheTable = new Map<Row, Node>();

  constructor(page: PageOfATable) {
    this.itself = () => this;
    this.page = page;
    this.document = new Document(this, page.document);
    this.#otherNodesOfTheTable.set(page.document, this.document);
  }

  toChange() {
    if (this.page instanceof PageOfLinkedNodes) return this.page;
    const linkedNodeOf = linkedNodesOf(this.page);
    for (const known of [
      this.#elementsOfTheTable,
      this.#otherNodesOfTheTable,
    ]) {
      for (const [row, node] of known) {
        const linked = linkedNodeOf(row);
        linked.node = node;
        node[rowOf] = linked;
      }
      known.clear();
    }
    const fields = new StateOfTheNodes();
    holdTheFieldsOf(this.page, linkedNodeOf, fields);
    const page = new PageOfLinkedNodes(
      linkedNodeOf(this.page.document),
      fields,
      this.page.isInQuirksMode,
    );
    this.page = page;
    return page;
  }

  #madeFor(row: Row) {
    const tree = this.itself();
    const kind = tree.page.kindOf(row);
    switch (kind) {
      case "nothing":
        throw new TypeError("a node was wanted, and this is nothing");
      case "document":
        return tree.document;
      case "doctype":
        return new DocumentType(tree, row);
      case "fragment":
        return new DocumentFragment(tree, row);
      case "text":
        return new Text(tree, row);
      case "comment":
        return new Comment(tree, row);
      default: {
        const Class = classOfATag(interfaceOf(kind, tree.page.nameOf(row)));
        return new Class(tree, row);
      }
    }
  }

  nodeAt(row: Row) {
    if (isLinked(row)) return (row.node ??= this.#madeFor(row));
    const known = this.page.isElement(row)
      ? this.#elementsOfTheTable
      : this.#otherNodesOfTheTable;
    const found = known.get(row);
    if (found !== undefined) return found;
    const made = this.#madeFor(row);
    known.set(row, made);
    return made;
  }

  #at<Kind extends Node>(row: Row, Class: ClassOf<Kind>) {
    const node = this.nodeAt(row);
    if (!(node instanceof Class))
      throw new TypeError(
        `a node of another kind was wanted, and this is a ${this.page.kindOf(row)}`,
      );
    return node;
  }

  nodeOrNull(row: Row | undefined) {
    return row === undefined ? null : this.nodeAt(row);
  }

  elementAt(row: Row) {
    return this.#at(row, Element);
  }

  elementOrNull(row: Row | undefined) {
    return row === undefined ? null : this.elementAt(row);
  }

  textAt(row: Row) {
    return this.#at(row, Text);
  }

  doctypeOrNull(row: Row | undefined) {
    return row === undefined ? null : this.#at(row, DocumentType);
  }

  contentOf(template: Row) {
    const content = this.page.contentOf(template);
    return content === undefined
      ? undefined
      : this.#at(content, DocumentFragment);
  }
}
