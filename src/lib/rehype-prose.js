import { addClass, detailsDepthChangeOf, elementsOf, h, hasClass, isElement, textOf } from './hast.js';
import { markPersonCard } from './person-card.js';

/**
 * Gives the Markdown pages their shape without changing what editors write: each `##` with its
 * text becomes a chapter (and `###` a part of it), a list of only links becomes link cards, and a
 * quote ending in "– Name" gets a caption. Pages with `template: people` turn each chapter into a
 * person card. Nothing is split or marked inside a `<details>` panel (the preparations' "Več").
 * Plain JS so `node --test` can load it.
 */

/** @typedef {import('./hast.js').HastNode} HastNode */

/**
 * Runs `visit` on each top-level node outside `<details>` panels.
 *
 * @param {HastNode[]} nodes
 * @param {(node: HastNode, index: number) => void} visit
 */
const forEachOutsideDetails = (nodes, visit) => {
  let depth = 0;

  nodes.forEach((node, index) => {
    if (depth === 0) {
      visit(node, index);
    }

    depth = Math.max(0, depth + detailsDepthChangeOf(node));
  });
};

/** A list item that is one link and nothing else, in a tight (`li > a`) or loose (`li > p > a`) list. */
const isLoneLink = (/** @type {HastNode} */ item) => {
  const inner = elementsOf(item);
  const only = inner.length === 1 && isElement(inner[0], 'p') ? elementsOf(inner[0]) : inner;

  return only.length === 1 && isElement(only[0], 'a') && textOf(item).trim() === textOf(only[0]).trim();
};

/** A list made only of links, like "Več o Mariji Thun lahko preberete na povezavah:". */
export const isLinkList = (/** @type {HastNode} */ node) => {
  if (!isElement(node, 'ul')) {
    return false;
  }

  const items = elementsOf(node);

  return items.length > 0 && items.every((item) => isElement(item, 'li') && isLoneLink(item));
};

/** The closing "– Tine Starina" line of a quote; smartypants has already turned `--` into a dash. */
export const isQuoteAuthor = (/** @type {HastNode | undefined} */ node) =>
  isElement(node, 'p') && /^[–—]\s*\S/.test(textOf(/** @type {HastNode} */ (node)).trim());

/** @param {HastNode[]} nodes */
export const markLinkLists = (nodes) => {
  forEachOutsideDetails(nodes, (node) => {
    if (isLinkList(node)) {
      addClass(node, 'link-list');
    }
  });
};

/**
 * A quote of two or more paragraphs whose last one names the author becomes a figure with that
 * line as its caption. A single "– …" paragraph is the quote itself, so it stays.
 *
 * @param {HastNode[]} nodes
 */
export const markQuoteAuthors = (nodes) => {
  forEachOutsideDetails(nodes, (node, index) => {
    if (!isElement(node, 'blockquote')) {
      return;
    }

    const paragraphs = elementsOf(node);
    const author = paragraphs.at(-1);

    if (paragraphs.length < 2 || !isQuoteAuthor(author)) {
      return;
    }

    const quote = h('blockquote', node.properties, paragraphs.slice(0, -1));
    const caption = h('figcaption', {}, author?.children ?? []);
    nodes[index] = h('figure', { className: ['quote'] }, [quote, caption]);
  });
};

/**
 * Each `##` and what follows it up to the next `##` becomes `section.chapter`; each `###` inside
 * that becomes `section.subchapter`. Text before the first heading stays as it is.
 *
 * @param {HastNode[]} nodes
 * @returns {HastNode[]}
 */
export const wrapChapters = (nodes) => {
  /** @type {HastNode[]} */
  const out = [];
  /** @type {HastNode | undefined} */
  let chapter;
  /** @type {HastNode | undefined} */
  let part;
  let depth = 0;

  for (const node of nodes) {
    if (depth === 0 && isElement(node, 'h2')) {
      chapter = h('section', { className: ['chapter'] }, [node]);
      part = undefined;
      out.push(chapter);

      continue;
    }

    if (depth === 0 && isElement(node, 'h3')) {
      part = h('section', { className: ['subchapter'] }, [node]);
      (chapter?.children ?? out).push(part);

      continue;
    }

    ((part ?? chapter)?.children ?? out).push(node);
    depth = Math.max(0, depth + detailsDepthChangeOf(node));
  }

  return out;
};

const isChapter = (/** @type {HastNode} */ node) => isElement(node, 'section') && hasClass(node, 'chapter');

/**
 * The plugin Astro runs on every Markdown page (astro.config.mjs). It sees the raw front matter,
 * before the schema fills in defaults, so a page without `template` is an ordinary page.
 */
export const rehypeProse =
  () =>
  (/** @type {HastNode} */ tree, /** @type {{ path?: string, data: any }} */ file) => {
    const nodes = tree.children ?? [];
    markLinkLists(nodes);
    markQuoteAuthors(nodes);
    tree.children = wrapChapters(nodes);

    if (file.data.astro?.frontmatter?.template !== 'people') {
      return;
    }

    for (const chapter of tree.children.filter(isChapter)) {
      const { hasRole, name } = markPersonCard(chapter);

      if (!hasRole) {
        console.warn('[rehype-prose] Person without role line', { file: file.path, heading: name });
      }
    }
  };
