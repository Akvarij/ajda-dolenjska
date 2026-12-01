import { addClass, elementsOf, h, hasClass, isElement, isLoneChild, nextElementIndex, text, textOf } from './hast.js';

/**
 * The people template (`template: people` on Pomembne osebnosti): each `##` chapter is one person.
 * What editors write under the heading, in this order, becomes the card's head:
 *
 *   ## Rudolf Steiner (1861–1925)
 *   ![Rudolf Steiner](./slike/steiner.jpg)   ← portrait, optional; initials without it
 *   **Utemeljitelj biološko-dinamične metode**   ← role
 *   - 1924: osem predavanj …   ← key facts, only right after the role
 *
 * Anything left out simply isn't shown. Plain JS so `node --test` can load it.
 */

/** @typedef {import('./hast.js').HastNode} HastNode */

/** Portraits show at most this wide (2× the circle), so a full-size photo isn't shipped */
const PORTRAIT_WIDTH_PX = 320;

/** A life span at the end of a heading; only a year range counts, so "Gnoj iz roga (500)" keeps its number */
const YEARS = /\s*\(\d{4}\s*[–-]\s*\d{4}\)\s*$/;

/** "Rudolf Steiner (1861–1925)" → "Rudolf Steiner". */
export const withoutYears = (/** @type {string} */ heading) => heading.replace(YEARS, '').trim();

/**
 * "Rudolf Steiner" → "RS", "Marija Ana Thun" → "MT": first and last capitalised word, so a title
 * like "dr." is skipped.
 *
 * @param {string} name
 * @returns {string}
 */
export const initialsOf = (name) => {
  const words = name.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w));
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words;

  return picked.map((w) => [...w][0]).join('');
};

/** Wraps the years at the end of a person heading in `span.dates`, keeping the text as it was. */
const markDates = (/** @type {HastNode} */ heading) => {
  const last = heading.children?.at(-1);

  if (last?.type !== 'text' || !last.value) {
    return;
  }

  const match = last.value.match(YEARS);

  if (!match || match.index === undefined) {
    return;
  }

  const years = last.value.slice(match.index).trim();
  heading.children = [
    ...(heading.children ?? []).slice(0, -1),
    text(`${last.value.slice(0, match.index)} `),
    h('span', { className: ['dates'] }, [text(years)]),
  ];
};

/**
 * Turns one person chapter into a card in place: a head with the portrait (or initials), name,
 * years, role and key facts, then the rest of the text unchanged.
 *
 * @param {HastNode} chapter `section.chapter` starting with its `h2`
 * @returns {{ hasRole: boolean, name: string }}
 */
export const markPersonCard = (chapter) => {
  const nodes = chapter.children ?? [];
  const heading = nodes[0];
  const name = withoutYears(textOf(heading));
  const taken = new Set([0]);

  let next = nextElementIndex(nodes, 0);
  /** @type {HastNode | undefined} */
  let portrait;

  if (next >= 0 && isLoneChild(nodes[next], 'img')) {
    portrait = elementsOf(nodes[next])[0];
    portrait.properties = { ...portrait.properties, width: PORTRAIT_WIDTH_PX };
    taken.add(next);
    next = nextElementIndex(nodes, next);
  }

  /** @type {HastNode | undefined} */
  let role;

  if (next >= 0 && isLoneChild(nodes[next], 'strong')) {
    role = nodes[next];
    addClass(role, 'person__role');
    taken.add(next);
    next = nextElementIndex(nodes, next);
  }

  /** @type {HastNode | undefined} */
  let facts;

  // Link lists are marked before this runs: links under the role are the person's links, not facts
  if (role && next >= 0 && isElement(nodes[next], 'ul') && !hasClass(nodes[next], 'link-list')) {
    facts = nodes[next];
    addClass(facts, 'person__facts');
    taken.add(next);
  }

  markDates(heading);

  const picture = portrait ?? h('span', { className: ['person__initials'], ariaHidden: 'true' }, [text(initialsOf(name))]);
  const intro = [heading, role, facts].filter((n) => n !== undefined);
  const head = h('header', { className: ['person__head'] }, [
    h('div', { className: ['person__portrait'] }, [picture]),
    h('div', { className: ['person__intro'] }, intro),
  ]);

  chapter.children = [head, ...nodes.filter((_, i) => !taken.has(i))];
  addClass(chapter, 'person');

  return { hasRole: role !== undefined, name };
};
