/**
 * Renders Markdown the way the site does: Astro's own processor with the site's plugins from
 * astro.config.mjs, so tests see the real tree (blank text between blocks, raw comments and
 * `<details>` tags, smartypants dashes, heading ids, image markers). Shared by the prose tests.
 */
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { fromHtml } from 'hast-util-from-html';
import { toText } from 'hast-util-to-text';
import { visit } from 'unist-util-visit';

import config from '../astro.config.mjs';

const processors = new Map();

const processorFor = async (withPlugins) => {
  if (!processors.has(withPlugins)) {
    const rehypePlugins = withPlugins ? config.markdown.rehypePlugins : [];
    processors.set(withPlugins, await createMarkdownProcessor({ ...config.markdown, rehypePlugins, syntaxHighlight: false }));
  }

  return processors.get(withPlugins);
};

/** A made-up page path: with one Astro collects relative images, like it does for real pages */
const PAGE_URL = new URL('../src/content/pages/test.md', import.meta.url);

/**
 * @param {string} markdown
 * @param {{ frontmatter?: Record<string, unknown>, fileURL?: URL, withPlugins?: boolean }} [options]
 */
export const render = async (markdown, { frontmatter = {}, fileURL = PAGE_URL, withPlugins = true } = {}) => {
  const processor = await processorFor(withPlugins);
  const { code, metadata } = await processor.render(markdown, { frontmatter, fileURL });

  return { html: code, headings: metadata.headings, tree: fromHtml(code, { fragment: true }) };
};

const classesOf = (node) => [node.properties?.className ?? []].flat();

/** Every element in `tree` matching a tag and/or class, like `section.chapter` */
export const select = (tree, selector) => {
  const [tag, ...classes] = selector.split('.');
  const found = [];

  visit(tree, 'element', (node) => {
    if ((!tag || node.tagName === tag) && classes.every((c) => classesOf(node).includes(c))) {
      found.push(node);
    }
  });

  return found;
};

/** A node's text with whitespace collapsed, for comparing */
export const plainTextOf = (node) => toText(node).replace(/\s+/g, ' ').trim();

/** What a reader sees: text without the decorative initials */
export const visibleTextOf = (tree) => {
  const copy = structuredClone(tree);
  visit(copy, 'element', (node) => {
    if (node.properties?.ariaHidden === 'true' || node.properties?.ariaHidden === true) {
      node.children = [];
    }
  });

  return plainTextOf(copy);
};

export { toText };
