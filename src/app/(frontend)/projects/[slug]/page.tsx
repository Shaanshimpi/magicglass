import React, { cache } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getProjectsPageCmsData } from '@/lib/cms'
import { findProjectBySlug, getProjectSlug } from '@/lib/projectSlug'
import { ProjectDetailView } from '@/components/Projects/ProjectDetailView'
import { ProjectItem } from '@/types/projects.types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const getCachedProjectsData = cache(async () => {
  return getProjectsPageCmsData()
})

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  try {
    const projectsPageData = await getCachedProjectsData()
    const allProjects = projectsPageData.allProjects as ProjectItem[]
    return allProjects.map((project) => ({
      slug: getProjectSlug(project),
    }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const projectsPageData = await getCachedProjectsData()
  const project = findProjectBySlug(projectsPageData.allProjects as ProjectItem[], slug)

  if (!project) {
    return {
      title: 'Project Not Found | Magic Glass',
    }
  }

  return {
    title: `${project.title} | ${project.category} Project | Magic Glass`,
    description: `${project.title} in ${project.location} by ${project.developer} — ${project.glassDescription} for ${project.application}.`,
  }
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const projectsPageData = await getCachedProjectsData()
  const allProjects = projectsPageData.allProjects as ProjectItem[]
  const project = findProjectBySlug(allProjects, slug)

  if (!project) {
    notFound()
  }

  const relatedProjects = allProjects
    .filter(
      (p) =>
        p.id !== project.id &&
        p.category.toLowerCase() === project.category.toLowerCase()
    )
    .slice(0, 3)

  return <ProjectDetailView project={project} relatedProjects={relatedProjects} />
}
