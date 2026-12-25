import assert from "node:assert/strict";
import { test } from "node:test";

import * as lumeki from "lumeki";
import { HTMLInputElement, NotHeldError, parse } from "lumeki";
import { Element } from "lumeki/src/nodes/element";
import {
  assertChangesNoDocument,
  assertIsNotHeld,
  called,
  firstIn,
  htmlOf,
  selectsOf,
} from "lumeki/test/fields";
import {
  elementOf,
  everyMemberOf,
  holdersBesideTheElements,
  tagsOfEachKind,
} from "lumeki/test/holders";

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
  for (const { kind, tag, type } of tagsOfEachKind())
    await context.test(`${kind} ${tag}`, () => {
      const element = elementOf({ kind, tag });
      assert.equal(element.localName, tag);
      assertAnswers(element, type, `<${tag.toLowerCase()}>`);
    });
});

test("missing-parts: A name that no browser has", () => {
  const paragraph = parse("<p>").querySelector("p");
  assert.ok(paragraph);
  assert.equal(Reflect.get(paragraph, "whatever"), undefined);
  assert.equal(Reflect.get(paragraph.children, "whatever"), undefined);
});

test("missing-parts: A member of one kind of element", () => {
  const document = parse('<a href="/">a</a><p>');
  const link = document.querySelector("a");
  const paragraph = document.querySelector("p");
  assert.ok(link);
  assert.ok(paragraph);
  assert.throws(() => Reflect.get(link, "href"), {
    name: "NotHeldError",
    message: "lumeki does not hold href of <a>",
  });
  assert.equal(Reflect.get(paragraph, "href"), undefined);
});

test("missing-parts: States, languages and pseudo-elements", async (context) => {
  const document = parse("<p>a</p>");
  for (const [selector, part] of [
    [":hover", ":hover"],
    [":valid", ":valid"],
    [":read-only", ":read-only"],
    [":lang(ko)", ":lang()"],
    ["p::before", "::before"],
    [":is(p, :focus)", ":focus"],
    [":where(p, :target)", ":target"],
    [":not(:invalid)", ":invalid"],
    [":has(:default)", ":default"],
  ] as const)
    await context.test(selector, () => {
      assert.throws(() => document.querySelector(selector), {
        name: "NotHeldError",
        message: `lumeki does not hold the selector ${part}`,
      });
    });
});

test("missing-parts: An assignment and a call", async (context) => {
  const document = parse('<p class="a" data-state="b">c</p>');
  const paragraph = firstIn(document, "p", Element);
  const { classList, dataset, firstChild } = paragraph;
  assert.ok(firstChild);
  const written = htmlOf(document);
  for (const [member, change] of [
    ...["className", "id", "outerHTML"].map(
      (each) => [each, () => Reflect.set(paragraph, each, "d")] as const,
    ),
    ["dataset.state", () => Reflect.set(dataset, "state", "d")] as const,
    ["data", () => Reflect.set(firstChild, "data", "d")] as const,
  ])
    await context.test(member, () => {
      assertChangesNoDocument(change, member);
      assert.equal(htmlOf(document), written);
    });
  for (const [holder, member] of [
    [classList, "add"],
    [paragraph, "prepend"],
    [paragraph, "before"],
    [paragraph, "after"],
    [paragraph, "replaceWith"],
    [paragraph, "replaceChildren"],
    [paragraph, "insertAdjacentHTML"],
  ] as const)
    await context.test(member, () => {
      assertIsNotHeld(() => called(holder, member, ["d"]), [member]);
      assert.equal(htmlOf(document), written);
    });
});

test("missing-parts: A change that is held", () => {
  const document = parse("<p>a</p>");
  const paragraph = firstIn(document, "p", Element);
  paragraph.setAttribute("class", "b");
  paragraph.innerHTML = "<i>c</i>";
  assert.equal(document.body.innerHTML, '<p class="b"><i>c</i></p>');
  paragraph.remove();
  assert.equal(document.querySelector("p"), null);
});

test("missing-parts: The state of a field", () => {
  const document = parse('<input name="a"><input type="checkbox">');
  const written = htmlOf(document);
  const text = firstIn(document, "[name=a]", HTMLInputElement);
  const checkbox = firstIn(document, "[type=checkbox]", HTMLInputElement);
  text.value = "b";
  checkbox.checked = true;
  assert.equal(text.value, "b");
  assert.equal(checkbox.checked, true);
  assert.equal(htmlOf(document), written);
});

function setterOf(html: string, selector: string) {
  const document = parse(html);
  const element = document.querySelector(selector);
  assert.ok(element, html);
  return {
    document,
    set: (member: string) => Reflect.set(element, member, ""),
  };
}

const membersThatStandInAnAttribute = [
  {
    html: "<input>",
    selector: "input",
    members: [
      "disabled",
      "required",
      "readOnly",
      "multiple",
      "type",
      "name",
      "defaultValue",
    ],
  },
  {
    html: '<input type="hidden">',
    selector: "input",
    members: ["defaultValue"],
  },
  {
    html: '<input type="checkbox">',
    selector: "input",
    members: ["defaultChecked"],
  },
  {
    html: "<select><option>a</option></select>",
    selector: "option",
    members: ["defaultSelected", "value"],
  },
  {
    html: "<form></form>",
    selector: "form",
    members: ["method", "enctype", "noValidate"],
  },
];

test("missing-parts: A member of a field that stands in an attribute", async (context) => {
  for (const { html, selector, members } of membersThatStandInAnAttribute)
    for (const member of members)
      await context.test(`${member} of ${html}`, () => {
        const { document, set } = setterOf(html, selector);
        const written = document.documentElement?.outerHTML;
        assertChangesNoDocument(() => set(member), member);
        assert.equal(document.documentElement?.outerHTML, written);
      });
  const { options } = selectsOf("<select><option>a</option></select>")[0];
  assert.throws(() => Object.assign(options, { length: 0 }), /length/u);
  assert.equal(options.length, 1);
});

const classOfEachTagWithMembersOfItsOwn = {
  form: lumeki.HTMLFormElement,
  input: lumeki.HTMLInputElement,
  textarea: lumeki.HTMLTextAreaElement,
  select: lumeki.HTMLSelectElement,
  option: lumeki.HTMLOptionElement,
  optgroup: lumeki.HTMLOptGroupElement,
  button: lumeki.HTMLButtonElement,
  fieldset: lumeki.HTMLFieldSetElement,
  output: lumeki.HTMLOutputElement,
  object: lumeki.HTMLObjectElement,
  template: lumeki.HTMLTemplateElement,
};

test("missing-parts: The class of each kind of element with members of its own", () => {
  const document = parse(
    "<form><input><textarea></textarea><select><optgroup><option>a</option></optgroup></select><button></button><fieldset></fieldset><output></output><object></object></form><template></template><p></p>",
  );
  const paragraph = document.querySelector("p");
  for (const [tag, Class] of Object.entries(
    classOfEachTagWithMembersOfItsOwn,
  )) {
    assert.ok(document.querySelector(tag) instanceof Class, tag);
    assert.equal(paragraph instanceof Class, false, tag);
  }
  assert.deepEqual(
    Object.keys(lumeki)
      .filter((name) => name.endsWith("Element"))
      .toSorted(),
    Object.values(classOfEachTagWithMembersOfItsOwn)
      .map(({ name }) => name)
      .toSorted(),
  );
});
