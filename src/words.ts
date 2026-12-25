export const whiteSpace = /[\t\n\f\r ]+/;

export function lowerCased(text: string) {
  return text.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
}

export function textOf(value: unknown) {
  if (typeof value === "symbol")
    throw new TypeError("a symbol cannot be made a text");
  return String(value);
}

export function textOfItsOwn(cutOutOfALargerText: string) {
  return ` ${cutOutOfALargerText}`.slice(1);
}

export function wordsOf(text: string) {
  return text.split(whiteSpace).filter((word) => word !== "");
}
