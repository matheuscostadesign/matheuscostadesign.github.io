import type { APIRoute } from "astro";
import { SITE_URL } from "../lib/blog";

export const prerender = true;

const AI_AGENTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "anthropic-ai",
  "meta-webindexer",
  "meta-externalfetcher",
  "meta-externalagent",
  "Applebot",
  "Applebot-Extended",
  "BraveBot",
  "DuckAssistBot",
  "GrokBot",
  "xAI-Bot",
  "DeepSeekBot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
];

export const GET: APIRoute = () => {
  const lines: string[] = [];

  for (const agent of AI_AGENTS) {
    lines.push(`User-agent: ${agent}`);
    lines.push("Allow: /");
    lines.push("");
  }

  lines.push("User-agent: *");
  lines.push("Allow: /");
  lines.push("");
  lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
