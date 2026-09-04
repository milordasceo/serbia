import { COUNTRY_ARTICLES } from "@/content/country";
import { ARTICLES, type Article } from "@/content/guide";

export function allArticles(): Article[] {
  return [...ARTICLES, ...COUNTRY_ARTICLES];
}

export function findArticle(id: string): Article | undefined {
  return allArticles().find((item) => item.id === id);
}
