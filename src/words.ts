export const whiteSpace = /[\t\n\f\r ]+/;

export function lowerCased(text: string) {
  return text.replace(/[A-Z]+/g, (letters) => letters.toLowerCase());
}

export function wordsOf(text: string) {
  return text.split(whiteSpace).filter((word) => word !== "");
}
