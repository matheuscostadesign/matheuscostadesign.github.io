import type { APIRoute } from "astro";
import {
  SITE_URL,
  getPostDateIso,
  getPostSlug,
  getSortedBlogPosts,
} from "../lib/blog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();

  const header = [
    "# Matheus Costa — Acervo Completo de Artigos Técnicos (pt-BR)",
    "",
    `> Conteúdo integral estruturado de ${posts.length} artigos sobre Engenharia de IA, Forward Deployed Engineering, LLMs, RAG, Agentes de IA, Agentes de Voz, Front-end e UX/UI Design.`,
    `> Site: ${SITE_URL}`,
    `> Autor: Matheus Costa`,
    "",
    "---",
    "",
  ].join("\n");

  const sections = posts.map((post) => {
    const slug = getPostSlug(post);
    const url = `${SITE_URL}/blog/${slug}`;
    const mdUrl = `${SITE_URL}/blog/${slug}.md`;
    const dateIso = getPostDateIso(post);

    return [
      `# ${post.data.title}`,
      "",
      `- URL Canônica: ${url}`,
      `- Versão Markdown: ${mdUrl}`,
      `- Categoria: ${post.data.categories}`,
      `- Autor: ${post.data.author}`,
      `- Publicado em: ${dateIso}`,
      `- Resumo: ${post.data.description}`,
      "",
      post.body.trim(),
      "",
      "---",
      "",
    ].join("\n");
  });

  return new Response(header + sections.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
