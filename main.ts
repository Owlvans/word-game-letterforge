// Letterforge hand-in program (Node 22, standard library only).
// What it does, in order:
//   1. finds the folder this file lives in and the output folder
//      (MAKEFUN_OUTPUT_DIR when set, otherwise /output),
//   2. copies the static game in game/ and the maker's screenshots in
//      screenshots/ across to that output folder,
//   3. asks the vendored dossier library to summarise the copied files
//      into dossier.json, under the gate's own caps,
//   4. if the library refuses, prints its reason and exits nonzero.
// The game itself is plain static files: serve game/ and open index.html.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
const shotsOut = join(outputDir, 'screenshots');
mkdirSync(shotsOut, { recursive: true });
const shotsIn = join(repoDir, 'screenshots');
if (existsSync(shotsIn)) cpSync(shotsIn, shotsOut, { recursive: true });

const gateCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierText = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierText);
  console.log('Letterforge: dossier.json written to ' + outputDir);
} catch (problem) {
  if (problem instanceof DossierError) {
    console.error('Letterforge: the dossier library refused this entry: ' + problem.message);
    process.exitCode = 1;
  } else {
    throw problem;
  }
}
