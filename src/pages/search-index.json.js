import { CATEGORY_MAP } from '../config/site';
import {
  formatDateBR,
  getArticleThumbnail,
  getPublishedArticles,
} from '../utils/articles';

export async function GET() {
  const articles = await getPublishedArticles();

  const payload = articles.map((article) => ({
    id: article.id,
    url: `/artigos/${article.id}/`,
    title: article.data.title,
    description: article.data.description,
    category: article.data.category,
    categoryName: CATEGORY_MAP[article.data.category]?.shortName || article.data.category,
    tags: article.data.tags,
    thumbnail: getArticleThumbnail(article),
    hasVideo: Boolean(article.data.youtubeId),
    dateLabel: formatDateBR(article.data.pubDate),
    readingTime: article.data.readingTime,
  }));

  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
