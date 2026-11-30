'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import styles from './PdpHero.module.css'

const DEFAULT_HERO_FALLBACK = '/images/products/heroes/toughened-glass.png'

export interface PdpHeroMetric {
  value: string
  label: string
  sub?: string
}

interface PdpHeroProps {
  indexNumber?: string
  title: string
  subheading?: string
  category: string
  heroImage: string
  description?: string
  primaryCta?: string
  onCtaClick?: () => void
  metrics?: PdpHeroMetric[]
}

export const PdpHero: React.FC<PdpHeroProps> = ({
  indexNumber,
  title,
  subheading,
  category,
  heroImage,
  description,
  primaryCta,
  onCtaClick,
  metrics,
}) => {
  const [src, setSrc] = useState<string>(heroImage || DEFAULT_HERO_FALLBACK)

  useEffect(() => {
    setSrc(heroImage || DEFAULT_HERO_FALLBACK)
  }, [heroImage])

  const hasRightCol = Boolean(description || primaryCta)

  return (
    <section className={styles.heroSection}>
      <div className={styles.heroInner}>
        {/* Top Swiss Index Bar with Hairline Dividers */}
        <div className={styles.swissIndexBar}>
          <div className={styles.swissLeftIndex}>
            <span className={styles.swissRefTag}>
              SPEC.MG // {indexNumber || '05'}
            </span>
            <span className={styles.swissCategory} data-cms-field="category">
              {category}
            </span>
          </div>
          <div className={styles.swissRightLocation}>
            <span>FACILITY PUNE // EN-12150 STANDARD</span>
          </div>
        </div>

        {/* Typographic Architecture */}
        <div
          className={`${styles.swissHeaderBlock} ${
            !hasRightCol ? styles.swissHeaderBlockSingle : ''
          }`}
        >
          <div className={styles.swissTitleCol}>
            <h1 className={styles.swissTitle} data-cms-field="title">
              {title}
            </h1>
            {subheading && (
              <p className={styles.swissTagline} data-cms-field="subheading">
                {subheading}
              </p>
            )}
          </div>

          {hasRightCol && (
            <div className={styles.swissDescCol}>
              {description && <p className={styles.swissDesc}>{description}</p>}
              {primaryCta && (
                <div className={styles.swissCtaWrap}>
                  <button
                    type="button"
                    className={styles.swissButton}
                    onClick={onCtaClick}
                  >
                    <span>{primaryCta}</span>
                    <span className={styles.btnIconPod}>
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M4 12L12 4M12 4H6M12 4V10"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Technical Data Strip */}
        {metrics && metrics.length > 0 && (
          <div className={styles.swissDataStrip}>
            {metrics.map((m, idx) => (
              <div key={idx} className={styles.swissDataCell}>
                <div className={styles.swissCellVal}>{m.value}</div>
                <div className={styles.swissCellLbl}>{m.label}</div>
                {m.sub && <div className={styles.swissCellSub}>{m.sub}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Expansive Architectural Blueprint Image Frame */}
        <div className={styles.swissImageFrame}>
          <Image
            src={src}
            alt={title}
            fill
            priority
            sizes="(max-width: 1360px) 100vw, 1360px"
            quality={85}
            className={styles.swissImage}
            onError={() => setSrc(DEFAULT_HERO_FALLBACK)}
          />
          <div className={styles.swissImageCoords}>
            <span>FACILITY COORDINATES: 18.5204° N, 73.8567° E</span>
            <span>MAGIC GLASS FABRICATION MATRIX</span>
          </div>
        </div>
      </div>
    </section>
  )
}
