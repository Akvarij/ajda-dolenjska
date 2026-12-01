import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { initialsOf, withoutYears } from '../src/lib/person-card.js';
import { plainTextOf as textOf, render, select } from './markdown.mjs';

const people = { frontmatter: { template: 'people' } };

/** Shaped like biodinamika/pomembne-osebnosti.md */
const persons = `Uvod pred osebami.

<!-- SLIKA: skupinska fotografija -->

## Rudolf Steiner (1861–1925)

**Utemeljitelj biološko-dinamične metode kmetovanja**

- 1924: osem predavanj o kmetijstvu
- Okoli 40 knjig

Rodil se je leta 1861.

- [Življenje in delo](https://ajda-vrzdenec-zalozba.si/a/)
- [Prevodi](https://ajda-vrzdenec-zalozba.si/b/)

<!-- ŠE MANJKA: povezava -->

## Marija Thun (1922–2012)

**Raziskovalka kozmičnih ritmov**

Rodila se je v Nemčiji.

### Setveni priročnik Marije Thun

Najbolj znano delo.

## Meta Vrhunc

**Začetnica biološko-dinamične metode v Sloveniji**

Ena najpomembnejših osebnosti.
`;

describe('person cards', () => {
  it('each ## → section.person with a head, text before the first ## untouched', async () => {
    const { tree, html } = await render(persons, people);

    assert.equal(select(tree, 'section.person').length, 3);
    assert.equal(select(tree, 'header.person__head').length, 3);
    assert.match(html, /^<p>Uvod pred osebami\.<\/p>/);
  });

  it('head → initials, name, years, role and facts', async () => {
    const { tree } = await render(persons, people);
    const [steiner] = select(tree, 'section.person');
    const [head] = select(steiner, 'header.person__head');

    assert.deepEqual(select(head, 'span.person__initials').map(textOf), ['RS']);
    assert.deepEqual(select(head, 'span.dates').map(textOf), ['(1861–1925)']);
    assert.deepEqual(select(head, 'p.person__role').map(textOf), ['Utemeljitelj biološko-dinamične metode kmetovanja']);
    assert.deepEqual(select(select(head, 'ul.person__facts')[0], 'li').map(textOf), [
      '1924: osem predavanj o kmetijstvu',
      'Okoli 40 knjig',
    ]);
  });

  it('the links at the end → link cards in the text, not facts', async () => {
    const { tree } = await render(persons, people);
    const [steiner] = select(tree, 'section.person');

    assert.equal(select(steiner, 'ul.person__facts').length, 1);
    assert.equal(select(steiner, 'ul.link-list').length, 1);
    assert.equal(select(select(steiner, 'header')[0], 'ul.link-list').length, 0);
  });

  it('an editor note in a chapter → kept', async () => {
    const { html } = await render(persons, people);

    assert.match(html, /<!-- ŠE MANJKA: povezava -->/);
  });

  it("Thun's ### → a subchapter keeping the id other pages link to", async () => {
    const { tree } = await render(persons, people);
    const [part] = select(tree, 'section.subchapter');

    assert.equal(select(part, 'h3')[0].properties.id, 'setveni-priročnik-marije-thun');
  });

  it('heading ids → same as without the template', async () => {
    const plain = await render(persons, { withPlugins: false });
    const cards = await render(persons, people);

    assert.deepEqual(cards.headings, plain.headings);
  });

  it('no years, no facts (Meta Vrhunc) → nothing empty in the head', async () => {
    const { tree } = await render(persons, people);
    const vrhunc = select(tree, 'section.person')[2];

    assert.equal(select(vrhunc, 'span.dates').length, 0);
    assert.equal(select(vrhunc, 'ul').length, 0);
    assert.deepEqual(select(vrhunc, 'span.person__initials').map(textOf), ['MV']);
  });

  it('a page without the template → no cards', async () => {
    const { tree } = await render(persons);

    assert.equal(select(tree, 'section.person').length, 0);
    assert.equal(select(tree, 'span.dates').length, 0);
  });
});

