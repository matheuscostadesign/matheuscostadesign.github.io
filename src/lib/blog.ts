import { getCollection, type CollectionEntry } from "astro:content";

export const SITE_URL = "https://matheuscostadesign.github.io";
export const ROADMAP_SLUG = "roadmap-forward-deployed-engineer-ia";
export const BLOG_PAGE_SIZE = 30;

export const AUTHOR_SAME_AS = [
  "https://linkedin.com/in/mattheuscosta",
  "https://github.com/matheuscostadesign",
  "https://www.instagram.com/matheuscosta.design/",
  "https://www.behance.net/matheuscostadesign",
  "https://dribbble.com/matheuscostadesign",
  "https://x.com/matheuscdesign",
];

export function getPostSlug(post: CollectionEntry<"blog">): string {
  return (
    post.data.slug ||
    post.slug ||
    post.id.split("/").pop()?.replace(/\.mdx?$/, "") ||
    ""
  );
}

export function getPostDate(post: CollectionEntry<"blog">): Date {
  const match = post.id.match(/\d{4}-\d{2}-\d{2}/);
  if (match) {
    return new Date(`${match[0]}T12:00:00Z`);
  }
  return new Date();
}

export function getPostDateIso(post: CollectionEntry<"blog">): string {
  const d = getPostDate(post);
  return d.toISOString().slice(0, 10);
}

export function getPostModifiedDate(post: CollectionEntry<"blog">): Date {
  if (post.data.updatedDate) {
    const parsed = new Date(post.data.updatedDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return getPostDate(post);
}

export function getAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  return new URL(pathOrUrl, SITE_URL).href;
}

export function getReadingStats(body: string): {
  wordCount: number;
  readTimeMinutes: number;
} {
  const wordCount = (body || "").trim().split(/\s+/).filter(Boolean).length;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readTimeMinutes };
}

export function stripMarkdown(md: string): string {
  return (md || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_~]/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFaqs(
  body: string,
): Array<{ question: string; answer: string }> {
  if (!body) return [];
  const faqHeadingRegex = /^##\s+Perguntas Frequentes\s*$/im;
  const match = faqHeadingRegex.exec(body);
  if (!match) return [];

  const afterStart = body.slice(match.index + match[0].length);
  const nextSectionMatch = /\n(?:##\s+[^\n]+|---\s*\n)/.exec(afterStart);
  const faqSection = nextSectionMatch
    ? afterStart.slice(0, nextSectionMatch.index)
    : afterStart;

  const parts = faqSection.split(/^###\s+/m).slice(1);
  const faqs: Array<{ question: string; answer: string }> = [];

  for (const part of parts) {
    const newlineIdx = part.indexOf("\n");
    if (newlineIdx === -1) continue;
    const question = stripMarkdown(part.slice(0, newlineIdx)).trim();
    const answerRaw = part.slice(newlineIdx + 1).trim();
    const answer = stripMarkdown(answerRaw);
    if (question && answer) {
      faqs.push({ question, answer });
    }
  }

  return faqs;
}

export async function getSortedBlogPosts(): Promise<CollectionEntry<"blog">[]> {
  const allPosts = await getCollection("blog");
  return allPosts.sort((a, b) => {
    const diff = getPostDate(b).getTime() - getPostDate(a).getTime();
    if (diff !== 0) return diff;
    return getPostSlug(a).localeCompare(getPostSlug(b));
  });
}

export function escapeXml(str: string): string {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
