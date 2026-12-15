// Twin Lanterns — entrypoint for the make.fun spot-the-difference bounty.
//
// The game itself lives in game/ as plain static files (index.html plus ES modules under
// game/src/, no libraries, no network requests): two near-identical lantern-lit scenes side
// by side, six scenes with 42 differences between them. This program is only the hand-in
// step. It stages game/ and screenshots/ into the output directory and asks the vendored
// make.fun library to summarise the staged tree into dossier.json, the document the judge
// reads. The caps below are the scorer's own limits, restated so a local run refuses
// exactly what the grader would refuse.
//
// Local run (MAKEFUN_OUTPUT_DIR stands in for the grader's /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the deliverables: the playable tree and its screenshots (first by name is the cover).
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Scorer caps. text_max_bytes is the only one that shapes the dossier's own size; the rest
// refuse an entry the scorer would refuse outright: more than 4 screenshots or one over
// 256 KiB, more than 993 entries under game/, over 48 MiB of game files, or a game/ path
// longer than 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal. The grader keeps a run's output from us, so
  // locally we print every refusal we can find — each path with the cap it breaks — and
  // fail the run, rather than fixing them one submission at a time.
  console.error(explainRefusal(outputDir, caps, err));
  process.exitCode = 1;
}

// ---- refusal diagnostics -------------------------------------------------------------
// A second, independent walk of the staged tree that collects every rule buildDossier
// enforces, so one local run shows the whole list. Directory listings and the first eight
// bytes of each screenshot are all it reads.

const fmt = (value: number): string => value.toLocaleString('en-US');

function isDirectory(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function listDir(path: string, shown: string, problems: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

/** Every game/-tree refusal: entry count, total bytes, path length, index.html rules. */
function gameTreeProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  if (!isDirectory(gameDir)) {
    problems.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
    return problems;
  }
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxTreeBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  const files: { path: string; bytes: number }[] = [];
  const directories: string[] = [];
  const longPaths: string[] = [];
  const entriesUnderTop = new Map<string, number>();
  let entries = 0;

  // Depth-first walk with an explicit stack; relative paths use '/' throughout so the
  // byte-length cap is measured the same way the dossier measures it.
  const pending: string[] = [''];
  while (pending.length > 0) {
    const rel = pending.pop()!;
    const shown = rel === '' ? 'game/' : `game/${rel}/`;
    for (const entry of listDir(rel === '' ? gameDir : join(gameDir, rel), shown, problems)) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      const pathBytes = Buffer.byteLength(path);
      if (pathBytes > maxPathBytes) {
        longPaths.push(`dossier cap: game/${path} is a path of ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
      }
      entries += 1;
      const stat = lstatSync(join(gameDir, path));
      if (stat.isDirectory()) {
        directories.push(path);
        pending.push(path);
      } else if (stat.isFile()) {
        files.push({ path, bytes: stat.size });
      } else {
        problems.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
      if (rel !== '') {
        const top = path.split('/')[0]!;
        entriesUnderTop.set(top, (entriesUnderTop.get(top) ?? 0) + 1);
      }
    }
  }

  problems.push(...longPaths.slice(0, 5));
  if (longPaths.length > 5) {
    problems.push(`dossier cap: ... and ${fmt(longPaths.length - 5)} more paths under game/ over ${fmt(maxPathBytes)} bytes`);
  }
  if (entries > maxEntries) {
    const busiest = [...entriesUnderTop]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${fmt(count)})`);
    problems.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})${busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : ''}`);
  }
  const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
  if (totalBytes > maxTreeBytes) {
    const largest = [...files]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 3)
      .map((file) => `game/${file.path} (${fmt(file.bytes)} bytes)`);
    problems.push(`dossier cap: game/'s files come to ${fmt(totalBytes)} bytes (max ${fmt(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
  }

  const index = files.find((file) => file.path === 'index.html');
  if (directories.includes('index.html')) {
    problems.push('dossier: game/index.html is a directory, not the page');
  } else if (index === undefined) {
    problems.push("dossier: game/index.html is missing (the page a browser opens, at game's root)");
  } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    problems.push(`dossier cap: game/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }
  return problems;
}

/** Every screenshots/ refusal: count, per-image bytes, naming, PNG/JPEG magic. */
function screenshotProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const shotsDir = join(dir, 'screenshots');
  if (!isDirectory(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return problems;
  }
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  const names = listDir(shotsDir, 'screenshots/', problems)
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  if (names.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (names.length > maxShots) {
    problems.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)}): ${names.join(', ')}`);
  }
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of names) {
    const path = join(shotsDir, name);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const bytes = lstatSync(path).size;
    if (bytes > maxShotBytes) {
      problems.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const looksPng = head.equals(pngMagic);
    const looksJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!looksPng && !looksJpeg) {
      problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
  return problems;
}

/** The stderr report for a refused dossier: every problem found, then buildDossier's own words. */
function explainRefusal(dir: string, caps: DossierCaps, err: Error): string {
  let problems: string[] = [];
  try {
    problems = [...gameTreeProblems(dir, caps), ...screenshotProblems(dir, caps)];
  } catch {
    // A file vanished mid-walk; buildDossier's message below still names what it refused.
  }
  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  const noun = problems.length === 1 ? '1 reason' : `${problems.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${noun}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
