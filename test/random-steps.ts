import { parse } from "lumeki";
import { typesWithoutATextOfTheirOwn } from "lumeki/test/fields";
import {
  type MemberThatIsSet,
  PageOfFields,
  type Step,
} from "lumeki/test/steps-on-a-page-of-fields";

const kindsOfSequences = {
  changes: { seeds: [1, 2, 3], sequencesOfASeed: 2000, shareOfMembers: 0 },
  "changes and members that write": {
    seeds: [4, 5, 6],
    sequencesOfASeed: 1000,
    shareOfMembers: 0.45,
  },
} as const;

export type KindOfSequences = keyof typeof kindsOfSequences;

const shareOfResets = 0.25;

const mostSteps = 12;

const mostTries = 200;

const pages = [
  '<!doctype html><body><form data-key="f" id="f"><input data-key="a" name="a" value=" x "><input data-key="r1" type="radio" name="r" value="1" checked><input data-key="r2" type="radio" name="r" value="2"><input data-key="c" type="checkbox" name="c" checked><textarea data-key="t" name="t">t</textarea></form><form data-key="g" id="g"><input data-key="r3" type="radio" name="r" value="3" checked><input data-key="r4" type="radio" name="q" value="4" checked></form><div data-key="d"></div>',
  '<!doctype html><body><form data-key="f" id="f"><select data-key="s" name="s"><option data-key="o1" value="1">1</option><option data-key="o2" value="2">2</option><optgroup data-key="u"><option data-key="o3" value="3">3</option></optgroup></select></form><form data-key="g" id="g"><select data-key="m" name="m" multiple><option data-key="p1" value="1" selected>1</option><option data-key="p2" value="2" selected>2</option></select></form><div data-key="d"></div>',
  '<!doctype html><body><form data-key="f" id="f"><fieldset data-key="e"><input data-key="a" type="email" name="a" value="a@b.c, d@e.f"><input data-key="b" type="number" name="b" value="abc"><input data-key="h" type="hidden" name="h" value="h"></fieldset><select data-key="s" name="s" required><option data-key="o1" value="">-</option><option data-key="o2" value="2" selected>2</option><option data-key="o3" value="3" disabled>3</option></select><textarea data-key="t" name="t"></textarea></form><div data-key="d" id="g"><input data-key="r1" type="radio" name="r" value="1" required><input data-key="r2" type="radio" name="r" value="2" checked></div>',
  '<!doctype html><body><form data-key="f" id="f"><input data-key="r1" type="radio" name="r" value="1" checked><input data-key="a" name="a" form="g" value="1"><div data-key="d"><input data-key="r2" type="radio" name="r" value="2" form="g" checked><input data-key="r3" type="radio" name="r" value="3" checked></div></form><form data-key="g" id="g"><input data-key="r4" type="radio" name="r" value="4"><select data-key="s" name="s" size="3"><option data-key="o1" value="1">1</option><option data-key="o2" value="2" selected>2</option></select></form>',
];

const texts = ["", "x", " y ", "7", "2026-12-25", "a@b.c , d@e.f", "l\nm"];

type ValuesOfAttributes = readonly (readonly [string, readonly string[]])[];

const attributesOfATag = new Map<string, ValuesOfAttributes>([
  [
    "input",
    [
      [
        "type",
        ["text", "email", "number", "hidden", "checkbox", "radio", "date"],
      ],
      ["name", ["r", "q", "a", ""]],
      ["value", texts],
      ["checked", [""]],
      ["form", ["f", "g", "no"]],
      ["multiple", [""]],
      ["required", [""]],
      ["id", ["f", "i"]],
    ],
  ],
  [
    "option",
    [
      ["selected", [""]],
      ["disabled", [""]],
      ["value", ["1", "2", "3"]],
    ],
  ],
  [
    "select",
    [
      ["multiple", [""]],
      ["size", ["1", "3", "0"]],
      ["name", ["s", "q"]],
      ["form", ["f", "g"]],
      ["required", [""]],
    ],
  ],
  [
    "textarea",
    [
      ["name", ["t", "q"]],
      ["form", ["f", "g"]],
      ["required", [""]],
    ],
  ],
  ["form", [["id", ["f", "g", "h"]]]],
  ["optgroup", [["disabled", [""]]]],
  ["fieldset", [["form", ["f", "g"]]]],
  ["div", [["id", ["f", "g", "h"]]]],
]);

type ValuesOfMembers = readonly (readonly [
  MemberThatIsSet,
  readonly unknown[],
])[];

const eitherWay = [true, false];

