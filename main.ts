// Turkey Run — the Great Thanksgiving Escape. Node 22, standard library only.
// Copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the kit
// asks. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program must be deterministic and fast, and must never write outside
// the output directory: it only copies what the repository ships and writes
// the dossier the library builds from those files.

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// Leave every file the program writes at 0644 and every folder it creates
// at 0755, whatever the container's umask is. Only touch paths this program
// created inside the output directory — never the output directory itself,
// which the grader owns — and never fail the run over a mode change.
for (const p of [join(out, 'screenshots'), join(out, 'dossier.json')]) {
  try {
    chmodSync(p, p.endsWith('dossier.json') ? 0o644 : 0o755);
  } catch {
    // A mode change is cosmetic; the entry is still valid without it.
  }
}
