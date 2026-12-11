'use client'

import React, { useRef, useEffect } from 'react'
import Link from 'next/link'
import styles from './PdpDiscoverSlider.module.css'
import { PdpScrubbedImage } from './PdpScrubbedImage'
import type { PdpLinkedProject } from './pdpProjectsRegistry'
import { FiArrowUpRight } from 'react-icons/fi'

interface PdpDiscoverSliderProps {
  images?: Array<string | PdpLinkedProject | any>
  title?: string
}

const DEFAULT_DISCOVER_IMAGES: PdpLinkedProject[] = [
  {
    slug: 'balmoral-by-riverside',
    title: 'Balmoral by Riverside',
    developer: 'Kasturi Builder',
    location: 'Baner, Pune',
    category: 'Residential',
    src: '/images/projects/balmoral-by-riverside.jpg',
  },
  {
    slug: 'the-ark',
    title: 'The Ark',
    developer: 'Tribeca Developers',
    location: 'NIBM, Pune',
    category: 'Residential',
    src: '/images/projects/the-ark.jpg',
  },
  {
    slug: 'verde',
    title: 'Verde Luxury Residence',
    developer: 'ABIL Group',
    location: 'Vimanagar, Pune',
    category: 'Residential',
    src: '/images/projects/verde.jpg',
  },
  {
    slug: 'ganga-platino',
    title: 'Ganga Platino',
    developer: 'Goel Ganga Developments',
    location: 'Kharadi, Pune',
    category: 'Residential',
    src: '/images/projects/ganga-platino.jpg',
  },
]

function normalizeSliderProject(raw: any): PdpLinkedProject {
  if (raw && typeof raw === 'object' && raw.src && raw.title) {
    return raw as PdpLinkedProject
  }
  const src =
    typeof raw === 'string'
      ? raw
      : raw?.src || raw?.imageUrl || raw?.image?.url || '/images/projects/balmoral-by-riverside.jpg'
  const filename = src.split('/').pop()?.split('.')[0] || 'project'
  const title =
    raw?.title ||
    filename
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c: string) => c.toUpperCase())
  return {
    slug: raw?.slug || filename.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    title,
    developer: raw?.developer,
    location: raw?.location,
    category: raw?.category || 'Featured Project',
    src,
  }
}

export const PdpDiscoverSlider: React.FC<PdpDiscoverSliderProps> = ({
  images,
  title = 'Discover Architectural Excellence',
}) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const currentIndexRef = useRef(0)
  const isProgrammaticScroll = useRef(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const scrollRafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      if (scrollRafRef.current) {
        cancelAnimationFrame(scrollRafRef.current)
      }
    }
  }, [])

  const activeImages =
    Array.isArray(images) && images.length > 0
      ? images
      : DEFAULT_DISCOVER_IMAGES

  const handleTrackScroll = () => {
    if (isProgrammaticScroll.current || !trackRef.current) return
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current)
    scrollRafRef.current = requestAnimationFrame(() => {
      const track = trackRef.current
      if (!track) return
      const cards = Array.from(track.children) as HTMLElement[]
      if (cards.length === 0) return

      const scrollLeft = track.scrollLeft + track.offsetLeft
      let closestIndex = 0
      let minDiff = Infinity

      for (let i = 0; i < cards.length; i++) {
        const diff = Math.abs(cards[i].offsetLeft - scrollLeft)
        if (diff < minDiff) {
          minDiff = diff
          closestIndex = i
        }
      }
      currentIndexRef.current = closestIndex
    })
  }

  const handleScroll = (direction: 'left' | 'right') => {
    if (!trackRef.current) return
    const track = trackRef.current
    const cards = Array.from(track.children) as HTMLElement[]
    if (cards.length === 0) return

    let targetIndex =
      direction === 'left'
        ? currentIndexRef.current - 1
        : currentIndexRef.current + 1

    if (targetIndex < 0) targetIndex = 0
    if (targetIndex >= cards.length) targetIndex = cards.length - 1

    currentIndexRef.current = targetIndex

    const targetCard = cards[targetIndex]
    if (targetCard) {
      isProgrammaticScroll.current = true
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
      scrollTimeoutRef.current = setTimeout(() => {
        isProgrammaticScroll.current = false
      }, 500)

      const targetScroll =
        track.scrollLeft +
        (targetCard.getBoundingClientRect().left - track.getBoundingClientRect().left)

      track.scrollTo({
        left: targetScroll,
        behavior: 'smooth',
      })
    }
  }

  return (
    <section className={styles.discoverSection}>
      <div className={styles.discoverHeader}>
        <div>
          <span className={styles.sectionBadge}>DISCOVER</span>
          <h2 className={styles.sectionTitle} data-cms-field="discoverTitle">
            <span className={styles.redHeading}>Featured</span>{' '}
            {title ? title.replace(/^Featured\s+/i, '') : 'Installations'}
          </h2>
        </div>

        <div className={styles.sliderNav}>
          <button
            type="button"
            className={styles.arrowBtn}
            onClick={() => handleScroll('left')}
            aria-label="Previous Slide"
          >
            ←
          </button>
          <button
            type="button"
            className={styles.arrowBtn}
            onClick={() => handleScroll('right')}
            aria-label="Next Slide"
          >
            →
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className={styles.slideTrack}
        data-cms-field="sliderImages"
        onScroll={handleTrackScroll}
      >
        {activeImages.map((rawItem, index) => {
          const project = normalizeSliderProject(rawItem)
          const projectHref = project.slug ? `/projects#${project.slug}` : '/projects'
          return (
            <div key={index} className={styles.slideCard}>
              <Link
                href={projectHref}
                className={styles.cardLinkWrapper}
                title={`View ${project.title} in Projects Portfolio`}
              >
                <div className={styles.imageFrame}>
                  <PdpScrubbedImage
                    src={project.src}
                    alt={`${project.title} - Magic Glass Installation`}
                    width="100%"
                    height="100%"
                    eager={index < 3}
                  />
                  {project.category && (
                    <div className={styles.imageOverlayBadge}>
                      <span>{project.category}</span>
                    </div>
                  )}
                </div>
                <div className={styles.cardFooter}>
                  <div className={styles.footerTopRow}>
                    <span className={styles.cardNumber}>FEATURED // 0{index + 1}</span>
                    <span className={styles.projectTag} title={project.title}>
                      {project.title}
                    </span>
                  </div>
                  {(project.developer || project.location) && (
                    <div className={styles.footerDetailsRow}>
                      <span className={styles.projectSubtitle}>
                        {[project.developer, project.location].filter(Boolean).join(' • ')}
                      </span>
                      <span className={styles.viewProjectArrow}>
                        <FiArrowUpRight size={13} />
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
