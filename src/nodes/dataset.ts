import { refusedChange } from "lumeki/src/nodes/refused-change";

const prefix = "data-";

const capital = /[A-Z]/u;

function isInTheDataset(attribute: string) {
  return attribute.startsWith(prefix) && !capital.test(attribute);
}

function nameInTheDataset(attribute: string) {
  return attribute
    .slice(prefix.length)
    .replace(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase());
}

const refuse = (_: object, name: string | symbol) => {
  throw refusedChange(`dataset.${String(name)}`);
};

export function datasetOf(attributes: { name: string; value: string }[]) {
  const values = attributes
    .filter(({ name }) => isInTheDataset(name))
    .map(({ name, value }) => [nameInTheDataset(name), value] as const);
  return new Proxy<Readonly<Record<string, string | undefined>>>(
    Object.fromEntries(values),
    { defineProperty: refuse, deleteProperty: refuse, set: refuse },
  );
}
