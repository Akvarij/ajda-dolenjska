/**
 * Page headers as built, so switching pages and tabs stays calm: every tab of O društvu shows the
 * same photo at the same height, the header photo is drawn in the first frame instead of loading
 * late, and pages cross-fade. Runs after `astro build`, against what it wrote to dist/.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import { fromHtml } from 'hast-util-from-html';

import { select } from './markdown.mjs';

const dist = new URL('../dist/', import.meta.url);
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));

const treeOf = (page) => fromHtml(readFileSync(new URL(page, dist), 'utf8'));

/** The page header and its one photo; fails the page when either is missing or doubled */
const headerOf = (page) => {
  const tree = treeOf(page);
  const [header, ...moreHeaders] = select(tree, 'header.page-header');
  assert.ok(header, `${page} has no page header`);
  assert.equal(moreHeaders.length, 0, `${page} has more than one page header`);
  const photos = select(header, 'img.field__photo');
  assert.equal(photos.length, 1, `${page} → ${photos.length} header photos`);

  return { classes: header.properties.className, photo: photos[0].properties, hasSky: select(header, 'div.field__sky').length > 0 };
};

// Image names carry a hash and, on the GitHub Pages preview, the base folder: match the name only
const SOWING = /\/_astro\/setev-na-njivi\.[^/"]+\.webp/;
const BUCKWHEAT = /\/_astro\/ajdovo-polje\.[^/"]+\.webp/;

describe('O društvu: one photo for the whole section', () => {
  const sectionPages = pages.filter((p) => p.startsWith('drustvo/'));

  it('the section has its index and tab pages', () => {
    assert.ok(sectionPages.includes('drustvo/index.html'));
    assert.ok(sectionPages.length >= 10, `only ${sectionPages.length} pages`);
  });

  for (const page of sectionPages) {
    it(`${page} → the sowing photo with its own sky, tall header`, () => {
      const { classes, photo, hasSky } = headerOf(page);

      assert.match(photo.src, SOWING);
      assert.match(String(photo.srcSet), SOWING);
      assert.ok(classes.includes('page-header--photo'));
      assert.ok(!hasSky);
    });
  }
});

describe('other sections: the buckwheat field', () => {
  for (const section of ['biodinamika', 'aktualno', 'kmetije', 'dejavnosti', 'arhiv']) {
    it(`${section}/index.html → buckwheat with the painted sky, usual height`, () => {
      const { classes, photo, hasSky } = headerOf(`${section}/index.html`);

      assert.match(photo.src, BUCKWHEAT);
      assert.ok(!classes.includes('page-header--photo'));
      assert.ok(hasSky);
    });
  }
});

describe('header photos load with the page', () => {
  const photosByPage = pages
    .map((page) => ({ page, photos: select(treeOf(page), 'img.field__photo') }))
    .filter(({ photos }) => photos.length > 0);

  it('the build has header photos to check', () => {
    assert.ok(photosByPage.length >= 40, `only ${photosByPage.length} pages`);
  });

  it('every header photo loads first and is drawn in the first frame', () => {
    const late = photosByPage.filter(({ photos }) =>
      photos.some(({ properties }) => properties.loading === 'lazy' || properties.decoding !== 'sync' || properties.fetchPriority !== 'high'),
    );

    assert.deepEqual(late.map(({ page }) => page), []);
  });

  // A `//` comment inside a component's tag turns each word into an attribute (`portrait="true"`)
  // and the real width and height into 1. Astro's own style marker is `data-astro-cid-…="true"`.
  const strayAttributesOf = (img) =>
    Object.entries(img.properties).filter(([name, value]) => value === 'true' && !name.startsWith('dataAstroCid'));

  it('header photos carry no stray attributes', () => {
    const stray = photosByPage.filter(({ photos }) =>
      photos.some((img) => strayAttributesOf(img).length > 0 || Number(img.properties.width) === 1),
    );

    assert.deepEqual(stray.map(({ page }) => page), []);
  });
});

describe('pages cross-fade', () => {
  it('the built CSS opts in, only for visitors who allow motion', () => {
    const css = readdirSync(new URL('_astro/', dist))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(new URL(`_astro/${f}`, dist), 'utf8'))
      .join('\n');

    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\s*@view-transition\s*\{\s*navigation:\s*auto;?\s*\}\s*\}/);
    // A second opt-in outside the media query would fade pages for reduced-motion visitors too
    assert.equal(css.match(/@view-transition/g).length, 1);
  });
});
