import type { APIRoute, GetStaticPaths } from "astro";
import type { CollectionEntry } from "astro:content";
import {
  SITE_URL,
  getPostDateIso,
  getPostModifiedDate,
  getPostSlug,
  getSortedBlogPosts,
} from "../../lib/blog";

export const prerender = true;

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getSortedBlogPosts();
  return posts.map((entry) => ({
    params: { slug: getPostSlug(entry) },
    props: { entry },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const entry = props.entry as CollectionEntry<"blog">;
  const slug = getPostSlug(entry);
  const canonicalUrl = `${SITE_URL}/blog/${slug}`;
  const publishedIso = getPostDateIso(entry);
  const modifiedIso = getPostModifiedDate(entry).toISOString().slice(0, 10);

  const md = [
    `# ${entry.data.title}`,
    "",
    `> ${entry.data.description}`,
    "",
    `- Autor: ${entry.data.author}`,
    `- Categoria: ${entry.data.categories}`,
    `- Publicado em: ${publishedIso}`,
    `- Atualizado em: ${modifiedIso}`,
    `- URL Canônica: ${canonicalUrl}`,
    "",
    entry.body.trim(),
    "",
  ].join("\n");

  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
};
