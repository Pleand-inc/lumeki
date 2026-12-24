import assert from "node:assert/strict";
import { test } from "node:test";

import { type Element, NotHeldError, parse } from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };
import { everyMemberOf, holdersBesideTheElements } from "lumeki/test/holders";

function assertAnswers(holder: object, name: string, kind: string) {
  const all = everyMemberOf(name);
  assert.ok(all.size > 0, `the types name no member of ${name}`);
  for (const member of all) {
    try {
      assert.notEqual(
        Reflect.get(holder, member),
        undefined,
        `${member} of ${name}`,
      );
    } catch (error) {
      assert.ok(error instanceof NotHeldError, `${member} of ${name}`);
      assert.equal(error.message, `lumeki does not hold ${member} of ${kind}`);
    }
  }
}

test("missing-parts: Each member that the types name", async (context) => {
  for (const { holder, type, kind } of holdersBesideTheElements())
    await context.test(type, () => {
      assertAnswers(holder, type, kind);
    });
  for (const kind of ["html", "svg", "mathml"] as const)
    for (const [tag, name] of Object.entries(members.interfaceOfATag[kind]))
      await context.test(`${kind} ${tag}`, () => {
        const element = elementOf(kind, tag);
        assert.equal(element.localName, tag);
        assertAnswers(element, name, `<${tag.toLowerCase()}>`);
      });
});

const pageAround = {
  html: (tag: string) => pageWithATagOfHtml.get(tag) ?? `<body><${tag}>`,
  svg: (tag: string) => `<svg><${tag}/></svg>`,
  mathml: (tag: string) => `<math><${tag}/></math>`,
};

const pageWithATagOfHtml = new Map([
  ...["html", "head", "body"].map((tag) => [tag, ""] as const),
  ...["frame", "frameset"].map(
    (tag) => [tag, "<frameset><frame></frameset>"] as const,
  ),
  ...[
    "caption",
    "colgroup",
    "col",
    "tbody",
    "thead",
    "tfoot",
    "tr",
    "td",
    "th",
  ].map((tag) => [tag, `<table><${tag}>`] as const),
]);

function elementOf(kind: keyof typeof pageAround, tag: string) {
  const found = Array.from(
    parse(pageAround[kind](tag)).querySelectorAll("*"),
  ).findLast((element: Element) => element.localName === tag);
  assert.ok(found, `no page makes ${tag}`);
  return found;
}

test("missing-parts: A name that no browser has", () => {
  const paragraph = parse("<p>").querySelector("p");
  assert.ok(paragraph);
  assert.equal(Reflect.get(paragraph, "whatever"), undefined);
});

test("missing-parts: A member of one kind of element", () => {
  const document = parse("<input value=a><p>");
  const field = document.querySelector("input");
  const paragraph = document.querySelector("p");
  assert.ok(field);
  assert.ok(paragraph);
  assert.throws(() => Reflect.get(field, "value"), {
    name: "NotHeldError",
    message: "lumeki does not hold value of <input>",
  });
  assert.equal(Reflect.get(paragraph, "value"), undefined);
});

test("missing-parts: States, languages and pseudo-elements", async (context) => {
  const document = parse("<p>a</p>");
  for (const [selector, part] of [
    [":hover", ":hover"],
    [":checked", ":checked"],
    [":disabled", ":disabled"],
    [":lang(ko)", ":lang()"],
    ["p::before", "::before"],
    [":is(p, :focus)", ":focus"],
    [":where(p, :target)", ":target"],
    [":not(:checked)", ":checked"],
    [":has(:enabled)", ":enabled"],
  ] as const)
    await context.test(selector, () => {
      assert.throws(() => document.querySelector(selector), {
        name: "NotHeldError",
        message: `lumeki does not hold the selector ${part}`,
      });
    });
});

interface ElementOfABrowser {
  setAttribute: (name: string, value: string) => void;
  remove: () => void;
}

interface ClassesOfABrowser {
  add: (name: string) => void;
}

function isUsedAsInABrowser(element: object): element is ElementOfABrowser {
  return "setAttribute" in element && "remove" in element;
}

function areUsedAsInABrowser(classes: object): classes is ClassesOfABrowser {
  return "add" in classes;
}

test("missing-parts: An assignment and a call", async (context) => {
  const document = parse('<p class="a" data-state="b">c</p>');
  const paragraph = document.querySelector("p");
  assert.ok(paragraph);
  const { classList, dataset } = paragraph;
  assert.ok(isUsedAsInABrowser(paragraph));
  assert.ok(areUsedAsInABrowser(classList));
  const written = document.documentElement?.outerHTML;
  for (const [member, change] of [
    ["textContent", () => Reflect.set(paragraph, "textContent", "d")],
    ["dataset.state", () => Reflect.set(dataset, "state", "d")],
    ["setAttribute", () => paragraph.setAttribute("class", "d")],
    ["add", () => classList.add("d")],
    ["remove", () => paragraph.remove()],
  ] as const)
    await context.test(member, () => {
      assert.throws(change, (error) => {
        assert.ok(error instanceof Error);
        assert.ok(error.message.includes(member), error.message);
        return true;
      });
      assert.equal(document.documentElement?.outerHTML, written);
    });
});
