import type { APIRoute } from "astro";
import {
  BLOG_PAGE_SIZE,
  ROADMAP_SLUG,
  SITE_URL,
  escapeXml,
  getAbsoluteUrl,
  getPostModifiedDate,
  getPostSlug,
  getSortedBlogPosts,
} from "../lib/blog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();
  const latestPostIso = posts.length
    ? getPostModifiedDate(posts[0]).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const totalPages = Math.max(1, Math.ceil(posts.length / BLOG_PAGE_SIZE));

  const urls: string[] = [];

  urls.push(`  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${latestPostIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`);

  urls.push(`  <url>
    <loc>${SITE_URL}/blog</loc>
    <lastmod>${latestPostIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`);

  for (let p = 2; p <= totalPages; p++) {
    urls.push(`  <url>
    <loc>${SITE_URL}/blog/${p}</loc>
    <lastmod>${latestPostIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`);
  }

  for (const post of posts) {
    const slug = getPostSlug(post);
    const lastmod = getPostModifiedDate(post).toISOString().slice(0, 10);
    const priority = slug === ROADMAP_SLUG ? "0.95" : "0.8";
    const loc = `${SITE_URL}/blog/${slug}`;
    const imgLoc = getAbsoluteUrl(post.data.image);
    const imgTitle = escapeXml(post.data.title);

    urls.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
    <image:image>
      <image:loc>${escapeXml(imgLoc)}</image:loc>
      <image:title>${imgTitle}</image:title>
    </image:image>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
