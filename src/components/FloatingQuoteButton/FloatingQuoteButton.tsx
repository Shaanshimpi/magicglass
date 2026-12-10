'use client'

import React, { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import styles from './FloatingQuoteButton.module.css'

interface FloatingQuoteButtonProps {
  onOpenQuoteDrawer: () => void
}

export const FloatingQuoteButton: React.FC<FloatingQuoteButtonProps> = ({
  onOpenQuoteDrawer,
}) => {
  const pathname = usePathname()
  const [isNearBottom, setIsNearBottom] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const footer = document.getElementById('footer')
    if (footer && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0]
          if (entry) {
            setIsNearBottom(entry.isIntersecting)
          }
        },
        {
          // Trigger jump animation when user scrolls within 550px of the footer
          rootMargin: '0px 0px 550px 0px',
          threshold: 0,
        }
      )
      observer.observe(footer)
      return () => observer.disconnect()
    }

    let rafId: number | null = null
    const checkBottom = () => {
      const scrollY = window.scrollY || window.pageYOffset
      const winHeight = window.innerHeight || 800
      const docHeight = document.documentElement.scrollHeight
      setIsNearBottom(scrollY + winHeight >= docHeight - 500)
    }

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(checkBottom)
    }

    checkBottom()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [pathname])

  return (
    <div className={styles.floatingContainer}>
      <button
        type="button"
        className={`${styles.floatingBtn} ${isNearBottom ? styles.bouncingJump : ''}`}
        onClick={onOpenQuoteDrawer}
        aria-label="Request Technical Quote"
      >
        <span className={styles.iconDot} />
        <span>GET A QUOTE</span>
      </button>
    </div>
  )
}
