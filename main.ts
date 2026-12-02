// Ember Garden — entry program (Node 22, standard library only).
//
// What this does, in one sentence: it assembles the submission output from
// the static game in this repository. The game itself lives under game/ as
// plain files a desktop browser can open offline (game/index.html plus its
// own scripts; nothing is fetched over the network), and the screenshots of
// it live under screenshots/. This program copies both folders into the
// output directory and asks the vendored make.fun library to write the
// dossier.json the judge reads — a summary of the game sources plus the
// screenshots, built from exactly the files that were copied.
//
// Run it locally with an output folder of your choice:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output folder is /output instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The folder this file sits in, and where the submission goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits for this bounty, as the gate states them: the judge
// text is capped, at most four screenshots of at most 256 KiB each, the
// game folder holds at most 993 entries totalling at most 48 MiB, and no
// path inside it is longer than 1000 bytes. buildDossier enforces these;
// anything over a limit refuses the entry instead of writing a dossier.
const dossierLimits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function assembleSubmission(): void {
  mkdirSync(outputDir, { recursive: true });

  // The game folder, whole: every static file the browser loads.
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), {
    recursive: true,
  });

  // The screenshots, when present: the first by name is the cover.
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(
      join(repoRoot, 'screenshots'),
      join(outputDir, 'screenshots'),
      { recursive: true },
    );
  }

  // The dossier, written from the copied folders, not from the repo:
  // what the judge sees is exactly what was handed in.
  const dossier = buildDossier(outputDir, dossierLimits);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

try {
  assembleSubmission();
} catch (error) {
  if (error instanceof DossierError) {
    // The entry breaks a gate limit: say so plainly and fail, so the
    // problem is visible on a local run long before submission.
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
