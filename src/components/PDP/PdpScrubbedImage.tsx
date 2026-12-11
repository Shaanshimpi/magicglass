'use client'

import React, { useRef, useEffect, useState } from 'react'
import Image from 'next/image'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './PdpScrubbedImage.module.css'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const DEFAULT_FALLBACK_IMG = '/images/projects/balmoral-by-riverside.jpg'

interface PdpScrubbedImageProps {
  src: string
  alt: string
  width?: string
  height?: string
  marginLeft?: string
  marginTop?: string
  className?: string
  fallbackSrc?: string
  showWatermark?: boolean
  eager?: boolean
}

export const PdpScrubbedImage: React.FC<PdpScrubbedImageProps> = ({
  src,
  alt,
  width = '100%',
  height = '420px',
  marginLeft = '0px',
  marginTop = '0px',
  className = '',
  fallbackSrc = DEFAULT_FALLBACK_IMG,
  showWatermark = true,
  eager = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc)
  const [hasError, setHasError] = useState<boolean>(false)

  useEffect(() => {
    setImgSrc(src || fallbackSrc)
    setHasError(false)
  }, [src, fallbackSrc])

  useEffect(() => {
    if (!containerRef.current) return

    const ctx = gsap.context(() => {
      // Pure GPU-composited transform + opacity scrub (no expensive filter: blur repaints)
      gsap.fromTo(
        containerRef.current,
        {
          scale: 0.9,
          opacity: 0.55,
        },
        {
          scale: 1.0,
          opacity: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'top 50%',
            scrub: 0.6,
          },
        }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  const handleError = () => {
    if (!hasError) {
      setHasError(true)
      setImgSrc(fallbackSrc)
    }
  }

  return (
    <div
      ref={containerRef}
      className={`${styles.scrubbedContainer} ${className}`}
      style={{
        width,
        height,
        marginLeft,
        marginTop,
      }}
    >
      <Image
        src={imgSrc}
        alt={alt}
        fill
        className={styles.scrubbedImage}
        sizes="(max-width: 768px) 100vw, 600px"
        quality={75}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={handleError}
        unoptimized={imgSrc.endsWith('.svg') || imgSrc.startsWith('http://')}
      />
    </div>
  )
}
