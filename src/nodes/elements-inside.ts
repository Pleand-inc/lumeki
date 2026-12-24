import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf } from "lumeki/src/nodes/lists";
import type { Node } from "lumeki/src/nodes/node";
import type { Test } from "lumeki/src/selectors/asked";
import { hasClasses } from "lumeki/src/selectors/attribute-tests";
import { lowerCased, wordsOf } from "lumeki/src/words";

function elementsInside(node: Node, holds: Test) {
  const tree = node[treeOf];
  const { page } = tree;
  const around = node[rowOf];
  return listOf(
    "children",
    page
      .rowsInside(
        around,
        (row) => page.isElement(row) && holds(row, { page, scope: around }),
      )
      .map((row) => tree.elementAt(row)),
  );
}

export function elementsOfTheTag(node: Node, name: string) {
  const lower = lowerCased(name);
  return elementsInside(
    node,
    (row, { page }) =>
      name === "*" ||
      page.nameOf(row) === (page.kindOf(row) === "html" ? lower : name),
  );
}

export function elementsOfTheClasses(node: Node, names: string) {
  const wanted = wordsOf(names);
  const holds = hasClasses(wanted);
  return elementsInside(
    node,
    (row, asked) => wanted.length > 0 && holds(row, asked),
  );
}

export function elementOfTheId(node: Node, id: string) {
  const tree = node[treeOf];
  const { page } = tree;
  return tree.elementOrNull(
    id === ""
      ? undefined
      : page.firstRowInside(
          node[rowOf],
          (row) => page.isElement(row) && page.attributeOf(row, "id") === id,
        ),
  );
}
