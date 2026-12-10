'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Header.module.css'

interface HeaderProps {
  onOpenQuoteDrawer?: () => void
  isLoaded?: boolean
  onNavigatePreview?: (pageTab: string) => void
  cmsData?: {
    logo?: string
    navLinks?: Array<{ label: string; href: string }>
    ctaButtons?: Array<{ label: string; href: string; variant?: string }>
  }
}

export const Header: React.FC<HeaderProps> = ({
  onNavigatePreview,
  cmsData,
}) => {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuOverlayRef = useRef<HTMLDivElement>(null)

  // Automatically close mobile menu whenever route changes
  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  const handleCloseMenu = () => {
    setIsMenuOpen(false)
  }

  const handleNavClick = (e: React.MouseEvent, pageTab: string) => {
    handleCloseMenu()
    if (onNavigatePreview) {
      e.preventDefault()
      onNavigatePreview(pageTab)
    }
  }

  const defaultNavLinks = [
    { label: 'About', href: '/about' },
    { label: 'Products', href: '/products' },
    { label: 'Toughened Glass', href: '/products/toughened-glass' },
    { label: 'Industry Solution', href: '/industry-solution' },
    { label: 'Infrastructure', href: '/infrastructure' },
    { label: 'Projects', href: '/projects' },
    { label: 'Contact Us', href: '/contact-us' },
  ]

  const navItems = cmsData?.navLinks && cmsData.navLinks.length > 0
    ? cmsData.navLinks
    : defaultNavLinks

  const getPageTab = (href: string) => {
    if (href === '/about') return 'about'
    if (href === '/products') return 'products'
    if (href.includes('toughened-glass')) return 'toughened-glass'
    if (href.includes('industry-solution')) return 'industry-solution'
    if (href.includes('infrastructure')) return 'infrastructure'
    if (href.includes('projects')) return 'projects'
    if (href.includes('contact')) return 'contact-us'
    return href.replace(/^\//, '')
  }

  return (
    <>
      <header className={styles.headerContainer}>
        <Link
          href="/"
          className={styles.logoLink}
          onClick={(e) => handleNavClick(e, 'home')}
        >
          <Image
            src="/images/logo.png"
            alt="Magic Glass Logo"
            width={150}
            height={50}
            className={styles.logoImage}
            priority
          />
        </Link>

        <nav className={styles.desktopNav}>
          <ul className={styles.navLinks}>
            {navItems.map((item, idx) => (
              <li key={idx}>
                <Link
                  href={item.href}
                  className={styles.navLink}
                  onClick={(e) => handleNavClick(e, getPageTab(item.href))}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.mobileMenuBtn}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <div className={`${styles.hamburgerLines} ${isMenuOpen ? styles.open : ''}`}>
              <span />
              <span />
            </div>
          </button>
        </div>
      </header>

      <div
        ref={menuOverlayRef}
        className={`${styles.menuOverlay} ${isMenuOpen ? styles.menuOverlayOpen : ''}`}
        onClick={(e) => {
          if (e.target === menuOverlayRef.current) handleCloseMenu()
        }}
      >
        <button
          type="button"
          className={styles.closeOverlayBtn}
          onClick={handleCloseMenu}
          aria-label="Close menu"
        >
          ✕
        </button>

        <div className={styles.menuContent}>
          <ul className={styles.menuList}>
            {navItems.map((item, idx) => (
              <li key={idx}>
                <Link
                  href={item.href}
                  onClick={(e) => handleNavClick(e, getPageTab(item.href))}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}
