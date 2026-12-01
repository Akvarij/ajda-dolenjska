/**
 * Old WordPress URLs redirect into the new site (astro.config.mjs). Astro writes each redirect as a
 * page and never checks its target, so deleting a page silently turns an old link into a 404.
 * Runs after `astro build`, against what it wrote to dist/.
 */
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import config from '../astro.config.mjs';

const root = new URL('../', import.meta.url);
// Targets carry the base folder of the GitHub Pages preview; dist/ does not
const prefix = config.base.replace(/\/$/, '');

/** Where the built redirect page sends a visitor: the URL in its meta refresh. */
const targetOf = (from) => {
  const html = readFileSync(new URL(`dist${from}/index.html`, root), 'utf8');

  return html.match(/content="0;url=([^"]+)"/)?.[1];
};

/** The built page a redirect target lands on. */
const pageOf = (target) => new URL(`dist${target.slice(prefix.length)}index.html`, root);

describe('redirects in astro.config.mjs', () => {
  for (const [from, to] of Object.entries(config.redirects)) {
    it(`${from} → sends to ${to}, a page the build made`, () => {
      assert.equal(targetOf(from), to);
      assert.ok(existsSync(pageOf(to)), `dist/ has no page for ${to}`);
    });
  }
});
