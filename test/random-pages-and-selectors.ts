import {
  array,
  constantFrom,
  letrec,
  oneof,
  option,
  record,
  tuple,
} from "fast-check";

const classes = ["a", "b", "A"] as const;
const ids = ["x", "y"] as const;
const commonTags = ["div", "li", "b"] as const;
const tagsOfAPage = [
  ...commonTags,
  ...commonTags,
  "p",
  "svg",
  "template",
] as const;

const attributes = record({
  class: option(array(constantFrom(...classes), { maxLength: 2 })),
  id: option(constantFrom(...ids)),
  type: option(constantFrom("text", "TEXT", "")),
  "data-n": option(constantFrom("a b", "a-b", "")),
}).map((each) =>
  Object.entries(each)
    .filter(([, value]) => value !== null)
    .map(
      ([name, value]) =>
        ` ${name}="${Array.isArray(value) ? value.join(" ") : (value ?? "")}"` as const,
    )
    .join(""),
);

const { nodes } = letrec<{ nodes: string; node: string; element: string }>(
  (tie) => ({
    nodes: array(tie("node"), { minLength: 1, maxLength: 5 }).map((each) =>
      each.join(""),
    ),
    node: oneof(
      { depthSize: "small", withCrossShrink: true },
      constantFrom("t", " ", "<!--c-->"),
      tie("element"),
      tie("element"),
    ),
    element: tuple(constantFrom(...tagsOfAPage), attributes, tie("nodes")).map(
      ([tag, written, inside]) =>
        `<${tag}${written}>${inside}</${tag}>` as const,
    ),
  }),
);

export const pages = tuple(constantFrom("<!doctype html>", ""), nodes).map(
  ([doctype, inside]) =>
    `${doctype}<body><div class="a"><li id="x">${inside}</li><b class="b">t</b></div>` as const,
);

const places = constantFrom(
  "1",
  "odd",
  "even",
  "2n+1",
  "-n+2",
  "n+2",
  "0",
  "3n-1",
);

const attributeTests = tuple(
  constantFrom("class", "id", "type", "data-n", "TYPE"),
  constantFrom("", "=", "~=", "|=", "^=", "$=", "*="),
  constantFrom("a", "b", "x", "text", "a b", ""),
  constantFrom("", " i", " s"),
).map(([name, operator, value, flag]) =>
  operator === ""
    ? (`[${name}]` as const)
    : (`[${name}${operator}"${value}"${flag}]` as const),
);

export const { list: selectors } = letrec<
  Record<"list" | "complex" | "compound" | "part" | "relative", string>
>((tie) => ({
  list: array(tie("complex"), { minLength: 1, maxLength: 2 }).map((each) =>
    each.join(", "),
  ),
  complex: tuple(
    tie("compound"),
    array(tuple(constantFrom(" ", " > ", " + ", " ~ "), tie("compound")), {
      maxLength: 2,
    }),
  ).map(
    ([first, others]) =>
      `${first}${others.map((each) => each.join("")).join("")}` as const,
  ),
  relative: tuple(constantFrom("", "> ", "+ ", "~ "), tie("complex")).map(
    (each) => each.join(""),
  ),
  compound: tuple(
    constantFrom(...commonTags, "*", "*", "*", "LI", "p", "svg"),
    oneof(constantFrom([]), array(tie("part"), { maxLength: 2 })),
  ).map(([type, parts]) => `${type}${parts.join("")}` as const),
  part: oneof(
    { depthSize: "small", withCrossShrink: true },
    constantFrom(...classes).map((name) => `.${name}` as const),
    constantFrom(...ids).map((name) => `#${name}` as const),
    attributeTests,
    constantFrom(
      ":scope",
      ":root",
      ":empty",
      ":first-child",
      ":last-child",
      ":only-child",
      ":first-of-type",
      ":last-of-type",
      ":only-of-type",
    ),
    tuple(
      constantFrom(
        ":nth-child",
        ":nth-last-child",
        ":nth-of-type",
        ":nth-last-of-type",
      ),
      places,
    ).map(([name, place]) => `${name}(${place})` as const),
    tuple(
      constantFrom(":nth-child", ":nth-last-child"),
      places,
      tie("list"),
    ).map(([name, place, list]) => `${name}(${place} of ${list})` as const),
    tuple(constantFrom(":is", ":where", ":not"), tie("list")).map(
      ([name, list]) => `${name}(${list})` as const,
    ),
    tie("relative").map((each) => `:has(${each})` as const),
  ),
}));
