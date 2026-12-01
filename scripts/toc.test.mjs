import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { hasToc, tocOf } from '../src/lib/toc.js';

const heading = (depth, text) => ({ depth, text, slug: text.toLowerCase().replace(/\s+/g, '-') });

describe('tocOf', () => {
  it('## ### ### ## → two chapters, the first with two parts', () => {
    const toc = tocOf([heading(2, 'Ena'), heading(3, 'A'), heading(3, 'B'), heading(2, 'Dve')]);

    assert.deepEqual(
      toc.map((e) => [e.text, e.children.map((c) => c.text)]),
      [
        ['Ena', ['A', 'B']],
        ['Dve', []],
      ],
    );
  });

  it('a ### before the first ## → left out', () => {
    assert.deepEqual(tocOf([heading(3, 'Prej'), heading(2, 'Ena')]).map((e) => e.text), ['Ena']);
  });

  it('#### steps → left out', () => {
    assert.deepEqual(tocOf([heading(2, 'Ena'), heading(4, 'I. faza')])[0].children, []);
  });

  it('years after a name → dropped, the link target kept', () => {
    const [entry] = tocOf([{ depth: 2, text: 'Rudolf Steiner (1861–1925)', slug: 'rudolf-steiner-18611925' }]);

    assert.deepEqual(entry, { text: 'Rudolf Steiner', slug: 'rudolf-steiner-18611925', children: [] });
  });
});

describe('hasToc', () => {
  const cases = [
    ['two chapters', [heading(2, 'A'), heading(2, 'B'), heading(3, 'C')], false],
    ['three chapters', [heading(2, 'A'), heading(2, 'B'), heading(2, 'C')], true],
    ['no headings', [], false],
  ];

  for (const [name, headings, expected] of cases) {
    it(`${name} → ${expected}`, () => {
      assert.equal(hasToc(headings), expected);
    });
  }
});
