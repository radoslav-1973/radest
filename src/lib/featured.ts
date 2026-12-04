import { getCollection, type CollectionEntry } from "astro:content";

type FeaturedPost = CollectionEntry<"tech" | "hiker">;

export async function getFeaturedPosts(limit = 6): Promise<FeaturedPost[]> {
  const [techPosts, hikerPosts] = await Promise.all([
    getCollection("tech", ({ data }) =>
      data.featured === true && (import.meta.env.PROD ? !data.draft : true)
    ),
    getCollection("hiker", ({ data }) =>
      data.featured === true && (import.meta.env.PROD ? !data.draft : true)
    ),
  ]);

  return [...techPosts, ...hikerPosts]
    .sort((a, b) => {
      const dateA = new Date(a.data.updatedDate ?? a.data.pubDate).valueOf();
      const dateB = new Date(b.data.updatedDate ?? b.data.pubDate).valueOf();
      return dateB - dateA;
    })
    .slice(0, limit);
}
