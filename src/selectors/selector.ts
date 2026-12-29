import { NotHeldError } from "lumeki/src/not-held-error";
import type { Test } from "lumeki/src/selectors/asked";
import {
  hasAttribute,
  hasClasses,
  hasId,
  hasValue,
  operators,
} from "lumeki/src/selectors/attribute-tests";
import {
  everyOf,
  hasOne,
  isTheAnchor,
  joined,
  oneOf,
  writtenCombinators,
} from "lumeki/src/selectors/joins";
import {
  functionsOfPseudoElements,
  functionsThatAreNotHeld,
  pseudoElements,
  pseudoElementsOfOneColon,
  statesThatAreNotHeld,
} from "lumeki/src/selectors/names";
import {
  everySibling,
  formulaOfPlaces,
  isAtAPlace,
  placesOf,
  type Siblings,
  siblingsOfOneType,
  theFirstPlace,
} from "lumeki/src/selectors/place-tests";
import type { Reader } from "lumeki/src/selectors/reader";
import { statesOfFields } from "lumeki/src/selectors/states-of-fields";
import { lowerCased } from "lumeki/src/words";

const prefixOfAVendor = /^-(?:webkit|moz|ms|o)-/u;

const amongAll = {
  first: { toward: "previousOf", areCounted: everySibling },
  last: { toward: "nextOf", areCounted: everySibling },
} satisfies Record<string, Siblings>;

const amongOneType = {
  first: { toward: "previousOf", areCounted: siblingsOfOneType },
  last: { toward: "nextOf", areCounted: siblingsOfOneType },
} satisfies Record<string, Siblings>;

const isFirst = isAtAPlace(theFirstPlace, amongAll.first);
const isLast = isAtAPlace(theFirstPlace, amongAll.last);
const isFirstOfItsType = isAtAPlace(theFirstPlace, amongOneType.first);
const isLastOfItsType = isAtAPlace(theFirstPlace, amongOneType.last);

const states = new Map<string, Test>([
  ["scope", (row, { scope }) => row === scope],
  [
    "root",
    (row, { page }) => {
      const parent = page.parentOf(row);
      return parent !== undefined && page.kindOf(parent) === "document";
    },
  ],
  [
    "empty",
    (row, { page }) =>
      page
        .childrenOf(row)
        .every(
          (child) =>
            page.kindOf(child) === "comment" ||
            (page.kindOf(child) === "text" &&
              page.characterDataOf(child) === ""),
        ),
  ],
  ["first-child", isFirst],
  ["last-child", isLast],
  ["only-child", everyOf([isFirst, isLast])],
  ["first-of-type", isFirstOfItsType],
  ["last-of-type", isLastOfItsType],
  ["only-of-type", everyOf([isFirstOfItsType, isLastOfItsType])],
  ...statesOfFields,
]);

const places = new Map<string, Siblings>([
  ["nth-child", amongAll.first],
  ["nth-last-child", amongAll.last],
  ["nth-of-type", amongOneType.first],
  ["nth-last-of-type", amongOneType.last],
]);

type Around = "nothing" | "a function" | ":has()";

export class SelectorGrammar {
  readonly #reader: Reader;
  readonly #around: Around;

  constructor(reader: Reader, around: Around) {
    this.#reader = reader;
    this.#around = around;
  }

  list() {
    const tests = new Array<Test>();
    do {
      this.#reader.skipSpaces();
      tests.push(this.#complex(this.#compound()));
    } while (this.#reader.take(","));
    return oneOf(tests);
  }

  #inside(around: Around) {
    return new SelectorGrammar(
      this.#reader,
      this.#around === ":has()" ? ":has()" : around,
    );
  }

  #listThatForgives() {
    const reader = this.#reader;
    const tests = new Array<Test>();
    do {
      const { goBack } = reader.place;
      try {
        reader.skipSpaces();
        const test = this.#complex(this.#compound());
        if (!reader.isAtTheEnd && !reader.sees(",") && !reader.sees(")"))
          throw reader.refuse();
        tests.push(test);
      } catch (cause) {
        if (!(cause instanceof DOMException)) throw cause;
        goBack();
        reader.skipArgument();
      }
    } while (reader.take(","));
    return oneOf(tests);
  }

  #listOfRelatives() {
    const tests = new Array<Test>();
    do {
      this.#reader.skipSpaces();
      const combinator = this.#writtenCombinator() ?? " ";
      this.#reader.skipSpaces();
      const first = joined(isTheAnchor, combinator, this.#compound());
      tests.push(hasOne(combinator, this.#complex(first)));
    } while (this.#reader.take(","));
    return oneOf(tests);
  }

  #writtenCombinator() {
    return writtenCombinators.find((written) => this.#reader.take(written));
  }

  #combinator() {
    const hasSpace = this.#reader.skipSpaces();
    const written = this.#writtenCombinator();
    if (written !== undefined) {
      this.#reader.skipSpaces();
      return written;
    }
    const isOver =
      this.#reader.isAtTheEnd ||
      this.#reader.sees(",") ||
      this.#reader.sees(")");
    return hasSpace && !isOver ? (" " as const) : undefined;
  }

  #complex(first: Test) {
    let test = first;
    for (
      let combinator = this.#combinator();
      combinator !== undefined;
      combinator = this.#combinator()
    )
      test = joined(test, combinator, this.#compound());
    return test;
  }

  #compound() {
    const type = this.#type();
    const tests = type === undefined ? [] : [type];
    for (
      let part = this.#afterTheType();
      part !== undefined;
      part = this.#afterTheType()
    )
      tests.push(part);
    if (tests.length === 0) throw this.#reader.refuse();
    return everyOf(tests);
  }

  #type() {
    const reader = this.#reader;
    const name = reader.take("*") ? "*" : reader.takeIdentifier();
    this.#refuseNamespace(name);
    if (name === undefined) return undefined;
    if (name === "*") return () => true;
    const lower = lowerCased(name);
    return ((row, { page }) =>
      page.nameOf(row) ===
      (page.kindOf(row) === "html" ? lower : name)) satisfies Test;
  }

