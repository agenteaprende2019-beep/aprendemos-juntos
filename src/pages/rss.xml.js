import rss from '@astrojs/rss';
import { SITE } from '../config/site';
import { getPublishedArticles } from '../utils/articles';

export async function GET(context) {
  const articles = await getPublishedArticles();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site || SITE.url,
    items: articles.map((article) => ({
      title: article.data.title,
      pubDate: article.data.pubDate,
      description: article.data.description,
      link: `/artigos/${article.id}/`,
    })),
    customData: `<language>pt-br</language>`,
  });
}
