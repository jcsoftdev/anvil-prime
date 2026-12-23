import { getCollection } from 'astro:content';

export async function getInsights() {
  const posts = await getCollection('insights');
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
