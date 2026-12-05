/**
 * Verifies every external https:// URL referenced by the site's data files and docs-facing config.
 *   npm run check:links
 * Exits non-zero if a link fails. Network access required. Some sites block HEAD or bots, so we
 * fall back to GET and treat 2xx/3xx (and, with a warning, 403/429) as reachable.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const files = readdirSync('src/data').filter((f) => f.endsWith('.ts')).map((f) => join('src/data', f));
const urls = new Set();
for (const f of files) {
  for (const m of readFileSync(f, 'utf8').matchAll(/https:\/\/[A-Za-z0-9][^\s'"`)…]+/g)) urls.add(m[0].replace(/[.,;]+$/, ''));
}

let failed = 0;
for (const url of [...urls].sort()) {
  try {
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow', headers: { 'user-agent': 'link-check' }, signal: AbortSignal.timeout(20000) });
    if (res.status >= 400) res = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'user-agent': 'link-check' }, signal: AbortSignal.timeout(20000) });
    const ok = res.status < 400;
    const soft = res.status === 403 || res.status === 429;
    console.log(`${ok ? 'OK  ' : soft ? 'WARN' : 'FAIL'} ${res.status} ${url}`);
    if (!ok && !soft) failed++;
  } catch (e) {
    console.log(`FAIL ERR ${url} (${e.cause?.code ?? e.message})`);
    failed++;
  }
}
console.log(`\n${urls.size} links checked, ${failed} failed.`);
process.exit(failed ? 1 : 0);
