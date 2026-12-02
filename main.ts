// Thistledown Grove — entrypoint for the make.fun "best gardening game" bounty.
//
// What this file does, in plain terms:
//   1. Assemble the entry in the output directory: copy the game itself (game/, a folder of plain
//      static files a desktop browser opens offline) and the rendered screenshots/ beside this file.
//   2. Hand the assembled entry to the vendored make.fun library (vendor/makefun-game.ts) to write
//      dossier.json — the summary the judge reads.
//
// The game here is Thistledown Grove: a 2D canvas gardening/growth game. Open game/index.html in a
// browser (no server, no network, no library) and it runs.
//
// The vendored library refuses an entry that breaks its caps. When it does, this file explains
// every reason it can find on stderr and exits non-zero, so a local run shows you what to fix
// before you submit. See `explainRejection` below.
//
// Run it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.)

import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';
import {
  closeSync,
  cpSync,
  existsSync,
  mkdirSync,
  openSync,
  readSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Where this file lives — game/ and screenshots/ are read from beside it.
const entryRoot = fileURLToPath(new URL('.', import.meta.url));
// Where the assembled entry lands. The grader sets /output; locally we point elsewhere.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, transcribed from the bounty's gate. Only text_max_bytes shapes how many
// bytes the dossier may use; the rest refuse up front an entry the scorer would refuse anyway:
// more than four screenshots, or one over 256 KiB; more than 993 entries in game/, or 48 MiB of
// game files in total, or a path under game/ longer than 1000 bytes. (game/ counts toward the
// output directory's own 1000-entry cap alongside screenshots/ and dossier.json.)
const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Lay down game/ and screenshots/ in `outDir`, returning the assembled directory. */
function assembleEntry(): string {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(entryRoot, 'game'), join(outDir, 'game'), { recursive: true });
  // screenshots/ is copied only when present; buildDossier refuses its absence with its own words.
  const shotsSource = join(entryRoot, 'screenshots');
  if (existsSync(shotsSource)) {
    mkdirSync(join(outDir, 'screenshots'), { recursive: true });
    cpSync(shotsSource, join(outDir, 'screenshots'), { recursive: true });
  }
  return outDir;
}

// ---------------------------------------------------------------------------
// Refusal reporting.
//
// buildDossier stops at the first cap it trips, so on its own it names one problem at a time. To
// save a round trip, `explainRejection` walks the assembled entry itself and lists every problem it
// can find — each with the cap it is over and what was measured — then echoes buildDossier's own
// message. It reads only directory listings and the first bytes of each screenshot.
// ---------------------------------------------------------------------------

/** Human-readable thousands separators, for messages only. */
const pretty = (n: number): string => n.toLocaleString('en-US');

/** A cap value for game/ or app/: max_files, max_bytes or path_max_bytes, absent meaning no limit. */
function treeCap(caps: DossierCaps, key: 'max_files' | 'max_bytes' | 'path_max_bytes'): number {
  const value = (caps as unknown as Record<string, number | undefined>)[`game_${key}`];
  return value ?? Infinity;
}

