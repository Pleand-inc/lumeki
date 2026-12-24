import { Reader } from "lumeki/src/selectors/reader";
import { SelectorGrammar } from "lumeki/src/selectors/selector";

export function readSelector(selector: string) {
  const reader = new Reader(selector);
  const test = new SelectorGrammar(reader, "nothing").list();
  if (!reader.isAtTheEnd) throw reader.refuse();
  return test;
}
