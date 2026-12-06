// Checks every link in the built site (dist/), internal and external.
import { check } from 'linkinator';
import path from 'node:path';

const root = path.resolve('dist');

// Sites that block automated requests (they work in a browser).
const blocksBots = ['linkedin.com', 'x.com', 'dribbble.com'];
// Absolute URLs of this site itself (canonical, og:image): checked locally instead,
// since they only exist on the live site after deploy.
const SELF = 'https://amit.aquilox.com/';

const result = await check({
  path: '/',
  serverRoot: root,
  recurse: true,
  timeout: 15000,
  retry: true,
  concurrency: 10,
  linksToSkip: async (link) =>
    link.startsWith('mailto:') ||
    link.startsWith(SELF) ||
    blocksBots.some((d) => new URL(link, 'http://x').hostname.endsWith(d)),
});

const broken = result.links.filter((l) => l.state === 'BROKEN');
const ok = result.links.filter((l) => l.state === 'OK').length;
const skipped = result.links.filter((l) => l.state === 'SKIPPED').length;
for (const l of broken) console.error(`✗ ${l.status ?? 'ERR'}  ${l.url}  (on ${l.parent})`);
console.log(
  `test:links — ${ok} ok, ${skipped} skipped (${blocksBots.join(', ')}, mailto, own live URLs), ${broken.length} broken`,
);
process.exit(broken.length ? 1 : 0);