describe('portraits', () => {
  const withPortrait = '## Rudolf Steiner\n\n![Rudolf Steiner](./steiner.jpg)\n\n**Utemeljitelj**\n\n- 1924: Koberwitz\n\nBesedilo.';

  it('an image right under the heading → the portrait, in place of the initials', async () => {
    const { tree, html } = await render(withPortrait, people);
    const [portrait] = select(tree, 'div.person__portrait');

    assert.equal(select(portrait, 'img').length, 1);
    assert.equal(select(portrait, 'span.person__initials').length, 0);
    assert.doesNotMatch(html, /<p><\/p>/);
  });

  it('with a portrait → role and facts still found under it', async () => {
    const { tree } = await render(withPortrait, people);
    const [head] = select(tree, 'header.person__head');

    assert.deepEqual(select(head, 'p.person__role').map(textOf), ['Utemeljitelj']);
    assert.deepEqual(select(head, 'ul.person__facts').map(textOf), ['1924: Koberwitz']);
  });

  it('the portrait → still one optimised image, made 320 px wide', async () => {
    const { html } = await render(withPortrait, people);
    const markers = [...html.matchAll(/__ASTRO_IMAGE_="([^"]+)"/g)].map((m) => JSON.parse(m[1].replaceAll('&#x22;', '"')));

    assert.equal(markers.length, 1);
    assert.equal(markers[0].index, 0);
    assert.equal(markers[0].width, 320);
  });

  it('an image further down the chapter → stays in the text, initials shown', async () => {
    const { tree } = await render('## Lidija Bevec\n\n**Članica**\n\nBesedilo.\n\n![Nagrada](./nagrada.jpg)', people);

    assert.equal(select(select(tree, 'div.person__portrait')[0], 'img').length, 0);
    assert.deepEqual(select(tree, 'span.person__initials').map(textOf), ['LB']);
    assert.equal(select(tree, 'img').length, 1);
  });
});

describe('what counts as "right under the heading"', () => {
  it('an editor note between name and role → skipped, the note kept', async () => {
    const { tree, html } = await render('## Ime Priimek\n\n<!-- SLIKA: portret -->\n\n**Vloga**\n\n- dejstvo', people);
    const [head] = select(tree, 'header.person__head');

    assert.deepEqual(select(head, 'p.person__role').map(textOf), ['Vloga']);
    assert.equal(select(head, 'ul.person__facts').length, 1);
    assert.match(html, /<!-- SLIKA: portret -->/);
  });

  it('other HTML between name and role → no role taken', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const { tree } = await render('## Ime Priimek\n\n<div>x</div>\n\n**Vloga**', people);

    assert.equal(select(tree, 'p.person__role').length, 0);
  });

  it('a link list right under the role → link cards in the text, not facts', async () => {
    const { tree } = await render('## Ime Priimek\n\n**Vloga**\n\n- [Spletna stran](https://x.si)', people);
    const [head] = select(tree, 'header.person__head');

    assert.equal(select(tree, 'ul.person__facts').length, 0);
    assert.equal(select(head, 'ul').length, 0);
    assert.equal(select(tree, 'ul.link-list').length, 1);
  });
});

describe('a person without a role line', () => {
  it('→ the text still shows, and the build warns once, naming only that person', async (t) => {
    const warn = t.mock.method(console, 'warn', () => {});
    const { tree } = await render('## Alenka Bavdaš\n\n**Članica**\n\nBesedilo.\n\n## Jože Lusavec\n\nJe bil predsednik.', people);

    assert.match(textOf(tree), /Jože Lusavec[\s\S]*Je bil predsednik/);
    assert.equal(warn.mock.callCount(), 1);
    assert.equal(warn.mock.calls[0].arguments[1].heading, 'Jože Lusavec');
    assert.match(warn.mock.calls[0].arguments[1].file, /test\.md$/);
  });

  it('every person with a role → no warning', async (t) => {
    const warn = t.mock.method(console, 'warn', () => {});
    await render(persons, people);

    assert.equal(warn.mock.callCount(), 0);
  });

  it('a list right after the heading → stays in the text (facts need a role)', async (t) => {
    t.mock.method(console, 'warn', () => {});
    const { tree } = await render('## Ime Priimek\n\n- ena\n- dve', people);

    assert.equal(select(tree, 'ul.person__facts').length, 0);
  });
});

describe('withoutYears', () => {
  const cases = [
    ['Rudolf Steiner (1861–1925)', 'Rudolf Steiner'],
    ['Rudolf Steiner (1861-1925)', 'Rudolf Steiner'],
    ['Marija Thun (1922 – 2012)', 'Marija Thun'],
    ['Gnoj iz roga (500)', 'Gnoj iz roga (500)'],
    ['Meta Vrhunc', 'Meta Vrhunc'],
  ];

  for (const [heading, expected] of cases) {
    it(`"${heading}" → "${expected}"`, () => {
      assert.equal(withoutYears(heading), expected);
    });
  }
});

describe('initialsOf', () => {
  const cases = [
    ['Rudolf Steiner', 'RS'],
    ['Jože Lusavec', 'JL'],
    ['Šimen Čeh', 'ŠČ'],
    ['Marija Ana Thun', 'MT'],
    ['Steiner', 'S'],
    ['dr. Rudolf Steiner', 'RS'],
  ];

  for (const [name, expected] of cases) {
    it(`"${name}" → ${expected}`, () => {
      assert.equal(initialsOf(name), expected);
    });
  }
});
