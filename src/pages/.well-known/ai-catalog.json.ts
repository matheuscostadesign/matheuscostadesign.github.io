import type { APIRoute } from "astro";
import { ROADMAP_SLUG, SITE_URL } from "../../lib/blog";

export const prerender = true;

export const GET: APIRoute = () => {
  const catalog = {
    schemaVersion: "0.1",
    name: "Matheus Costa — UX/UI Design, Front-end e Engenharia de IA",
    description:
      "Portfólio de UX/UI Design e Desenvolvimento Front-end com acervo técnico em Português do Brasil sobre Inteligência Artificial, LLMs, RAG, Agentes de IA e Forward Deployed Engineering.",
    url: SITE_URL,
    language: "pt-BR",
    resources: {
      llmsTxt: `${SITE_URL}/llms.txt`,
      llmsFullTxt: `${SITE_URL}/llms-full.txt`,
      aiIndex: `${SITE_URL}/ai-index.json`,
      sitemap: `${SITE_URL}/sitemap.xml`,
      rss: `${SITE_URL}/rss.xml`,
      roadmapPillar: `${SITE_URL}/blog/${ROADMAP_SLUG}`,
      markdownMirrors: `${SITE_URL}/blog/{slug}.md`,
    },
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
