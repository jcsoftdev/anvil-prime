import { getEntry } from 'astro:content';

export async function getLegalDocument(id: 'privacy' | 'terms') {
  const document = await getEntry('legal', id);
  if (!document) throw new Error(`Missing legal document: ${id}`);
  return document;
}
