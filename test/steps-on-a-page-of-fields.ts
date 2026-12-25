export type MemberThatIsSet =
  | "value"
  | "checked"
  | "selected"
  | "selectedIndex"
  | "name"
  | "type"
  | "defaultValue"
  | "defaultChecked"
  | "disabled"
  | "multiple"
  | "size"
  | "defaultSelected"
  | "text";

export type Step =
  | {
      does: "make";
      key: string;
      tag: string;
      attributes: Record<string, string>;
    }
  | { does: "put"; key: string; into: string; before: string | null }
  | { does: "take"; key: string }
  | { does: "setAttribute"; key: string; name: string; value: string }
  | { does: "removeAttribute"; key: string; name: string }
  | { does: "setText"; key: string; text: string }
  | { does: "addText"; key: string; text: string }
  | { does: "set"; key: string; member: MemberThatIsSet; to: unknown }
  | { does: "click" | "reset"; key: string };

interface ElementOfAPage<Each> {
  localName: string;
  textContent: string | null;
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, value: string) => void;
  removeAttribute: (name: string) => void;
  insertBefore: (child: Each, before: Each | null) => unknown;
  append: (text: string) => void;
  remove: () => void;
}

interface DocumentOfFields<Each> {
  body: Each;
  createElement: (tag: string) => Each;
  querySelectorAll: (selector: string) => Iterable<Each>;
}

const membersOfATag = new Map([
  ["input", ["value", "checked", "form"]],
  ["textarea", ["value", "form"]],
  ["select", ["value", "selectedIndex", "form"]],
  ["fieldset", ["form"]],
  ["option", ["selected"]],
]);

function callOn(node: object, method: unknown) {
  if (typeof method !== "function")
    throw new TypeError("a step calls a method that its node does not have");
  Reflect.apply(method, node, []);
}

export class PageOfFields<Each extends ElementOfAPage<Each>> {
  readonly nodes = new Map<string, Each>();
  readonly #document: DocumentOfFields<Each>;

  constructor(document: DocumentOfFields<Each>) {
    this.#document = document;
    for (const element of document.querySelectorAll("[data-key]"))
      this.nodes.set(element.getAttribute("data-key") ?? "", element);
    this.nodes.set("body", document.body);
  }

  nodeAt(key: string) {
    const node = this.nodes.get(key);
    if (node === undefined) throw new TypeError(`no node has the key ${key}`);
    return node;
  }

  take(step: Step) {
    switch (step.does) {
      case "make": {
        const made = this.#document.createElement(step.tag);
        for (const [name, value] of Object.entries(step.attributes))
          made.setAttribute(name, value);
        this.nodes.set(step.key, made);
        return;
      }
      case "put":
        this.nodeAt(step.into).insertBefore(
          this.nodeAt(step.key),
          step.before === null ? null : this.nodeAt(step.before),
        );
        return;
      case "take":
        this.nodeAt(step.key).remove();
        return;
      case "setAttribute":
        this.nodeAt(step.key).setAttribute(step.name, step.value);
        return;
      case "removeAttribute":
        this.nodeAt(step.key).removeAttribute(step.name);
        return;
      case "setText":
        this.nodeAt(step.key).textContent = step.text;
        return;
      case "addText":
        this.nodeAt(step.key).append(step.text);
        return;
      case "set":
        Reflect.set(this.nodeAt(step.key), step.member, step.to);
        return;
      default: {
        const node = this.nodeAt(step.key);
        callOn(node, Reflect.get(node, step.does));
      }
    }
  }

  #written(value: unknown) {
    if (typeof value !== "object" || value === null) return value;
    const [key] =
      Array.from(this.nodes).find(([, node]) => node === value) ?? [];
    if (key === undefined)
      throw new TypeError("a field has a form without a key");
    return key;
  }

  read() {
    return Object.fromEntries(
      Array.from(this.nodes).flatMap(([key, node]) =>
        (membersOfATag.get(node.localName) ?? []).map(
          (member) =>
            [
              `${key}.${member}`,
              this.#written(Reflect.get(node, member)),
            ] as const,
        ),
      ),
    );
  }
}

type Reads = ReturnType<PageOfFields<never>["read"]>;

function changesOf(before: Reads, after: Reads) {
  return Object.fromEntries(
    Object.entries(after).filter(
      ([read, value]) => !(read in before) || before[read] !== value,
    ),
  );
}

export function changesOfTheReads<Each extends ElementOfAPage<Each>>(
  document: DocumentOfFields<Each>,
  steps: readonly Step[],
) {
  const page = new PageOfFields(document);
  let before = {};
  return [undefined, ...steps].map((step) => {
    if (step !== undefined) page.take(step);
    const after = page.read();
    const changes = changesOf(before, after);
    before = after;
    return changes;
  });
}
