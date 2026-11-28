/**
 * Small readers for the HTML tree Astro builds from Markdown (hast), shared by the prose plugins.
 * Between blocks remark-rehype leaves "\n" text nodes, and HTML written in Markdown (comments,
 * `<details>`) stays a raw node until after the plugins run. Plain JS so `node --test` can load it.
 */

/**
 * @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: HastNode[] }} HastNode
 */

/**
 * @param {string} tagName
 * @param {Record<string, unknown>} [properties]
 * @param {HastNode[]} [children]
 * @returns {HastNode}
 */
export const h = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });

/** @param {string} value @returns {HastNode} */
export const text = (value) => ({ type: 'text', value });

/** @param {HastNode | undefined} node @param {string} [tagName] @returns {boolean} */
export const isElement = (node, tagName) =>
  node?.type === 'element' && (tagName === undefined || node.tagName === tagName);

/** @param {HastNode} node @returns {boolean} */
export const isComment = (node) => node.type === 'raw' && /^\s*<!--[\s\S]*-->\s*$/.test(node.value ?? '');

/** Whitespace between blocks: never content. */
export const isBlank = (/** @type {HastNode} */ node) => node.type === 'text' && !node.value?.trim();

/** All the text inside a node, as a reader sees it. */
export const textOf = (/** @type {HastNode} */ node) =>
  node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(textOf).join('');

/** The element children only: blank text in between dropped. */
export const elementsOf = (/** @type {HastNode} */ node) => (node.children ?? []).filter((c) => !isBlank(c));

/**
 * The index of the next real block after `from` in `nodes`, stepping over blank text and HTML
 * comments (editors' notes such as `<!-- SLIKA … -->`); -1 when the next thing is anything else
 * raw, like a `<details>` tag, or nothing.
 *
 * @param {HastNode[]} nodes
 * @param {number} from
 * @returns {number}
 */
export const nextElementIndex = (nodes, from) => {
  for (let i = from + 1; i < nodes.length; i++) {
    const node = nodes[i];

    if (isBlank(node) || isComment(node)) {
      continue;
    }

    return isElement(node) ? i : -1;
  }

  return -1;
};

/** A paragraph that holds one element of `tagName` and nothing else, e.g. a lone `**bold**` or image. */
export const isLoneChild = (/** @type {HastNode} */ node, /** @type {string} */ tagName) => {
  if (!isElement(node, 'p')) {
    return false;
  }

  const inner = elementsOf(node);

  return inner.length === 1 && isElement(inner[0], tagName);
};

/** @param {HastNode} node @returns {string[]} */
const classesOf = (node) => [node.properties?.className ?? []].flat().map(String);

/** @param {HastNode} node @param {string} name @returns {boolean} */
export const hasClass = (node, name) => classesOf(node).includes(name);

/** Adds a class to an element, keeping the ones it has. */
export const addClass = (/** @type {HastNode} */ node, /** @type {string} */ name) => {
  node.properties = { ...node.properties, className: [...classesOf(node), name] };
};

/**
 * How far raw HTML opens or closes `<details>` blocks: +1 for `<details>`, -1 for `</details>`.
 * Markdown inside a details block is separate nodes between the two raw tags.
 */
export const detailsDepthChangeOf = (/** @type {HastNode} */ node) => {
  if (node.type !== 'raw') {
    return 0;
  }

  const value = node.value ?? '';
  const opened = value.match(/<details[\s>]/gi)?.length ?? 0;
  const closed = value.match(/<\/details>/gi)?.length ?? 0;

  return opened - closed;
};
