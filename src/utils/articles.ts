import { getCollection, type CollectionEntry } from 'astro:content';

export type ArticleEntry = CollectionEntry<'artigos'>;

export async function getPublishedArticles(): Promise<ArticleEntry[]> {
  const all = await getCollection('artigos', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function getArticleThumbnail(article: ArticleEntry): string {
  if (article.data.thumbnail) {
    // Promove automaticamente miniaturas hqdefault antigas para Full HD (1280x720)
    return article.data.thumbnail.replace('/hqdefault.jpg', '/maxresdefault.jpg');
  }
  if (article.data.youtubeId) {
    return `https://i.ytimg.com/vi/${article.data.youtubeId}/maxresdefault.jpg`;
  }
  return '/og-default.svg';
}

export function getArticleFallbackThumbnail(article: ArticleEntry): string {
  if (article.data.youtubeId) {
    return `https://i.ytimg.com/vi/${article.data.youtubeId}/hqdefault.jpg`;
  }
  return '/og-default.svg';
}

export function formatDateBR(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateLongBR(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
