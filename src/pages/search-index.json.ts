import type { APIRoute } from "astro";
import {
  getPostDateIso,
  getPostSlug,
  getSortedBlogPosts,
  stripMarkdown,
} from "../lib/blog";

export const prerender = true;

interface SearchItem {
  type: "blog" | "page";
  title: string;
  description: string;
  category: string;
  url: string;
  date?: string;
  image?: string;
  content: string;
}

const SITE_PAGES: SearchItem[] = [
  {
    type: "page",
    title: "Início — Matheus Costa",
    description:
      "Web designer e desenvolvedor front-end em São José do Rio Preto/SP. Criação de sites profissionais, landing pages e design UI/UX.",
    category: "Página",
    url: "/",
    content:
      "Matheus Costa UX/UI Designer Desenvolvedor Front-end Engenharia de IA portfólio projetos",
  },
  {
    type: "page",
    title: "Landing Page de Alta Conversão",
    description:
      "Página única de alta conversão, feita sob medida para anúncios, tráfego pago e captação de leads.",
    category: "Serviço",
    url: "/#servicos",
    content:
      "serviços landing page conversão anúncios tráfego pago leads orçamento",
  },
  {
    type: "page",
    title: "Site Institucional Completo",
    description:
      "Site institucional completo e dinâmico, desenvolvido para transmitir autoridade e fortalecer sua marca.",
    category: "Serviço",
    url: "/#servicos",
    content:
      "serviços criação de sites institucional empresa clínica loja escritório autoridade",
  },
  {
    type: "page",
    title: "Design UI/UX & Prototipagem",
    description:
      "Prototipagem, pesquisa de usuários, design system e interfaces navegáveis com foco em usabilidade e estética moderna.",
    category: "Serviço",
    url: "/#servicos",
    content:
      "serviços design ui ux figma prototipagem design system usabilidade interface",
  },
  {
    type: "page",
    title: "Blog & Insights",
    description:
      "Artigos e guias práticos sobre Engenharia de IA, LLMs, RAG, Agentes de IA, Front-end e UX/UI Design.",
    category: "Página",
    url: "/blog",
    content:
      "blog artigos tutoriais guias inteligência artificial front-end design",
  },
  {
    type: "page",
    title: "Contato & Orçamento",
    description:
      "Entre em contato pelo WhatsApp ou redes sociais para solicitar um orçamento de site, landing page ou design UI/UX.",
    category: "Seção",
    url: "/#contato",
    content:
      "contato whatsapp orçamento email linkedin github instagram behance dribbble",
  },
];

export const GET: APIRoute = async () => {
  const posts = await getSortedBlogPosts();

  const blogItems: SearchItem[] = posts.map((post) => {
    const slug = getPostSlug(post);
    return {
      type: "blog",
      title: post.data.title,
      description: post.data.description,
      category: post.data.categories,
      url: `/blog/${slug}`,
      date: getPostDateIso(post),
      image: post.data.image,
      content: stripMarkdown(post.body || "").slice(0, 800),
    };
  });

  const items: SearchItem[] = [...blogItems, ...SITE_PAGES];

  return new Response(JSON.stringify({ items }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
