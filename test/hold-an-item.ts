import { parse } from "lumeki";

const mark = "the list that was taken out";

function itemOfAListThatIsTakenOut() {
  const list = parse("<ul><li>1<li>2</ul>").querySelector("ul");
  const item = list?.firstElementChild;
  if (!list || !item) throw new Error("the page has no list");
  Object.assign(list, { mark });
  list.remove();
  return item;
}

if (globalThis.gc === undefined) throw new Error("run this with --expose-gc");
const item = itemOfAListThatIsTakenOut();
for (let time = 0; time < 3; time += 1) {
  await new Promise((done) => setTimeout(done, 5));
  globalThis.gc();
}

const list = item.parentElement;
console.log(
  JSON.stringify({
    isTheList: list !== null && Reflect.get(list, "mark") === mark,
    items: Array.from(list?.children ?? [], (each) => each.textContent),
    holdsTheItem: list?.firstChild === item,
  }),
);
