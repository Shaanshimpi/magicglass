'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'

interface ProjectImageWithFallbackProps {
  src: string
  fallbackSrc: string
  alt: string
  sizes: string
  quality?: number
  priority?: boolean
  className?: string
}

export const ProjectImageWithFallback: React.FC<ProjectImageWithFallbackProps> = ({
  src,
  fallbackSrc,
  alt,
  sizes,
  quality = 85,
  priority = false,
  className,
}) => {
  const [imgSrc, setImgSrc] = useState(src)

  useEffect(() => {
    setImgSrc(src)
  }, [src])

  return (
    <Image
      src={imgSrc || fallbackSrc}
      alt={alt}
      fill
      priority={priority}
      loading={priority ? 'eager' : 'lazy'}
      sizes={sizes}
      quality={quality}
      className={className}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc)
        }
      }}
    />
  )
}
