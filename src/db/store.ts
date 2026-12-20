import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { emptyStore, type StoreShape } from "./types";

const FILE = join(process.cwd(), "data", "aguinaldo.json");

let mem: StoreShape | null = null;
let chain: Promise<void> = Promise.resolve();

function load(): StoreShape {
  if (mem) return mem;
  if (!existsSync(/* turbopackIgnore: true */ FILE)) {
    mem = emptyStore();
    return mem;
  }
  mem = JSON.parse(readFileSync(/* turbopackIgnore: true */ FILE, "utf8")) as StoreShape;
  return mem;
}

function persist(next: StoreShape) {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(next), { encoding: "utf8", mode: 0o600 });
  mem = next;
}

export function readStore(): StoreShape {
  return structuredClone(load());
}

export async function mutateStore<T>(fn: (s: StoreShape) => T): Promise<T> {
  const run = chain.then(() => {
    const s = load();
    const result = fn(s);
    persist(s);
    return result;
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function resetStoreForTests(initial?: StoreShape) {
  mem = initial ? structuredClone(initial) : emptyStore();
}
