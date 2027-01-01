// Static copy of the published content (public/data), used when Supabase refuses a request.
const get = async <T,>(url: string): Promise<T | null> => {
  try { const r = await fetch(url); return r.ok ? ((await r.json()) as T) : null; } catch { return null; }
};
export const snapArticle = (slug: string) => get<any>(`/data/articles/${encodeURIComponent(slug)}.json`);
export const snapArticles = async () => (await get<any[]>('/data/articles-index.json')) || [];
export const snapDestinations = async () => (await get<any[]>('/data/destinations.json')) || [];
