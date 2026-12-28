import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/** Turns an editor's Markdown into safe HTML. Images are left out on purpose: photos need a credit and consent. */
export function renderMarkdown(source: string): string {
  const html = marked.parse(source, { async: false, gfm: true });
  return sanitizeHtml(html, {
    allowedTags: ["p", "h2", "h3", "ul", "ol", "li", "blockquote", "a", "em", "strong", "hr", "br", "cite"],
    allowedAttributes: { a: ["href", "rel"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      h1: "h2",
      h4: "h3",
      a: (tagName, attribs) => ({
        tagName,
        attribs: /^https?:/.test(attribs.href ?? "") ? { ...attribs, rel: "noopener" } : attribs,
      }),
    },
  });
}
