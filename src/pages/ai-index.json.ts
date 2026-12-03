import type { APIRoute } from "astro";
import {
  ROADMAP_SLUG,
  SITE_URL,
  extractFaqs,
  getAbsoluteUrl,
  getPostDateIso,
  getPostModifiedDate,
  getPostSlug,
  getReadingStats,
  getSortedBlogPosts,
} from "../lib/blog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();
  const generatedAt = new Date().toISOString();

  const articles = posts.map((post) => {
    const slug = getPostSlug(post);
    const { wordCount, readTimeMinutes } = getReadingStats(post.body || "");
    const faqs = extractFaqs(post.body || "");

    return {
      title: post.data.title,
      description: post.data.description,
      slug,
      url: `${SITE_URL}/blog/${slug}`,
      markdownUrl: `${SITE_URL}/blog/${slug}.md`,
      category: post.data.categories,
      author: post.data.author,
      datePublished: getPostDateIso(post),
      dateModified: getPostModifiedDate(post).toISOString().slice(0, 10),
      image: getAbsoluteUrl(post.data.image),
      wordCount,
      readingTimeMinutes: readTimeMinutes,
      faqs,
    };
  });

  const payload = {
    site: SITE_URL,
    generatedAt,
    language: "pt-BR",
    totalArticles: articles.length,
    pillarUrl: `${SITE_URL}/blog/${ROADMAP_SLUG}`,
    articles,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
