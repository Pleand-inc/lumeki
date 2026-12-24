const newLine = String.raw`(?:\r\n|[\n\f\r])`;
const escaped = String.raw`\\(?:[\da-f]{1,6}(?:\r\n|[\t\n\f\r ])?|[^\n\f\r\da-f]|$)`;
const start = String.raw`(?:[a-z_]|[^\0-\x7f]|${escaped})`;
const following = String.raw`(?:[\w-]|[^\0-\x7f]|${escaped})`;

const identifier = new RegExp(
  String.raw`(?:--|-?${start})${following}*`,
  "iuy",
);
const text = new RegExp(
  String.raw`"((?:[^"\\\n\f\r]|\\${newLine}|${escaped})*)(?:"|$)|'((?:[^'\\\n\f\r]|\\${newLine}|${escaped})*)(?:'|$)`,
  "iuy",
);
const comment = /\/\*[\s\S]*?(?:\*\/|$)/uy;
const spaces = /[\t\n\f\r ]+/uy;

const escapedNewLine = new RegExp(String.raw`\\${newLine}`, "gu");
const escapedCharacter =
  /\\(?:([\da-f]{1,6})(?:\r\n|[\t\n\f\r ])?|([\s\S])|$)/giu;

const lastCodePoint = 0x10_ffff;

function characterOf(hexadecimal: string) {
  const code = Number.parseInt(hexadecimal, 16);
  const isNoCharacter =
    code === 0 || code > lastCodePoint || (code >= 0xd800 && code <= 0xdfff);
  return isNoCharacter ? "\u{fffd}" : String.fromCodePoint(code);
}

function withoutEscapes(written: string) {
  return written.replace(
    escapedCharacter,
    (_, hexadecimal?: string, character?: string) =>
      hexadecimal === undefined
        ? (character ?? "\u{fffd}")
        : characterOf(hexadecimal),
  );
}

const closers = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
]);

export class Reader {
  readonly selector: string;
  #at = 0;

  constructor(selector: string) {
    this.selector = selector;
  }

  get isAtTheEnd() {
    return this.#at >= this.selector.length;
  }

  get place() {
    const at = this.#at;
    return {
      goBack: () => {
        this.#at = at;
      },
    };
  }

  refuse() {
    return new DOMException(
      `no browser takes the selector ${JSON.stringify(this.selector)}`,
      "SyntaxError",
    );
  }

  match(pattern: RegExp) {
    pattern.lastIndex = this.#at;
    const found = pattern.exec(this.selector);
    if (found === null) return undefined;
    this.#at = pattern.lastIndex;
    return found;
  }

  sees(word: string) {
    return this.selector.startsWith(word, this.#at);
  }

  take(word: string) {
    if (!this.sees(word)) return false;
    this.#at += word.length;
    return true;
  }

  skipComments() {
    while (this.match(comment) !== undefined);
  }

  skipSpaces() {
    let hasSpace = false;
    this.skipComments();
    while (this.match(spaces) !== undefined) {
      hasSpace = true;
      this.skipComments();
    }
    return hasSpace;
  }

  takeIdentifier() {
    const found = this.match(identifier);
    return found === undefined ? undefined : withoutEscapes(found[0]);
  }

  takeText() {
    const found = this.match(text);
    if (found === undefined) return undefined;
    return withoutEscapes((found[1] ?? found[2]).replace(escapedNewLine, ""));
  }

  needIdentifier() {
    const found = this.takeIdentifier();
    if (found === undefined) throw this.refuse();
    return found;
  }

  close(closer: string) {
    this.skipSpaces();
    if (!this.isAtTheEnd && !this.take(closer)) throw this.refuse();
  }

  skipArgument() {
    const open = new Array<string>();
    while (!this.isAtTheEnd) {
      if (open.length === 0 && (this.sees(",") || this.sees(")"))) return;
      if (this.#skipWhole()) continue;
      const character = this.selector[this.#at];
      const closer = closers.get(character);
      if (closer !== undefined) open.push(closer);
      else if (character === open.at(-1)) open.pop();
      this.#at += 1;
    }
  }

  #skipWhole() {
    return (
      this.match(comment) !== undefined ||
      this.match(text) !== undefined ||
      this.match(identifier) !== undefined
    );
  }
}
