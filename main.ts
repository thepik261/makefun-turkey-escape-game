// Feathered Fugitive — a make.fun turkey-run-game-01 entry (Node 22, stdlib only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library and
// no network request). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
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

// The grader collects /output as another user, so everything this program
// wrote must be world-readable. Only files and directories this program
// itself created are touched, and only the three paths it wrote: game/,
// screenshots/ and dossier.json — never a pre-existing file in the output
// directory, and never the output directory itself.
function makeWorldReadable(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    try {
      const st = statSync(path);
      if (st.isDirectory()) {
        makeWorldReadable(path);
        chmodSync(path, 0o755);
      } else if (st.isFile()) {
        chmodSync(path, 0o644);
      }
    } catch (err) {
      // A file that cannot be chmodded stays as the copy left it; the copy
      // itself is the deliverable and the run must not fail over perms.
    }
  }
}
for (const sub of ['game', 'screenshots']) {
  const dir = join(out, sub);
  if (existsSync(dir)) makeWorldReadable(dir);
}
try { chmodSync(join(out, 'dossier.json'), 0o644); } catch (err) {}