  #refuseNamespace(prefix: string | undefined) {
    const reader = this.#reader;
    if (!reader.sees("|") || reader.sees("|=")) return;
    if (reader.sees("||") || (prefix !== undefined && prefix !== "*"))
      throw reader.refuse();
    throw new NotHeldError(`the namespace ${prefix ?? ""}| of a selector`);
  }

  #afterTheType() {
    const reader = this.#reader;
    reader.skipComments();
    if (reader.take("#")) return hasId(reader.needIdentifier());
    if (reader.take(".")) return hasClasses([reader.needIdentifier()]);
    if (reader.take("[")) return this.#attribute();
    if (reader.take("::")) return this.#pseudoElement();
    if (reader.take(":")) return this.#pseudoClass();
    return undefined;
  }

  #attribute() {
    const reader = this.#reader;
    reader.skipSpaces();
    const name = reader.take("*") ? "*" : reader.takeIdentifier();
    this.#refuseNamespace(name);
    if (name === undefined || name === "*") throw reader.refuse();
    reader.skipSpaces();
    const operator = operators.find((written) => reader.take(written));
    if (operator === undefined) {
      reader.close("]");
      return hasAttribute(name);
    }
    reader.skipSpaces();
    const text = reader.takeText() ?? reader.needIdentifier();
    reader.skipSpaces();
    const flag = this.#flag();
    reader.close("]");
    return hasValue(name, { operator, text, flag });
  }

  #flag() {
    const written = this.#reader.takeIdentifier();
    if (written === undefined) return undefined;
    const flag = lowerCased(written);
    if (flag === "i" || flag === "s") return flag;
    throw this.#reader.refuse();
  }

  #pseudoElement() {
    const reader = this.#reader;
    const name = lowerCased(reader.needIdentifier());
    const isAFunction = reader.take("(");
    const known = isAFunction ? functionsOfPseudoElements : pseudoElements;
    if (
      this.#around !== "nothing" ||
      !(known.has(name) || prefixOfAVendor.test(name))
    )
      throw reader.refuse();
    throw new NotHeldError(`the selector ::${name}${isAFunction ? "()" : ""}`);
  }

  #pseudoClass() {
    const reader = this.#reader;
    const name = lowerCased(reader.needIdentifier());
    if (reader.take("(")) {
      const test = this.#functionNamed(name);
      reader.close(")");
      return test;
    }
    const test = states.get(name);
    if (test !== undefined) return test;
    const isAPseudoElement = pseudoElementsOfOneColon.has(name);
    if (isAPseudoElement && this.#around !== "nothing") throw reader.refuse();
    if (
      isAPseudoElement ||
      statesThatAreNotHeld.has(name) ||
      prefixOfAVendor.test(name)
    )
      throw new NotHeldError(`the selector :${name}`);
    throw reader.refuse();
  }

  #functionNamed(name: string) {
    const siblings = places.get(name);
    if (siblings !== undefined) return this.#place(name, siblings);
    if (name === "is" || name === "where")
      return this.#inside("a function").#listThatForgives();
    if (name === "not") {
      const test = this.#inside("a function").list();
      return ((row, asked) => !test(row, asked)) satisfies Test;
    }
    if (name === "has" && this.#around !== ":has()")
      return this.#inside(":has()").#listOfRelatives();
    if (functionsThatAreNotHeld.has(name) || prefixOfAVendor.test(name))
      throw new NotHeldError(`the selector :${name}()`);
    throw this.#reader.refuse();
  }

  #place(name: string, siblings: Siblings) {
    const reader = this.#reader;
    reader.skipSpaces();
    const formula = reader.match(formulaOfPlaces);
    if (formula === undefined) throw reader.refuse();
    const isPlace = placesOf(formula);
    reader.skipSpaces();
    if (reader.isAtTheEnd || reader.sees(")") || name.endsWith("-of-type"))
      return isAtAPlace(isPlace, siblings);
    if (lowerCased(reader.needIdentifier()) !== "of") throw reader.refuse();
    const isCounted = this.#inside("a function").list();
    return everyOf([
      isCounted,
      isAtAPlace(isPlace, {
        toward: siblings.toward,
        areCounted: (sibling, _, asked) => isCounted(sibling, asked),
      }),
    ]);
  }
}
