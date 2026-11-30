import { ProjectItem } from '@/types/projects.types'

/**
 * Generates a URL-safe slug for a project.
 * Prefers an explicit `slug` if present, otherwise kebab-cases the title, falling back to `id`.
 */
export function getProjectSlug(project: ProjectItem): string {
  const explicitSlug = (project as ProjectItem & { slug?: string }).slug
  if (explicitSlug && explicitSlug.trim()) {
    return explicitSlug.trim().toLowerCase()
  }
  if (project.title && project.title.trim()) {
    return project.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }
  return project.id
}

/**
 * Finds a project by slug, id, or kebab-cased title.
 */
export function findProjectBySlug(projects: ProjectItem[], slug: string): ProjectItem | undefined {
  const normalized = slug.toLowerCase().trim()
  return projects.find((p) => {
    const explicitSlug = (p as ProjectItem & { slug?: string }).slug
    return (
      (explicitSlug && explicitSlug.toLowerCase() === normalized) ||
      p.id.toLowerCase() === normalized ||
      getProjectSlug(p) === normalized
    )
  })
}
