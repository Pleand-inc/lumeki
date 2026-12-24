import { execFileSync } from "node:child_process";
import { join } from "node:path";

export const pages = {
  small: { items: 4, times: 40, areHeld: true },
  large: { items: 3664, times: 4, areHeld: true },
  held: { items: 3998, times: 2, areHeld: true },
  dropped: { items: 3998, times: 100, areHeld: false },
};

export type Asked = keyof typeof pages;

export type Library = "lumeki" | "jsdom";

export function isAPage(name: string): name is Asked {
  return Object.hasOwn(pages, name);
}

export function costsInOneProcess(library: Library, asked: readonly Asked[]) {
  const written = execFileSync(
    process.execPath,
    [
      "--expose-gc",
      join(import.meta.dirname, "measure-a-page.ts"),
      library,
      ...asked,
    ],
    { encoding: "utf8" },
  );
  return written
    .trim()
    .split("\n")
    .map((line) => {
      const [nodes, milliseconds, bytes] = line.split(" ").map(Number);
      return { nodes, costs: { milliseconds, bytes } };
    });
}

type Cost = ReturnType<typeof costsInOneProcess>[0]["costs"]["bytes"];

export function medianOf(values: Cost[]) {
  return values.toSorted((one, other) => one - other)[values.length >> 1];
}
