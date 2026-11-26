// Small JSON files under empires/data/, written atomically (tmp file + rename) so a crash never leaves half a file.
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

export function store(dir) {
  const queue = new Map();
  return {
    dir,
    async read(name, fallback) {
      try { return JSON.parse(await readFile(join(dir, name), 'utf8')); } catch { return structuredClone(fallback); }
    },
    // writes to the same file are serialised
    write(name, value) {
      const prev = queue.get(name) || Promise.resolve();
      const next = prev.then(async () => {
        await mkdir(dir, { recursive: true });
        const file = join(dir, name), tmp = `${file}.${process.pid}.tmp`;
        await writeFile(tmp, JSON.stringify(value));
        await rename(tmp, file);
      });
      queue.set(name, next.catch(() => {}));
      return next;
    },
  };
}
