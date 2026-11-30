import React from 'react'
import Link from 'next/link'
import { ProjectItem } from '@/types/projects.types'
import { getProjectFallbackImage } from '@/lib/projectImages'
import { getProjectSlug } from '@/lib/projectSlug'
import { ProjectInquireButton } from './ProjectInquireButton'
import { ProjectImageWithFallback } from './ProjectImageWithFallback'
import styles from './ProjectDetailView.module.css'

interface ProjectDetailViewProps {
  project: ProjectItem
  relatedProjects: ProjectItem[]
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  relatedProjects,
}) => {
  return (
    <div className={styles.pageWrapper}>
      <nav className={styles.breadcrumbBar} aria-label="Breadcrumb">
        <Link href="/projects" className={styles.backLink}>
          &larr; All Projects
        </Link>
        <span className={styles.breadcrumbSep}>/</span>
        <span>{project.category}</span>
        <span className={styles.breadcrumbSep}>/</span>
        <span className={styles.breadcrumbCurrent}>{project.title}</span>
      </nav>

      <section className={styles.heroSplit}>
        <div className={styles.imageCol}>
          <ProjectImageWithFallback
            src={project.image}
            fallbackSrc={getProjectFallbackImage(project)}
            alt={project.title}
            sizes="(max-width: 960px) 100vw, 55vw"
            quality={85}
            priority
            className={styles.heroImage}
          />
        </div>

        <div className={styles.detailsCol}>
          <div>
            <div className={styles.categoryTag}>{project.category} PROJECT</div>
            <h1 className={styles.projectTitle}>{project.title}</h1>

            <div className={styles.specsGrid}>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Developer / Client</span>
                <span className={styles.specValue}>{project.developer}</span>
              </div>

              <div className={styles.specItem}>
                <span className={styles.specLabel}>Location</span>
                <span className={styles.specValue}>{project.location}</span>
              </div>

              <div className={styles.specItem}>
                <span className={styles.specLabel}>Application</span>
                <span className={styles.specValue}>{project.application}</span>
              </div>

              <div className={styles.specItem}>
                <span className={styles.specLabel}>Glass Specification</span>
                <span className={styles.specValue}>{project.glassDescription}</span>
              </div>

              {project.areaSqMtr !== null && project.areaSqMtr !== undefined && (
                <div className={styles.specItem}>
                  <span className={styles.specLabel}>Glazing Volume</span>
                  <span className={styles.specValue}>
                    {project.areaSqMtr.toLocaleString()} Sq. Mtr
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className={styles.ctaBlock}>
            <ProjectInquireButton className={styles.inquireButton} />
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className={styles.relatedSection}>
          <div className={styles.relatedInner}>
            <div className={styles.relatedHeader}>
              <h2 className={styles.relatedTitle}>More {project.category} Projects</h2>
              <Link href="/projects" className={styles.viewAllLink}>
                View All Projects &rarr;
              </Link>
            </div>

            <div className={styles.relatedGrid}>
              {relatedProjects.map((item) => (
                <Link
                  key={item.id}
                  href={`/projects/${getProjectSlug(item)}`}
                  className={styles.relatedCard}
                >
                  <div className={styles.relatedImageWrap}>
                    <ProjectImageWithFallback
                      src={item.image}
                      fallbackSrc={getProjectFallbackImage(item)}
                      alt={item.title}
                      sizes="(max-width: 960px) 100vw, 33vw"
                      quality={75}
                      className={styles.relatedImage}
                    />
                  </div>
                  <div className={styles.relatedCardCategory}>{item.category}</div>
                  <h3 className={styles.relatedCardTitle}>{item.title}</h3>
                  <div className={styles.relatedCardMeta}>
                    {item.developer} &bull; {item.location}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
