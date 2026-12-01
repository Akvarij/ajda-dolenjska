import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { plainTextOf, render, select, toText } from './markdown.mjs';

describe('chapters', () => {
  const page = ['Uvod.', '## Prvo', 'Besedilo.', '### Del', 'Več.', '#### Faza', 'Še.', '## Drugo', 'Konec.'].join('\n\n');

  it('## with its text → section.chapter, ### → section.subchapter inside it', async () => {
    const { tree } = await render(page);
    const chapters = select(tree, 'section.chapter');

    assert.equal(chapters.length, 2);
    assert.equal(select(chapters[0], 'section.subchapter').length, 1);
    assert.match(toText(chapters[0]), /Prvo[\s\S]*Del[\s\S]*Faza[\s\S]*Še/);
    assert.match(toText(chapters[1]), /Drugo[\s\S]*Konec/);
  });

  it('text before the first ## → not wrapped', async () => {
    const { html } = await render(page);

    assert.match(html, /^<p>Uvod\.<\/p>/);
  });

  it('#### → never its own section', async () => {
    const { tree } = await render(page);

    assert.equal(select(tree, 'section').length, 3);
  });

  it('heading ids → unchanged', async () => {
    const plain = await render(page, { withPlugins: false });
    const shaped = await render(page);

    assert.deepEqual(shaped.headings, plain.headings);
  });

  it('a ### before any ## → its own subchapter, nothing lost', async () => {
    const { tree } = await render('### Samo del\n\nBesedilo.\n\n## Poglavje\n\nKonec.');

    assert.equal(select(tree, 'section.subchapter').length, 1);
    assert.equal(select(tree, 'section.chapter').length, 1);
    assert.match(toText(select(tree, 'section.subchapter')[0]), /Samo del[\s\S]*Besedilo/);
  });
});

describe('<details> panels (the preparations)', () => {
  const preparation = [
    '### Gnoj iz roga (500)',
    'Kratek opis.',
    '<details>\n<summary>Več o izdelavi</summary>',
    '**Sestavine in pripomočki za izdelavo:**',
    '- kravji rogovi',
    '#### I. faza – izdelava',
    'Postopek.',
    '</details>',
    '### Kremen iz roga (501)',
    'Drug opis.',
  ].join('\n\n');

  it('a panel → whole, inside its own subchapter', async () => {
    const { tree } = await render(`## Preparati\n\n${preparation}`);
    const parts = select(tree, 'section.subchapter');
    const [panel] = select(tree, 'details');

    assert.equal(parts.length, 2);
    assert.equal(select(parts[0], 'details').length, 1);
    assert.match(toText(panel), /Sestavine[\s\S]*kravji rogovi[\s\S]*I\. faza[\s\S]*Postopek/);
  });

  it('a lone link list inside a panel → left alone', async () => {
    const { tree } = await render('<details>\n<summary>Več</summary>\n\n- [Vir](https://a.si)\n\n</details>');

    assert.equal(select(tree, 'ul.link-list').length, 0);
  });

  for (const heading of ['##', '###']) {
    it(`a ${heading} inside an open panel → not split off`, async () => {
      const { tree } = await render(`<details>\n<summary>Več</summary>\n\n${heading} Notri\n\nBesedilo.\n\n</details>\n\n## Zunaj`);
      const [panel] = select(tree, 'details');

      assert.match(toText(panel), /Notri[\s\S]*Besedilo/);
      assert.equal(select(tree, 'section.chapter').length, 1);
      assert.equal(select(tree, 'section.subchapter').length, 0);
    });
  }
});

describe('link lists', () => {
  const lists = [
    ['a tight list of links', '- [Ena](https://a.si)\n- [Dve](https://b.si)', true],
    ['a loose list of links', '- [Ena](https://a.si)\n\n- [Dve](https://b.si)', true],
    ['a link with a description', '- [Ena](https://a.si) – opis\n- [Dve](https://b.si)', false],
    ['plain items', '- ena\n- dve', false],
    ['an item with a nested list', '- [Ena](https://a.si)\n  - pod\n- [Dve](https://b.si)', false],
  ];

  for (const [name, markdown, expected] of lists) {
    it(`${name} → ${expected ? 'link cards' : 'a plain list'}`, async () => {
      const { tree } = await render(markdown);

      assert.equal(select(tree, 'ul.link-list').length, expected ? 1 : 0);
    });
  }

  it('a paragraph ending in a link → untouched', async () => {
    const { html } = await render('Več na strani [Založbe Ajda](https://ajda.si).');

    assert.doesNotMatch(html, /link-list/);
  });
});

describe('quotes', () => {
  it('a quote ending in "– Name" → figure with the name as caption', async () => {
    const { tree } = await render('> Prvi odstavek.\n>\n> Drugi odstavek.\n>\n> – Tine Starina');
    const [figure] = select(tree, 'figure.quote');

    assert.ok(figure);
    assert.deepEqual(select(figure, 'figcaption').map(plainTextOf), ['– Tine Starina']);
    assert.equal(select(figure, 'blockquote')[0].children.filter((c) => c.tagName === 'p').length, 2);
  });

  it('"-- Name" (dash typed as two hyphens) → caption too', async () => {
    const { tree } = await render('> Besedilo.\n>\n> -- Tine Starina');

    assert.equal(select(tree, 'figcaption').length, 1);
  });

  it('a one-paragraph quote starting with a dash → stays a quote', async () => {
    const { tree } = await render('> – Samo to.');

    assert.equal(select(tree, 'figure').length, 0);
  });

  it('"– Name" in the same paragraph → no caption', async () => {
    const { tree } = await render('> Besedilo.\n> – Tine Starina');

    assert.equal(select(tree, 'figure').length, 0);
  });

  it('a quote without an author → stays a quote', async () => {
    const { tree } = await render('> Ena.\n>\n> Dve.');

    assert.equal(select(tree, 'figure').length, 0);
  });
});
