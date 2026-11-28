/**
 * The menu and page-tab rules, run on the real site structure. nav.ts is TypeScript with only a type
 * import, so it is transpiled here instead of moved to JS: the tests then check the data editors and
 * developers actually change.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/nav.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { nav, menuItemsOf, sectionTabsFor } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);

const sectionOf = (key) => nav.find((s) => s.key === key);
const hrefsOf = (items) => items.map((i) => i.href);

describe('menuItemsOf', () => {
  it('the whole menu → 21 pages', () => {
    assert.equal(nav.flatMap(menuItemsOf).length, 21);
  });

  it('every dropdown → at most 4 pages', () => {
    for (const section of nav) {
      assert.ok(menuItemsOf(section).length <= 4, section.key);
    }
  });

  it('a page marked inMenu: false → left out, the rest keep their order', () => {
    const drustvo = sectionOf('drustvo');

    assert.deepEqual(hrefsOf(menuItemsOf(drustvo)), [
      '/drustvo/o-drustvu/',
      '/drustvo/vodstvo/',
      '/drustvo/zgodovina/',
      '/drustvo/vclanitev/',
    ]);
  });

  it('Članki → hidden under O društvu, still in Aktualno', () => {
    assert.ok(!hrefsOf(menuItemsOf(sectionOf('drustvo'))).includes('/aktualno/clanki/'));
    assert.ok(hrefsOf(menuItemsOf(sectionOf('aktualno'))).includes('/aktualno/clanki/'));
  });
});

describe('sectionTabsFor', () => {
  it('a section page → all its pages as tabs, hidden ones too', () => {
    const tabs = hrefsOf(sectionTabsFor('/biodinamika/pomembne-osebnosti/'));

    assert.deepEqual(tabs, hrefsOf(sectionOf('biodinamika').children));
    assert.ok(tabs.includes('/biodinamika/demeter/'));
  });

  it('an O društvu page → no tabs into Aktualno', () => {
    const tabs = hrefsOf(sectionTabsFor('/drustvo/statut/'));

    assert.equal(tabs.length, 10);
    assert.ok(tabs.every((href) => href.startsWith('/drustvo/')));
  });

  it('/aktualno/fotografije/ (also listed under O društvu) → Aktualno tabs', () => {
    assert.deepEqual(hrefsOf(sectionTabsFor('/aktualno/fotografije/')), hrefsOf(sectionOf('aktualno').children));
  });

  it('/kmetije/ (landing and first page at once) → Kmetije tabs', () => {
    assert.deepEqual(hrefsOf(sectionTabsFor('/kmetije/')), ['/kmetije/', '/kmetije/zemljevid/']);
  });

  const noTabs = [
    ['a section landing', '/biodinamika/'],
    ['an event', '/dejavnosti/dogodki/zacetni-tecaj/'],
    ['a farm', '/kmetije/ekoloska-kmetija-krese/'],
    ['a page outside the menu', '/drustvo/kontakt/'],
    ['the home page', '/'],
    ['a page in no section', '/zasebnost/'],
  ];

  for (const [name, path] of noTabs) {
    it(`${name} (${path}) → no tabs`, () => {
      assert.deepEqual(sectionTabsFor(path), []);
    });
  }

  it('every tab label → short enough for one row of pills', () => {
    const tabs = nav.flatMap((s) => s.children.filter((c) => c.href.startsWith(s.href)));

    for (const item of tabs) {
      assert.ok((item.tabLabel ?? item.label).length <= 22, item.tabLabel ?? item.label);
    }
  });
});
