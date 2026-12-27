import { toPostSummary, type PostSummary } from '#components/blog/posts.js'
import { projectPosts } from '#lib/data/profile.js'
import { getAllArticles } from '#lib/devto.js'

/** The post featured beside a project, or null when it has none. */
export const getProjectPost = async (
  projectSlug: string,
  fetchFn: typeof fetch
): Promise<PostSummary | null> => {
  const slug = projectPosts[projectSlug]
  if (!slug) return null

  const article = (await getAllArticles(fetchFn)).find((a) => a.slug === slug)
  return article ? toPostSummary(article) : null
}
