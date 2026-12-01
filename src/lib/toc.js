/**
 * The "Na tej strani" list beside long pages, from the headings Astro collects. Only `##` and `###`
 * count: the preparations' `####` steps sit inside closed "Več" panels. Plain JS so `node --test`
 * can load it. A person's years are left out: they crowd a narrow list.
 */
import { withoutYears } from './person-card.js';

/** @typedef {{ depth: number, slug: string, text: string }} Heading */
/** @typedef {{ slug: string, text: string, children: { slug: string, text: string }[] }} TocEntry */

/** Pages with fewer chapters are short enough to read without a list */
export const MIN_TOC_CHAPTERS = 3;

/**
 * The page's chapters with their parts. A `###` before the first `##` belongs to no chapter, so it
 * is left out.
 *
 * @param {Heading[]} headings
 * @returns {TocEntry[]}
 */
export const tocOf = (headings) => {
  /** @type {TocEntry[]} */
  const entries = [];

  for (const { depth, slug, text } of headings) {
    if (depth === 2) {
      entries.push({ slug, text: withoutYears(text), children: [] });

      continue;
    }

    if (depth === 3) {
      entries.at(-1)?.children.push({ slug, text });
    }
  }

  return entries;
};

/** @param {Heading[]} headings @returns {boolean} */
export const hasToc = (headings) => headings.filter((h) => h.depth === 2).length >= MIN_TOC_CHAPTERS;
