// Run straight after pushing main. Waits until the live site matches dist/, and stops
// at once if GitHub's publishing run fails.
// Run it with: node check-live.js <night id> <night id> ...
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const SITE = 'https://davidcole1977.github.io/friday-night-film-club/';
const RUNS = 'https://api.github.com/repos/davidcole1977/friday-night-film-club/actions/runs';
const SECONDS_BETWEEN = 5;
const MAX_CHECKS = 60;
const CHECKS_PER_STATUS = 3; // GitHub only allows 60 status requests an hour.

const root = join(import.meta.dirname, '../../..');
const commit = execFileSync('git', ['rev-parse', 'main'], { cwd: root, encoding: 'utf8' }).trim();
const pages = ['', ...process.argv.slice(2).map(id => `${id}/`)];
const built = pages.map(page => readFileSync(join(root, 'dist', page, 'index.html'), 'utf8'));

// A new address each time, so that an old copy isn't returned.
const get = (path, options) => fetch(`${SITE}${path}?${Date.now()}`, { ...options, signal: AbortSignal.timeout(10000) });

async function isLive() {
  const matches = await Promise.all(pages.map(async (page, i) => {
    try {
      const response = await get(page);
      return response.ok && await response.text() === built[i];
    } catch {
      return false;
    }
  }));
  return matches.every(Boolean);
}

// The publishing run for this commit, or nothing if it hasn't started or can't be read.
async function latestRun() {
  try {
    const response = await fetch(`${RUNS}?head_sha=${commit}&per_page=1`, { signal: AbortSignal.timeout(10000) });
    return (await response.json()).workflow_runs?.[0];
  } catch {
    return undefined;
  }
}

async function missingPhotos() {
  const photos = new Set(built.slice(1).flatMap(page => [...page.matchAll(/<img[^>]* src="\.\.\/([^"]+)"/g)].map(match => match[1])));
  const results = await Promise.all([...photos].map(async photo => {
    const ok = await get(photo, { method: 'HEAD' }).then(response => response.ok, () => false);
    return ok ? [] : [photo];
  }));
  console.log(`Checked ${photos.size} photos`);
  return results.flat();
}

for (let check = 0; check < MAX_CHECKS; check++) {
  if (await isLive()) {
    console.log('The live site matches the latest build.');
    const missing = await missingPhotos();
    if (missing.length) console.error(`These photos didn't load:\n- ${missing.join('\n- ')}`);
    process.exit(missing.length ? 1 : 0);
  }
  if (check % CHECKS_PER_STATUS === 0) {
    const run = await latestRun();
    if (run?.status === 'completed' && run.conclusion !== 'success') {
      console.error(`Publishing failed on GitHub (${run.conclusion}): ${run.html_url}`);
      process.exit(1);
    }
  }
  await wait(SECONDS_BETWEEN * 1000);
}
console.error('The live site still doesn\'t match the latest build. Look at the Actions page on GitHub.');
process.exit(1);
