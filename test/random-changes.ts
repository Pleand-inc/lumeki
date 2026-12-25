import {
  type Arbitrary,
  array,
  constant,
  constantFrom,
  nat,
  oneof,
  record,
  tuple,
} from "fast-check";

const namesOfElements = [
  "div",
  "P",
  "b",
  "ul",
  "li",
  "template",
  "select",
  "option",
  "input",
  "title",
  "br",
  "",
  "a b",
] as const;

const namesInANamespace = [
  "P",
  "li",
  "template",
  "title",
  "linearGradient",
  "",
  "a b",
] as const;

const namespaces = [
  "http://www.w3.org/1999/xhtml",
  "http://www.w3.org/2000/svg",
  "http://www.w3.org/1998/Math/MathML",
] as const;

const namesOfAttributes = [
  "id",
  "class",
  "title",
  "Lang",
  "data-n",
  "viewBox",
  "type",
  "",
  "a b",
] as const;

const values = ["", "a", "a b", "x < y & z", "i", 3, null] as const;

const aNode = record({ node: nat() });
const aChild = record({ child: nat() });
const nothing = record({ value: constant(null) });
const aValue = record({ value: constantFrom(...values) });
const aNamespace = record({ value: constantFrom(...namespaces) });
const aNameOfAnElement = record({ value: constantFrom(...namesOfElements) });
const aNameInANamespace = record({ value: constantFrom(...namesInANamespace) });
const aNameOfAnAttribute = record({
  value: constantFrom(...namesOfAttributes),
});

function changeOf<Given extends unknown[]>(
  member: string,
  given: Arbitrary<Given>,
) {
  return record({ holder: nat(), member: constant(member), given });
}

export const changes = array(
  oneof(
    {
      weight: 4,
      arbitrary: changeOf("createElement", tuple(aNameOfAnElement)),
    },
    {
      weight: 2,
      arbitrary: changeOf(
        "createElementNS",
        tuple(aNamespace, aNameInANamespace),
      ),
    },
    { weight: 2, arbitrary: changeOf("createTextNode", tuple(aValue)) },
    { weight: 8, arbitrary: changeOf("appendChild", tuple(aNode)) },
    {
      weight: 8,
      arbitrary: changeOf(
        "insertBefore",
        tuple(aNode, oneof(aChild, aNode, nothing)),
      ),
    },
    {
      weight: 4,
      arbitrary: changeOf(
        "append",
        array(oneof(aNode, aValue), { maxLength: 3 }),
      ),
    },
    {
      weight: 2,
      arbitrary: changeOf("removeChild", tuple(oneof(aChild, aNode))),
    },
    { weight: 1, arbitrary: changeOf("remove", tuple()) },
    {
      weight: 6,
      arbitrary: changeOf("setAttribute", tuple(aNameOfAnAttribute, aValue)),
    },
    {
      weight: 2,
      arbitrary: changeOf("removeAttribute", tuple(aNameOfAnAttribute)),
    },
    { weight: 1, arbitrary: changeOf("textContent", tuple(aValue)) },
    { weight: 2, arbitrary: changeOf("nodeValue", tuple(aValue)) },
  ),
  { minLength: 500, maxLength: 500, size: "max" },
);

export type Change = (typeof changes extends Arbitrary<infer Each>
  ? Each
  : never)[number];
