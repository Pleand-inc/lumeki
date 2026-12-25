import {
  type DocumentType,
  type Element,
  HTMLTemplateElement,
  type Node,
} from "lumeki";

const prefixOfANamespace = new Map([
  ["http://www.w3.org/2000/svg", "svg "],
  ["http://www.w3.org/1998/Math/MathML", "math "],
]);

const attributeWithANamespace =
  /^(?:xlink:(?:actuate|arcrole|href|role|show|title|type)|xml:(?:lang|space)|xmlns:xlink)$/u;

function linesOfTheAttributes(element: Element) {
  const isForeign = prefixOfANamespace.has(element.namespaceURI ?? "");
  return Array.from(element.attributes)
    .map(({ name, value }) => {
      const shown =
        isForeign && attributeWithANamespace.test(name)
          ? name.replace(":", " ")
          : name;
      return `${shown}="${value}"` as const;
    })
    .toSorted();
}

function linesOfANode(node: Node) {
  if (isElement(node)) {
    const prefix = prefixOfANamespace.get(node.namespaceURI ?? "") ?? "";
    return [
      `<${prefix}${node.localName}>` as const,
      ...linesOfTheAttributes(node).map((line) => `  ${line}` as const),
    ];
  }
  if (node.nodeType === node.COMMENT_NODE)
    return [`<!-- ${node.nodeValue ?? ""} -->` as const];
  return [`"${node.nodeValue ?? ""}"` as const];
}

function isElement(node: Node): node is Element {
  return node.nodeType === node.ELEMENT_NODE;
}

function isDoctype(node: Node): node is DocumentType {
  return node.nodeType === node.DOCUMENT_TYPE_NODE;
}

function lineOfTheDoctype({ name, publicId, systemId }: DocumentType) {
  const ids =
    publicId === "" && systemId === ""
      ? ""
      : (` "${publicId}" "${systemId}"` as const);
  return `<!DOCTYPE ${name}${ids}>` as const;
}

function childrenIn(node: Node) {
  const content =
    node instanceof HTMLTemplateElement ? node.content : undefined;
  return content === undefined
    ? Array.from(node.childNodes, (child) => ({ child, isOfATemplate: false }))
    : [{ child: content, isOfATemplate: true }];
}

export function treeAsHtml5libWritesIt(root: Node) {
  const lines = new Array<string>();
  const write = (node: Node, indent: string) => {
    for (const { child, isOfATemplate } of childrenIn(node)) {
      if (isDoctype(child)) lines.push(`| ${lineOfTheDoctype(child)}`);
      else if (isOfATemplate) lines.push(`| ${indent}content`);
      else
        lines.push(
          ...linesOfANode(child).map((line) => `| ${indent}${line}` as const),
        );
      write(child, `${indent}  `);
    }
  };
  write(root, "");
  return lines.join("\n");
}
