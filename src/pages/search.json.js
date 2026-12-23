import { getCollection } from 'astro:content';
export async function GET() {
  const posts = await getCollection('posts', p => !p.data.draft);
  return new Response(JSON.stringify(posts.map(p => ({ id: p.id, title: p.data.title, text: p.body ?? '' }))));
}
