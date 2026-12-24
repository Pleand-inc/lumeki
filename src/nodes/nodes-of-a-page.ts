import { classOfATag } from "lumeki/src/forms/elements/classes-of-the-tags";
import { Comment, Text } from "lumeki/src/nodes/character-data";
import { Document } from "lumeki/src/nodes/document";
import { DocumentFragment } from "lumeki/src/nodes/document-fragment";
import { DocumentType } from "lumeki/src/nodes/document-type";
import { interfaceOf } from "lumeki/src/nodes/members";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

function madeOnce<Made>(make: (row: Row) => Made) {
  const known = new Map<Row, Made>();
  return (row: Row) => {
    const found = known.get(row);
    if (found !== undefined) return found;
    const made = make(row);
    known.set(row, made);
    return made;
  };
}

export class NodesOfAPage implements Tree {
  readonly itself: Tree["itself"];
  readonly page: Page;
  readonly document: Document;
  readonly nodeAt: Tree["nodeAt"];
  readonly elementAt: Tree["elementAt"];
  readonly doctypeOrNull: Tree["doctypeOrNull"];
  readonly contentOf: Tree["contentOf"];

  constructor(page: Page) {
    const textAt = madeOnce((row) => new Text(this, row));
    const commentAt = madeOnce((row) => new Comment(this, row));
    const doctypeAt = madeOnce((row) => new DocumentType(this, row));
    const fragmentAt = madeOnce((row) => new DocumentFragment(this, row));

    this.itself = () => this;
    this.page = page;
    this.document = new Document(this, page.document);
    this.elementAt = madeOnce((row) => {
      const kind = page.kindOf(row);
      if (kind !== "html" && kind !== "svg" && kind !== "mathml")
        throw new TypeError(`an element was wanted, and this is a ${kind}`);
      const Class = classOfATag(interfaceOf(kind, page.nameOf(row)));
      return new Class(this, row);
    });
    this.nodeAt = (row) => {
      switch (page.kindOf(row)) {
        case "document":
          return this.document;
        case "doctype":
          return doctypeAt(row);
        case "fragment":
          return fragmentAt(row);
        case "text":
          return textAt(row);
        case "comment":
          return commentAt(row);
        default:
          return this.elementAt(row);
      }
    };
    this.doctypeOrNull = (row) => (row === undefined ? null : doctypeAt(row));
    this.contentOf = (template) => {
      const content = page.contentOf(template);
      return content === undefined ? undefined : fragmentAt(content);
    };
  }

  nodeOrNull(row: Row | undefined) {
    return row === undefined ? null : this.nodeAt(row);
  }

  elementOrNull(row: Row | undefined) {
    return row === undefined ? null : this.elementAt(row);
  }

  documentAround(row: Row) {
    return row === this.page.document ? null : this.document;
  }
}
