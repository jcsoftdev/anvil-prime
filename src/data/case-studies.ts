import { getCollection } from 'astro:content';

export async function getCaseStudies() {
  const studies = await getCollection('case-studies');
  return studies.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
