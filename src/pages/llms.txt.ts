import type { APIRoute } from "astro";
import {
  ROADMAP_SLUG,
  SITE_URL,
  getPostSlug,
  getSortedBlogPosts,
} from "../lib/blog";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();
  const pillar = posts.find((p) => getPostSlug(p) === ROADMAP_SLUG);
  const byCategory = new Map<string, typeof posts>();

  for (const post of posts) {
    const cat = post.data.categories || "Geral";
    const list = byCategory.get(cat) || [];
    list.push(post);
    byCategory.set(cat, list);
  }

  const lines: string[] = [
    "# Matheus Costa — UX/UI Design, Front-end e Engenharia de IA",
    "",
    `> Site oficial de Matheus Costa (São José do Rio Preto, SP, Brasil). Portfólio de UX/UI Design e Desenvolvimento Front-end e acervo técnico em Português do Brasil com ${posts.length} artigos completos, incluindo o Roadmap Completo de Forward Deployed Engineer (FDE) em Inteligência Artificial.`,
    "",
    "## Recursos para Agentes e Motores de Busca",
    "",
    `- [Página Inicial](${SITE_URL}/): Portfólio, serviços de Criação de Sites, Landing Pages, E-commerces e contato.`,
    `- [Índice do Blog](${SITE_URL}/blog): Listagem paginada de todos os ${posts.length} artigos técnicos.`,
    `- [Sitemap XML](${SITE_URL}/sitemap.xml): Mapa completo de URLs e imagens do site.`,
    `- [Feed RSS](${SITE_URL}/rss.xml): Feed RSS 2.0 atualizado em pt-BR.`,
    `- [Contexto Completo para LLMs](${SITE_URL}/llms-full.txt): Conteúdo integral em texto/Markdown de todos os ${posts.length} artigos.`,
    `- [Índice Estruturado JSON](${SITE_URL}/ai-index.json): Metadados, contagens de palavras e FAQs extraídas de todos os artigos.`,
    `- [AI Catalog](${SITE_URL}/.well-known/ai-catalog.json): Manifesto AgentReady de descoberta para agentes autônomos.`,
    "",
  ];

  if (pillar) {
    lines.push("## Guia Principal (Pilar)");
    lines.push("");
    lines.push(
      `- [${pillar.data.title}](${SITE_URL}/blog/${ROADMAP_SLUG}) ([Markdown](${SITE_URL}/blog/${ROADMAP_SLUG}.md)): ${pillar.data.description}`,
    );
    lines.push("");
  }

  lines.push("## Artigos por Categoria");
  lines.push("");

  for (const [category, catPosts] of byCategory.entries()) {
    lines.push(`### ${category}`);
    lines.push("");
    for (const post of catPosts) {
      const slug = getPostSlug(post);
      const url = `${SITE_URL}/blog/${slug}`;
      const mdUrl = `${SITE_URL}/blog/${slug}.md`;
      lines.push(
        `- [${post.data.title}](${url}) ([Markdown](${mdUrl})): ${post.data.description}`,
      );
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