const membersThatWrite = new Map<string, ValuesOfMembers>([
  [
    "input",
    [
      ["name", ["r", "q", "a", ""]],
      [
        "type",
        ["text", "email", "number", "hidden", "checkbox", "radio", "date"],
      ],
      ["defaultValue", texts],
      ["defaultChecked", eitherWay],
      ["disabled", eitherWay],
      ["multiple", eitherWay],
    ],
  ],
  [
    "select",
    [
      ["name", ["s", "q"]],
      ["disabled", eitherWay],
      ["multiple", eitherWay],
      ["size", [0, 1, 3, -1]],
    ],
  ],
  [
    "textarea",
    [
      ["name", ["t", "q"]],
      ["disabled", eitherWay],
    ],
  ],
  [
    "option",
    [
      ["defaultSelected", eitherWay],
      ["disabled", eitherWay],
      ["value", ["1", "2", "3"]],
      ["text", texts],
    ],
  ],
]);

const tagsThatAreMade = [
  "input",
  "input",
  "option",
  "option",
  "textarea",
  "select",
  "form",
  "div",
];

const attributesOfAMadeTag = new Map<string, Record<string, string>[]>([
  [
    "input",
    [
      { type: "radio", name: "r" },
      { type: "radio", name: "r", checked: "" },
      { type: "checkbox", name: "c", checked: "" },
      { name: "n", value: "v" },
    ],
  ],
  [
    "option",
    [
      { value: "9" },
      { value: "9", selected: "" },
      { value: "9", disabled: "" },
    ],
  ],
]);

const tagsAroundATag = new Map([
  ["option", ["select", "optgroup"]],
  ["optgroup", ["select"]],
]);

const tagsAroundAnotherTag = ["form", "div", "fieldset"];

const tagsWithATextOfTheirOwn = ["textarea", "option"];

type Seed = (typeof kindsOfSequences)[KindOfSequences]["seeds"][number];

