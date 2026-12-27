import { toProjectSummary } from '#lib/projects.js'
import { getProjectPost } from '#lib/server/project-posts.js'
import { getAllProjects } from '#lib/server/strapi.js'
import type { PageServerLoad } from './$types'

/**
 * Every project, baked at build time and trimmed to what the cards render.
 *
 * Filtering by `?type=` happens in the browser against this list, so the
 * page stays one static file. See +page.svelte.
 */
export const load: PageServerLoad = async ({ fetch }) => {
  const projects = await getAllProjects({ fetch })
  const summaries = projects.data.map(toProjectSummary)
  // The same rule the page uses to pick the pinned project.
  const pinned = summaries.find((p) => p.isFeatured) ?? summaries[0]

  return {
    projects: summaries,
    pinnedPost: pinned ? await getProjectPost(pinned.slug, fetch) : null,
  }
}
