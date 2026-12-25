import type { Text } from "lumeki/src/nodes/character-data";
import type { Document } from "lumeki/src/nodes/document";
import type { DocumentFragment } from "lumeki/src/nodes/document-fragment";
import type { DocumentType } from "lumeki/src/nodes/document-type";
import type { Element } from "lumeki/src/nodes/element";
import type { Node } from "lumeki/src/nodes/node";
import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

export interface Tree {
  itself: () => Tree;
  page: Page;
  toChange: () => PageOfLinkedNodes;
  document: Document;
  nodeAt: (row: Row) => Node;
  nodeOrNull: (row: Row | undefined) => Node | null;
  elementAt: (row: Row) => Element;
  elementOrNull: (row: Row | undefined) => Element | null;
  textAt: (row: Row) => Text;
  doctypeOrNull: (row: Row | undefined) => DocumentType | null;
  contentOf: (template: Row) => DocumentFragment | undefined;
}
