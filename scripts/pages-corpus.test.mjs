/**
 * Every real content page, rendered with and without the prose plugins: the shape may change, the
 * words may not. Astro only logs a page that fails to render and builds on without it, so a broken
 * page would otherwise ship empty. Also checks that links to a heading on another page still land.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { parseFrontmatter } from '@astrojs/markdown-remark';

import { plainTextOf, render, select, visibleTextOf } from './markdown.mjs';

const pagesDir = new URL('../src/content/pages/', import.meta.url);
const files = readdirSync(pagesDir, { recursive: true }).filter((f) => f.endsWith('.md'));

const pageOf = (file) => {
  const fileURL = new URL(file, pagesDir);
  const { frontmatter, content } = parseFrontmatter(readFileSync(fileURL, 'utf8'));

  return { fileURL, frontmatter, content, path: `/${file.replace(/\.md$/, '')}/` };
};

const panelTextsOf = (tree) => select(tree, 'details').map(plainTextOf);

describe('content pages, with and without the prose plugins', () => {
  for (const file of files) {
    it(`${file} → same headings, words and panels`, async (t) => {
      t.mock.method(console, 'warn', () => {});
      const { fileURL, frontmatter, content } = pageOf(file);
      const plain = await render(content, { frontmatter, fileURL, withPlugins: false });
      const shaped = await render(content, { frontmatter, fileURL });

      assert.deepEqual(shaped.headings, plain.headings);
      assert.equal(visibleTextOf(shaped.tree), visibleTextOf(plain.tree));
      assert.deepEqual(panelTextsOf(shaped.tree), panelTextsOf(plain.tree));
    });
  }
});

describe('links to a heading on another page', () => {
  it('every /page/#heading → that heading exists', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const pages = files.map(pageOf);
    const idsByPath = new Map();

    for (const page of pages) {
      const { headings } = await render(page.content, page);
      idsByPath.set(page.path, new Set(headings.map((h) => h.slug)));
    }

    const anchors = pages.flatMap((p) => [...p.content.matchAll(/\]\((\/[^)#\s]*\/)#([^)\s]+)\)/g)]);

    assert.ok(anchors.length > 0, 'expected at least the Setveni priročnik link');

    // A link into a page that isn't Markdown can't be checked here: fail, so a mistyped path shows up
    for (const [, path, fragment] of anchors) {
      const ids = idsByPath.get(path);

      assert.ok(ids, `${path}#${fragment}: no content page at ${path}`);
      assert.ok(ids.has(decodeURIComponent(fragment)), `${path}#${fragment}`);
    }
  });
});