function chancesFrom(seed: Seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

type Chances = ReturnType<typeof chancesFrom>;

class PageWithRandomSteps {
  readonly html: string;
  readonly #chance: Chances;
  readonly #shareOfMembers: ReturnType<Chances>;
  readonly #page;
  #made = 0;

  constructor(chance: Chances, shareOfMembers: ReturnType<Chances>) {
    this.#chance = chance;
    this.#shareOfMembers = shareOfMembers;
    this.html = this.#oneOf(pages);
    this.#page = new PageOfFields(parse(this.html));
  }

  #isBelow(share: ReturnType<Chances>) {
    return this.#chance() < share;
  }

  #oneOf<Item>(items: readonly Item[]) {
    return items[Math.floor(this.#chance() * items.length)];
  }

  #keysOf(tags: readonly string[]) {
    return Array.from(this.#page.nodes)
      .filter(([, node]) => tags.includes(node.localName))
      .map(([key]) => key);
  }

  #make() {
    const tag = this.#oneOf(tagsThatAreMade);
    const given = attributesOfAMadeTag.get(tag);
    const attributes = given === undefined ? {} : this.#oneOf(given);
    this.#made += 1;
    return {
      does: "make",
      key: `n${String(this.#made)}` as const,
      tag,
      attributes,
    } satisfies Step;
  }

  #put(key: string, tag: string) {
    const tags = tagsAroundATag.get(tag);
    const around =
      tags === undefined
        ? [...this.#keysOf(tagsAroundAnotherTag), "body"]
        : this.#keysOf(tags);
    if (around.length === 0) return { does: "take", key } satisfies Step;
    const into = this.#oneOf(around);
    const parent = this.#page.nodeAt(into);
    const inside = Array.from(this.#page.nodes)
      .filter(([each, node]) => each !== key && node.parentNode === parent)
      .map(([each]) => each);
    const isBeforeAnother = inside.length > 0 && this.#isBelow(0.6);
    return {
      does: "put",
      key,
      into,
      before: isBeforeAnother ? this.#oneOf(inside) : null,
    } satisfies Step;
  }

  #attributeOf(tag: string) {
    const [name, values] = this.#oneOf(attributesOfATag.get(tag) ?? []);
    return { name, value: this.#oneOf(values) };
  }

  #setTheText(key: string) {
    return {
      does: "setText",
      key: this.#oneOf([...this.#keysOf(tagsWithATextOfTheirOwn), key]),
      text: this.#oneOf(texts),
    } satisfies Step;
  }

  #setASelect(selects: readonly string[]) {
    return this.#isBelow(0.5)
      ? ({
          does: "set",
          key: this.#oneOf(selects),
          member: "value",
          to: this.#oneOf(["1", "2", "3", "none"]),
        } satisfies Step)
      : ({
          does: "set",
          key: this.#oneOf(selects),
          member: "selectedIndex",
          to: this.#oneOf([-1, 0, 1, 2]),
        } satisfies Step);
  }

  #setAField(chance: ReturnType<Chances>, area: string | undefined) {
    const field = this.#oneOf(this.#keysOf(["input"]));
    if (chance < 0.93)
      return {
        does: "set",
        key: area ?? field,
        member: "value",
        to: this.#oneOf(texts),
      } satisfies Step;
    return chance < 0.97
      ? ({
          does: "set",
          key: field,
          member: "checked",
          to: this.#isBelow(0.6),
        } satisfies Step)
      : ({ does: "click", key: field } satisfies Step);
  }

  #changeOfAField(key: string, tag: string, chance: ReturnType<Chances>) {
    const selects = this.#keysOf(["select"]);
    if (selects.length > 0 && chance < 0.82) return this.#setASelect(selects);
    const options = this.#keysOf(["option"]);
    if (options.length > 0 && chance < 0.9)
      return {
        does: "set",
        key: this.#oneOf(options),
        member: "selected",
        to: this.#isBelow(0.6),
      } satisfies Step;
    if (this.#keysOf(["input"]).length === 0)
      return { does: "take", key } satisfies Step;
    return this.#setAField(chance, tag === "textarea" ? key : undefined);
  }

  #changeOfTheTree(key: string, tag: string, chance: ReturnType<Chances>) {
    if (chance < 0.08) return this.#make();
    if (chance < 0.34) return this.#put(key, tag);
    if (chance < 0.42) return { does: "take", key } satisfies Step;
    const { name, value } = this.#attributeOf(tag);
    return chance < 0.6
      ? ({ does: "setAttribute", key, name, value } satisfies Step)
      : ({ does: "removeAttribute", key, name } satisfies Step);
  }

  #stepOfAMemberThatWrites() {
    const forms = this.#keysOf(["form"]);
    if (forms.length > 0 && this.#isBelow(shareOfResets))
      return { does: "reset", key: this.#oneOf(forms) } satisfies Step;
    const key = this.#oneOf(this.#keysOf(Array.from(membersThatWrite.keys())));
    const [member, values] = this.#oneOf(
      membersThatWrite.get(this.#page.nodeAt(key).localName) ?? [],
    );
    return {
      does: "set",
      key,
      member,
      to: this.#oneOf(values),
    } satisfies Step;
  }

  #anyStep() {
    if (this.#shareOfMembers > 0 && this.#isBelow(this.#shareOfMembers))
      return this.#stepOfAMemberThatWrites();
    const key = this.#oneOf(
      Array.from(this.#page.nodes.keys()).filter((each) => each !== "body"),
    );
    const tag = this.#page.nodeAt(key).localName;
    const chance = this.#chance();
    if (chance < 0.7) return this.#changeOfTheTree(key, tag, chance);
    if (chance < 0.74) return this.#setTheText(key);
    return chance < 0.77 && tag === "textarea"
      ? ({ does: "addText", key, text: "+" } satisfies Step)
      : this.#changeOfAField(key, tag, chance);
  }

  #isHeld(step: Step) {
    const node = this.#page.nodeAt(step.does === "make" ? "body" : step.key);
    const hasNoTextOfItsOwn =
      node.localName === "input" &&
      typesWithoutATextOfTheirOwn.includes(node.getAttribute("type") ?? "");
    switch (step.does) {
      case "put":
        return !node.contains(this.#page.nodeAt(step.into));
      case "setText":
        return tagsWithATextOfTheirOwn.includes(node.localName);
      case "set":
        return step.member !== "value" || !hasNoTextOfItsOwn;
      case "click":
        return hasNoTextOfItsOwn && node.getAttribute("type") !== "hidden";
      default:
        return true;
    }
  }

  steps() {
    const steps = new Array<Step>();
    const wanted = 1 + Math.floor(this.#chance() * mostSteps);
    for (
      let tries = 0;
      steps.length < wanted && tries < mostTries;
      tries += 1
    ) {
      const step = this.#anyStep();
      if (!this.#isHeld(step)) continue;
      this.#page.take(step);
      steps.push(step);
    }
    return steps;
  }
}

export function randomSequences(kind: KindOfSequences = "changes") {
  const { seeds, sequencesOfASeed, shareOfMembers } = kindsOfSequences[kind];
  return seeds.flatMap((seed) => {
    const chance = chancesFrom(seed);
    return Array.from({ length: sequencesOfASeed }, () => {
      const page = new PageWithRandomSteps(chance, shareOfMembers);
      return { html: page.html, steps: page.steps() };
    });
  });
}
