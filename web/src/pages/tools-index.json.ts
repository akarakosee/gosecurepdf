import type { APIRoute } from 'astro';
import { TOOL_CATEGORIES, TOOLS } from '../data/tools';

export const GET: APIRoute = () => {
  const categories = TOOL_CATEGORIES.map((category) => ({
    id: category.id,
    en: {
      name: category.en.name,
      shortName: category.en.shortName,
    },
    tr: {
      name: category.tr.name,
      shortName: category.tr.shortName,
    },
  }));

  const tools = TOOLS.map((tool) => ({
    slug: tool.slug,
    category: tool.category,
    ...(tool.core ? { core: true } : {}),
    keywords: tool.keywords,
    en: {
      name: tool.en.name,
      summary: tool.en.summary,
    },
    tr: {
      name: tool.tr.name,
      summary: tool.tr.summary,
    },
  }));

  return new Response(JSON.stringify({ categories, tools }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
