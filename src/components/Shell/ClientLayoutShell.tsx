'use client'

import React, { useState, useEffect, useCallback, createContext, useContext } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { Header } from '@/components/Header/Header'
import { Footer } from '@/components/Footer/Footer'
import { FloatingQuoteButton } from '@/components/FloatingQuoteButton/FloatingQuoteButton'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Loader } from '@/components/Loader/Loader'

const QuoteDrawer = dynamic(
  () => import('@/components/QuoteDrawer/QuoteDrawer').then((mod) => mod.QuoteDrawer),
  { ssr: false }
)

interface LayoutContextType {
  isQuoteOpen: boolean
  openQuoteDrawer: () => void
  closeQuoteDrawer: () => void
  isLoaded: boolean
  setLoaded: () => void
}

const LayoutContext = createContext<LayoutContextType>({
  isQuoteOpen: false,
  openQuoteDrawer: () => {},
  closeQuoteDrawer: () => {},
  isLoaded: true,
  setLoaded: () => {},
})

export const useLayoutContext = () => useContext(LayoutContext)

interface ClientLayoutShellProps {
  children: React.ReactNode
  headerCmsData?: any
  footerCmsData?: any
  quoteDrawerCmsData?: any
}

export const ClientLayoutShell: React.FC<ClientLayoutShellProps> = ({
  children,
  headerCmsData,
  footerCmsData,
  quoteDrawerCmsData,
}) => {
  const pathname = usePathname()
  const [isQuoteOpen, setIsQuoteOpen] = useState(false)
  const [hasMountedQuote, setHasMountedQuote] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  const openQuoteDrawer = useCallback(() => {
    setHasMountedQuote(true)
    setIsQuoteOpen(true)
  }, [])

  const closeQuoteDrawer = useCallback(() => {
    setIsQuoteOpen(false)
  }, [])

  const handleLoaderComplete = useCallback(() => {
    try {
      sessionStorage.setItem('magicglass_loader_shown', 'true')
    } catch (e) {}
    if (typeof document !== 'undefined') {
      document.documentElement.classList.add('loader-complete')
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.history.scrollRestoration = 'manual'
      try {
        if (sessionStorage.getItem('magicglass_loader_shown') === 'true') {
          setIsLoaded(true)
          document.documentElement.classList.add('loader-complete')
        }
      } catch (e) {}
    }
  }, [])

  useEffect(() => {
    try {
      if (sessionStorage.getItem('magicglass_loader_shown') === 'true') {
        return
      }
    } catch (e) {}

    const lenis = typeof window !== 'undefined' ? (window as any).__lenis : null

    if (!isLoaded) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
      window.scrollTo(0, 0)
      if (lenis) {
        lenis.scrollTo(0, { immediate: true })
        lenis.stop()
      }
    } else {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      if (!window.location.hash) {
        window.scrollTo(0, 0)
      }
      if (lenis) {
        if (!window.location.hash) {
          lenis.scrollTo(0, { immediate: true })
        }
        lenis.start()
      }
    }

    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      if (lenis) {
        lenis.start()
      }
    }
  }, [isLoaded])

  // Preserve custom standalone layout for dashboard, mock-dashboard, color-options, hero demos, staff-login, or admin routes
  const isSpecialRoute =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/mock-dashboard') ||
    pathname?.startsWith('/color-options') ||
    pathname?.startsWith('/demo-hero-options') ||
    pathname?.startsWith('/hero-options') ||
    pathname?.startsWith('/staff-login') ||
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/admin')

  if (isSpecialRoute) {
    return (
      <LayoutContext.Provider
        value={{
          isQuoteOpen,
          openQuoteDrawer,
          closeQuoteDrawer,
          isLoaded: true,
          setLoaded: handleLoaderComplete,
        }}
      >
        {children}
        {hasMountedQuote && (
          <QuoteDrawer isOpen={isQuoteOpen} onClose={closeQuoteDrawer} cmsData={quoteDrawerCmsData} />
        )}
      </LayoutContext.Provider>
    )
  }

  return (
    <LayoutContext.Provider
      value={{
        isQuoteOpen,
        openQuoteDrawer,
        closeQuoteDrawer,
        isLoaded,
        setLoaded: handleLoaderComplete,
      }}
    >
      <LivePreviewListener />
      {!isLoaded && <Loader onComplete={handleLoaderComplete} cmsData={headerCmsData} />}
      <Header onOpenQuoteDrawer={openQuoteDrawer} isLoaded={isLoaded} cmsData={headerCmsData} />
      <main>{children}</main>
      {hasMountedQuote && (
        <QuoteDrawer isOpen={isQuoteOpen} onClose={closeQuoteDrawer} cmsData={quoteDrawerCmsData} />
      )}
      <Footer cmsData={footerCmsData} />
      {!isQuoteOpen && <FloatingQuoteButton onOpenQuoteDrawer={openQuoteDrawer} />}
    </LayoutContext.Provider>
  )
}
