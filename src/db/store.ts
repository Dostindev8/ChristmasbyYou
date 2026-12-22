import { mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { emptyStore, type StoreShape } from "./types";

// En Vercel el disco del proyecto es de solo lectura: se usa el temporal de la instancia
// (efímero, mejor esfuerzo). Una base persistente sigue 🔒 pendiente de credenciales.
const FILE = process.env.VERCEL ? join("/tmp", "aguinaldo.json") : join(process.cwd(), "data", "aguinaldo.json");

// Estado compartido por proceso: en desarrollo Next compila páginas y rutas API por separado,
// así que el caché vive en globalThis para que ambos vean los mismos datos.
type Cache = { mem: StoreShape | null; mtime: number; chain: Promise<void> };
const g = globalThis as unknown as { __aguinaldoStore?: Cache };
const cache: Cache = (g.__aguinaldoStore ??= { mem: null, mtime: 0, chain: Promise.resolve() });

function fileMtime(): number {
  try {
    return statSync(/* turbopackIgnore: true */ FILE).mtimeMs;
  } catch {
    return 0;
  }
}

function load(): StoreShape {
  const disk = fileMtime();
  // Recarga solo si otro proceso/instancia escribió el archivo después de nuestra última lectura/escritura.
  if (cache.mem && disk === cache.mtime) return cache.mem;
  if (disk === 0) {
    cache.mem ??= emptyStore();
    return cache.mem;
  }
  try {
    cache.mem = { ...emptyStore(), ...(JSON.parse(readFileSync(/* turbopackIgnore: true */ FILE, "utf8")) as Partial<StoreShape>) };
  } catch {
    cache.mem ??= emptyStore();
  }
  cache.mtime = disk;
  return cache.mem;
}

function persist(next: StoreShape) {
  cache.mem = next;
  try {
    mkdirSync(dirname(FILE), { recursive: true });
    writeFileSync(FILE, JSON.stringify(next), { encoding: "utf8", mode: 0o600 });
    cache.mtime = fileMtime();
  } catch {
    // Disco no disponible: el estado vive en la memoria de la instancia (mejor esfuerzo).
  }
}

export function readStore(): StoreShape {
  return structuredClone(load());
}

export async function mutateStore<T>(fn: (s: StoreShape) => T): Promise<T> {
  const run = cache.chain.then(() => {
    const s = load();
    const result = fn(s);
    persist(s);
    return result;
  });
  cache.chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function resetStoreForTests(initial?: StoreShape) {
  cache.mem = initial ? structuredClone(initial) : emptyStore();
  cache.mtime = fileMtime();
}
