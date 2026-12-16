// `predev`: drops Turbopack's dev cache (.next/dev) when the commit or the lockfile changed since the last
// `npm run dev`. After a branch switch or a merge the cache can keep serving CSS compiled for the old sources
// (Tailwind classes the new code uses go missing); a cold start costs one slower first compile.
// Usage: tsx scripts/dev-cache.ts
import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

const distDir = process.env.NEXT_DIST_DIR || '.next';
const cacheDir = path.join(distDir, 'dev');
const stampFile = path.join(distDir, 'dev-cache-stamp');

const head = () => {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return 'no-git';
  }
};

const lockfileHash = () =>
  fs.existsSync('package-lock.json') ? createHash('sha256').update(fs.readFileSync('package-lock.json')).digest('hex') : 'no-lockfile';

const stamp = `${head()} ${lockfileHash()}`;
const previous = fs.existsSync(stampFile) ? fs.readFileSync(stampFile, 'utf8').trim() : null;

if (previous !== stamp && fs.existsSync(cacheDir)) {
  fs.rmSync(cacheDir, { recursive: true, force: true });
  console.log(`dev-cache: commit or lockfile changed, cleared ${cacheDir}`);
}
fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(stampFile, `${stamp}\n`);
