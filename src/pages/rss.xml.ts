import type { APIRoute } from "astro";
import {
  SITE_URL,
  escapeXml,
  getAbsoluteUrl,
  getPostDate,
  getPostSlug,
  getSortedBlogPosts,
} from "../lib/blog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();
  const lastBuildDate = posts.length
    ? getPostDate(posts[0]).toUTCString()
    : new Date().toUTCString();

  const items = posts.map((post) => {
    const slug = getPostSlug(post);
    const link = `${SITE_URL}/blog/${slug}`;
    const pubDate = getPostDate(post).toUTCString();
    const imgUrl = getAbsoluteUrl(post.data.image);

    return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(post.data.categories)}</category>
      <description>${escapeXml(post.data.description)}</description>
      <enclosure url="${escapeXml(imgUrl)}" type="image/webp" length="0" />
    </item>`;
  });

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Matheus Costa — Blog de Engenharia de IA, Front-end e UX/UI Design</title>
    <link>${SITE_URL}/blog</link>
    <description>Artigos técnicos em Português do Brasil sobre Inteligência Artificial, LLMs, RAG, Agentes de IA, Forward Deployed Engineering, Front-end e UX/UI Design.</description>
    <language>pt-BR</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
};