/** True when `p` exists and is a directory; false when it is missing, a file, or unreadable. */
function isDir(p: string): boolean {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** Every problem `explainRejection` finds in the assembled entry at `dir`, one line each. */
function collectProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const maxEntries = treeCap(caps, 'max_files');
  const maxBytes = treeCap(caps, 'max_bytes');
  const maxPathBytes = treeCap(caps, 'path_max_bytes') === Infinity ? GAME_PATH_MAX_BYTES : treeCap(caps, 'path_max_bytes');

  // --- game/: walked breadth-first, summing file sizes and flagging anything over a cap.
  const gameDir = join(dir, 'game');
  if (!isDir(gameDir)) {
    problems.push('game: game/ is missing or is not a directory (it is a folder of static files whose index.html sits at its root)');
  } else {
    let entryCount = 0;
    let totalBytes = 0;
    let indexBytes: number | null = null;
    let indexIsDir = false;
    const perTopDir = new Map<string, number>();
    const overSizedPaths: string[] = [];
    const queue: string[] = [''];

    while (queue.length > 0) {
      const rel = queue.shift()!;
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      let names: string[];
      try {
        names = readdirSync(abs);
      } catch {
        problems.push(`game: game/${rel} cannot be read`);
        continue;
      }
      for (const name of names) {
        const relPath = rel === '' ? name : `${rel}/${name}`;
        entryCount++;
        if (rel !== '') {
          const top = relPath.split('/')[0]!;
          perTopDir.set(top, (perTopDir.get(top) ?? 0) + 1);
        }
        if (Buffer.byteLength(relPath) > maxPathBytes) {
          overSizedPaths.push(`game cap: game/${relPath} is a path of ${pretty(Buffer.byteLength(relPath))} bytes (max ${pretty(maxPathBytes)})`);
        }
        let size = 0;
        let directory = false;
        try {
          const st = statSync(join(gameDir, relPath));
          directory = st.isDirectory();
          size = st.size;
        } catch {
          problems.push(`game: game/${relPath} cannot be inspected`);
          continue;
        }
        if (directory) queue.push(relPath);
        else totalBytes += size;
        if (relPath === 'index.html') {
          if (directory) indexIsDir = true;
          else indexBytes = size;
        }
      }
    }

    // Paths over the byte cap: show a handful, then summarize the rest.
    problems.push(...overSizedPaths.slice(0, 5));
    if (overSizedPaths.length > 5) {
      problems.push(`game cap: ... and ${pretty(overSizedPaths.length - 5)} more paths under game/ over ${pretty(maxPathBytes)} bytes`);
    }
    if (entryCount > maxEntries) {
      const busiest = [...perTopDir].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, n]) => `game/${top}/ (${pretty(n)})`);
      problems.push(`game cap: game/ holds ${pretty(entryCount)} files and directories (max ${pretty(maxEntries)})${busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : ''}`);
    }
    if (totalBytes > maxBytes) {
      problems.push(`game cap: game/'s files total ${pretty(totalBytes)} bytes (max ${pretty(maxBytes)})`);
    }
    // The page a browser opens must be there, a file, and within its own byte cap.
    if (indexIsDir) problems.push('game: game/index.html is a directory, not the page');
    else if (indexBytes === null) problems.push('game: game/index.html is missing (the page a browser opens, at game/\'s root)');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) problems.push(`game cap: game/index.html is ${pretty(indexBytes)} bytes (max ${pretty(INDEX_HTML_MAX_BYTES)})`);
  }

  // --- screenshots/: the PNG/JPEG renders, the first by name the cover.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    problems.push('screenshots: screenshots/ is missing or is not a directory (it holds your PNG or JPEG renders, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .filter((name) => { try { return statSync(join(shotsDir, name)).isFile(); } catch { return false; } })
      .sort();
    if (shots.length === 0) problems.push('screenshots: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) problems.push(`screenshots cap: screenshots/ has ${pretty(shots.length)} files (max ${pretty(maxShots)}): ${shots.join(', ')}`);
    for (const name of shots) {
      const abs = join(shotsDir, name);
      let bytes = 0;
      try {
        bytes = statSync(abs).size;
      } catch {
        continue;
      }
      if (bytes > maxShotBytes) problems.push(`screenshots cap: screenshots/${name} is ${pretty(bytes)} bytes (max ${pretty(maxShotBytes)})`);
      const kind = sniffImage(abs);
      if (kind === 'other') problems.push(`screenshots: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }

  return problems;
}

/** Read the first bytes of `path` and classify it: 'png', 'jpeg', or 'other'. */
function sniffImage(path: string): 'png' | 'jpeg' | 'other' {
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const head = Buffer.alloc(8);
  let fd: number;
  try {
    fd = openSync(path, 'r');
  } catch {
    return 'other';
  }
  try {
    readSync(fd, head, 0, 8, 0);
  } catch {
    return 'other';
  } finally {
    closeSync(fd);
  }
  if (head.equals(PNG_MAGIC)) return 'png';
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'jpeg';
  return 'other';
}

/**
 * The stderr report printed when buildDossier refuses the entry: every problem
 * `collectProblems` finds, then buildDossier's own message (it stopped at the first it met).
 */
function explainRejection(dir: string, caps: DossierCaps, err: DossierError): string {
  let problems: string[] = [];
  try {
    problems = collectProblems(dir, caps);
  } catch {
    // A file vanished mid-walk; buildDossier's own message below still names what it refused.
  }
  if (problems.length === 0) return `main.ts: dossier.json was not written: ${err.message}`;
  const label = problems.length === 1 ? '1 reason' : `${problems.length} reasons`;
  return [
    `main.ts: dossier.json was not written: buildDossier refuses this entry (${label}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}

// --- run -------------------------------------------------------------------

const assembled = assembleEntry();
try {
  const dossierBytes = buildDossier(assembled, SCORER_CAPS);
  writeFileSync(join(assembled, 'dossier.json'), dossierBytes);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(explainRejection(assembled, SCORER_CAPS, err));
  process.exitCode = 1;
}
