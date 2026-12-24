import type { Document } from "lumeki/src/nodes/document";
import type { DocumentFragment } from "lumeki/src/nodes/document-fragment";
import type { DocumentType } from "lumeki/src/nodes/document-type";
import type { Element } from "lumeki/src/nodes/element";
import type { Node } from "lumeki/src/nodes/node";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

export interface Tree {
  itself: () => Tree;
  page: Page;
  document: Document;
  nodeAt: (row: Row) => Node;
  nodeOrNull: (row: Row | undefined) => Node | null;
  elementAt: (row: Row) => Element;
  elementOrNull: (row: Row | undefined) => Element | null;
  doctypeOrNull: (row: Row | undefined) => DocumentType | null;
  documentAround: (row: Row) => Document | null;
  contentOf: (template: Row) => DocumentFragment | undefined;
}
