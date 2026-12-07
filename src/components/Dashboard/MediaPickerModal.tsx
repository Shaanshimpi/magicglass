'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { FiX, FiSearch, FiCheck, FiImage, FiUploadCloud, FiLoader } from 'react-icons/fi'

interface MediaItem {
  name: string
  url: string
  category: string
  createdAt?: string
}

const PRESET_MEDIA_LIBRARY: MediaItem[] = [
  // High-Resolution PDP Hero Banners (2732x1280 & 1920x890)
  { name: 'Toughened Glass PDP Banner (HD)', url: '/images/products/heroes/toughened-glass.png', category: 'Heroes' },
  { name: 'Clear Glass PDP Banner (HD)', url: '/images/products/heroes/clear-glass.jpg', category: 'Heroes' },
  { name: 'Extra Clear Glass PDP Banner (HD)', url: '/images/products/heroes/extra-clear-glass.jpg', category: 'Heroes' },
  { name: 'HS Glass PDP Banner (HD)', url: '/images/products/heroes/hs-glass.jpg', category: 'Heroes' },
  { name: 'Heat Soaked Glass PDP Banner (HD)', url: '/images/products/heroes/heat-soaked-glass.jpg', category: 'Heroes' },
  { name: 'Sentry Laminated PDP Banner (HD)', url: '/images/products/heroes/sentry-laminated-glass.jpg', category: 'Heroes' },
  { name: 'Acoustic Lami PDP Banner (HD)', url: '/images/products/heroes/acoustic-lami-glass.jpg', category: 'Heroes' },
  { name: 'PVB Laminated PDP Banner (HD)', url: '/images/products/heroes/pvb-laminated-glass.jpg', category: 'Heroes' },
  { name: 'DGU Insulated PDP Banner (HD)', url: '/images/products/heroes/insulated-glass-dgu.jpg', category: 'Heroes' },
  { name: 'DGU Laminated PDP Banner (HD)', url: '/images/products/heroes/dgu-laminated-glass.png', category: 'Heroes' },
  { name: 'Low-E Glass PDP Banner (HD)', url: '/images/products/heroes/high-performance-low-e-glass.jpg', category: 'Heroes' },
  { name: 'SKN Ultra PDP Banner (HD)', url: '/images/products/heroes/skn-ultra-high-performance-glass.jpg', category: 'Heroes' },
  { name: 'Fire Safety PDP Banner (HD)', url: '/images/products/heroes/fire-safety-glass.jpg', category: 'Heroes' },
  { name: 'Ceramic Glass PDP Banner (HD)', url: '/images/products/heroes/ceramic-glass.jpg', category: 'Heroes' },
  { name: 'Frosted Glass PDP Banner (HD)', url: '/images/products/heroes/frosted-glass.jpg', category: 'Heroes' },
  { name: 'Mirror Glass PDP Banner (HD)', url: '/images/products/heroes/mirror-glass.jpg', category: 'Heroes' },

  // Authentic Products (All 16)
  { name: 'Toughened Glass (Hero)', url: '/images/products/toughened-glass.png', category: 'Products' },
  { name: 'Clear Glass (Hero)', url: '/images/products/clear-glass.png', category: 'Products' },
  { name: 'Extra Clear Glass (Hero)', url: '/images/products/extra-clear-glass.png', category: 'Products' },
  { name: 'HS Glass (Hero)', url: '/images/products/hs-glass.png', category: 'Products' },
  { name: 'Heat Soaked Glass (Hero)', url: '/images/products/heat-soaked-glass.jpg', category: 'Products' },
  { name: 'Sentry Laminated Glass (Hero)', url: '/images/products/sentry-laminated-glass.png', category: 'Products' },
  { name: 'Acoustic Lami Glass (Hero)', url: '/images/products/acoustic-lami-glass.png', category: 'Products' },
  { name: 'PVB Laminated Glass (Hero)', url: '/images/products/pvb-laminated-glass.png', category: 'Products' },
  { name: 'DGU Insulated Glass (Hero)', url: '/images/products/insulated-glass-dgu.png', category: 'Products' },
  { name: 'DGU Laminated Glass (Hero)', url: '/images/products/dgu-laminated-glass.png', category: 'Products' },
  { name: 'High Performance Low-E Glass (Hero)', url: '/images/products/high-performance-low-e-glass.png', category: 'Products' },
  { name: 'SKN Ultra High-Performance Glass (Hero)', url: '/images/products/skn-ultra-high-performance-glass.jpg', category: 'Products' },
  { name: 'Fire Safety Glass (Hero)', url: '/images/products/fire-safety-glass.png', category: 'Products' },
  { name: 'Ceramic Glass (Hero)', url: '/images/products/ceramic-glass.png', category: 'Products' },
  { name: 'Frosted Glass (Hero)', url: '/images/products/frosted-glass.png', category: 'Products' },
  { name: 'Mirror Glass (Hero)', url: '/images/products/mirror-glass.png', category: 'Products' },

  // Industries & Sectors
  { name: 'Industry Solution Hero Banner', url: '/images/industry/Industry-Solution3-scaled.jpg', category: 'Industries' },
  { name: 'Airport Industry', url: '/images/industry/industry-banner-1.jpg', category: 'Industries' },
  { name: 'Architecture Industry', url: '/images/industry/Architecture.jpg', category: 'Industries' },
  { name: 'Automobile Industry', url: '/images/industry/Automobile-industry.jpg', category: 'Industries' },
  { name: 'Hospitality Industry', url: '/images/industry/Hospitality.jpg', category: 'Industries' },
  { name: 'Transport Sector', url: '/images/industry/Automobile.jpg', category: 'Industries' },
  { name: 'Automotive Windows Sector', url: '/images/products/details/windows.png', category: 'Industries' },
  { name: 'Furniture & Decor Sector', url: '/images/products/details/FURNITURE.png', category: 'Industries' },
  { name: 'High-Rise Solar Energy Sector', url: '/images/products/details/HIGH-RISE-BUILDINGS.png', category: 'Industries' },
  { name: 'Structural Architecture Sector', url: '/images/products/details/architecture.png', category: 'Industries' },

  // General & Hero
  { name: 'Hero Background Facade', url: '/images/hero-bg.jpg', category: 'General' },
  { name: 'Magic Glass Official Logo', url: '/images/logo.png', category: 'General' },
  { name: 'Factory CNC Processing Plant', url: '/images/factory-cnc.jpg', category: 'General' },
  { name: 'Structural Glazing System', url: '/images/prod-structural.jpg', category: 'General' },
  { name: 'Interior Glass Partitions', url: '/images/prod-partitions.jpg', category: 'General' },
  { name: 'Windows & Facades Glazing', url: '/images/prod-windows.jpg', category: 'General' },
  { name: 'Safety & Processing Glass', url: '/images/prod-additional.jpg', category: 'General' },

  // Applications
  { name: 'Railings & Frameless Doors', url: '/images/apps/railings.png', category: 'Applications' },
  { name: 'Windows & DGU Glazing', url: '/images/apps/windows.png', category: 'Applications' },
  { name: 'Overhead Roof Skylights', url: '/images/apps/roof.png', category: 'Applications' },
  { name: 'Overhead Spider Spaces', url: '/images/apps/overhead-spaces.png', category: 'Applications' },
  { name: 'Panoramic Glass Lifts', url: '/images/apps/glass-lifts.png', category: 'Applications' },
  { name: 'Acoustic Soundproof Partitions', url: '/images/apps/partition.png', category: 'Applications' },

  // Craftsmanship
  { name: 'Cleanroom Lamination & Autoclave', url: '/images/craft-laminated.jpg', category: 'Craftsmanship' },
  { name: 'Robotic DGU Spacer Assembly', url: '/images/craft-dgu.jpg', category: 'Craftsmanship' },
  { name: 'Ceramic Screen-Printed Frit', url: '/images/craft-ceramic.jpg', category: 'Craftsmanship' },

  // Leadership
  { name: 'Manik Kodre (Managing Director)', url: '/images/about/manik-kodre.png', category: 'Leadership' },
  { name: 'Anup Kodre (Marketing & Finance)', url: '/images/about/anup-kodre.png', category: 'Leadership' },
  { name: 'Nitish Kodre (Operations & R&D)', url: '/images/about/nitish-kodre.png', category: 'Leadership' },

  // Projects
  { name: 'Balmoral by Riverside', url: '/images/projects/balmoral-by-riverside.jpg', category: 'Projects' },
  { name: 'The Ark', url: '/images/projects/the-ark.jpg', category: 'Projects' },
  { name: 'Verde Luxury Residence', url: '/images/projects/verde.jpg', category: 'Projects' },
  { name: 'Goa International Airport', url: '/images/projects/goa-airport.jpg', category: 'Projects' },
  { name: 'Pune Airport New Terminal', url: '/images/projects/pune-airport.jpg', category: 'Projects' },
  { name: 'Solitaire Business Hub', url: '/images/projects/solitaire-business-hub.jpg', category: 'Projects' },
  { name: 'Nyati Empress', url: '/images/projects/nyati-empress.jpg', category: 'Projects' },
  { name: 'Ganga Platino', url: '/images/projects/ganga-platino.jpg', category: 'Projects' },
  { name: 'Atrium Mall Commercial', url: '/images/projects/atrium-mall.jpg', category: 'Projects' },
  { name: 'Eon Homes', url: '/images/projects/eon-homes.jpg', category: 'Projects' },
  { name: 'Apostrophe', url: '/images/projects/apostrophe.jpg', category: 'Projects' },
]

interface MediaPickerModalProps {
  isOpen: boolean
  currentValue?: string
  currentValues?: string[]
  multiple?: boolean
  onSelect: (url: string) => void
  onSelectMultiple?: (urls: string[]) => void
  onClose: () => void
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  currentValue,
  currentValues,
  multiple = false,
  onSelect,
  onSelectMultiple,
  onClose,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [customUrlInput, setCustomUrlInput] = useState<string>(currentValue || '')
  const [hoveredUrl, setHoveredUrl] = useState<string | null>(null)
  const [dynamicMedia, setDynamicMedia] = useState<MediaItem[]>([])
  const [isUploading, setIsUploading] = useState<boolean>(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([])
  const [selectedUrls, setSelectedUrls] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setUploadError(null)
    setNewlyUploadedUrls([])
    setCustomUrlInput(currentValue || '')
    if (multiple) {
      const initial = currentValues && currentValues.length > 0
        ? currentValues
        : (currentValue ? [currentValue] : [])
      setSelectedUrls(initial)
    } else {
      setSelectedUrls(currentValue ? [currentValue] : [])
    }
    fetch('/api/media', { cache: 'no-store' })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || ''
        if (!contentType.includes('application/json')) {
          const text = await res.text()
          throw new Error(`Failed to load media (HTTP ${res.status}): ${text.slice(0, 140) || res.statusText}`)
        }
        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.error || `Failed to load media (HTTP ${res.status})`)
        }
        if (Array.isArray(data.items)) {
          const mapped: MediaItem[] = data.items.map((it: any) => ({
            name: it.name || it.filename,
            url: it.url,
            category: it.category || 'General',
            createdAt: it.createdAt,
          }))
          setDynamicMedia(mapped)
        }
      })
      .catch((err: any) => {
        console.warn('Could not load dynamic media in picker:', err)
        setUploadError(err?.message || 'Could not load uploaded media from server.')
      })
  }, [isOpen, multiple, currentValue, currentValues])

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setIsUploading(true)
    setUploadError(null)
    try {
      const formData = new FormData()
      for (const file of files) {
        formData.append('files', file)
      }
      formData.append('category', activeCategory === 'All' ? 'General' : activeCategory)
      const res = await fetch('/api/media', {
        method: 'POST',
        body: formData,
      })

      const contentType = res.headers.get('content-type') || ''
      let data: any = null
      if (contentType.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        throw new Error(
          res.status === 413
            ? 'Upload failed (413): Image file is too large for the server limit.'
            : `Upload failed (HTTP ${res.status}): ${text.slice(0, 180) || res.statusText}`
        )
      }

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || `Upload failed (HTTP ${res.status} ${res.statusText})`)
      }

      const rawUploaded = Array.isArray(data.uploaded) && data.uploaded.length > 0
        ? data.uploaded
        : (data.item ? [data.item] : [])

      if (rawUploaded.length > 0) {
        const newItems: MediaItem[] = rawUploaded.map((it: any) => ({
          name: it.name || it.filename || 'Uploaded Image',
          url: it.url,
          category: it.category || 'User Uploads',
          createdAt: it.createdAt || new Date().toISOString(),
        }))
        const newUrls = newItems.map((it) => it.url)

        setDynamicMedia((prev) => [
          ...newItems,
          ...prev.filter((p) => !newUrls.includes(p.url)),
        ])
        setNewlyUploadedUrls((prev) => [...newUrls, ...prev.filter((u) => !newUrls.includes(u))])

        // Ensure newly uploaded image is immediately visible in the gallery
        if (activeCategory !== 'All' && activeCategory !== 'Uploads') {
          setActiveCategory('All')
        }
        setSearchQuery('')
        gridRef.current?.scrollTo({ top: 0, behavior: 'smooth' })

        if (multiple) {
          setSelectedUrls((prev) => {
            const next = [...prev]
            for (const u of newUrls) {
              if (!next.includes(u)) next.push(u)
            }
            return next
          })
        } else {
          setSelectedUrls([newUrls[0]])
        }
      } else {
        setUploadError(data.error || 'Upload succeeded but server returned no media item.')
      }
    } catch (err: any) {
      console.error('Failed to quick upload:', err)
      setUploadError(err?.message || 'Upload failed. Please try again.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  if (!isOpen) return null

  const categories = [
    'All',
    'Heroes',
    'Products',
    'Industries',
    'General',
    'Applications',
    'Craftsmanship',
    'Leadership',
    'Projects',
    'Uploads',
  ]

  const uploadedDynamicMedia = dynamicMedia
    .filter((d) => !PRESET_MEDIA_LIBRARY.some((p) => p.url === d.url))
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return bTime - aTime
    })

  const allMedia = [
    ...uploadedDynamicMedia,
    ...PRESET_MEDIA_LIBRARY,
  ]

  const filteredMedia = allMedia.filter((item) => {
    const itemCat = (item.category || '').toLowerCase()
    const activeCat = activeCategory.toLowerCase()
    const matchesCategory =
      activeCategory === 'All' ||
      itemCat === activeCat ||
      (activeCategory === 'Heroes' && itemCat.includes('hero')) ||
      (activeCategory === 'Uploads' && itemCat.includes('upload')) ||
      (activeCategory === 'Industries' && (itemCat.includes('industr') || itemCat.includes('infrastruct')))
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.url.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleTileClick = (url: string) => {
    if (multiple) {
      setSelectedUrls((prev) => {
        if (prev.includes(url)) {
          return prev.filter((u) => u !== url)
        } else {
          return [...prev, url]
        }
      })
    } else {
      onSelect(url)
      onClose()
    }
  }

  const handleApplyMultiple = () => {
    if (onSelectMultiple) {
      onSelectMultiple(selectedUrls)
    } else if (onSelect && selectedUrls.length > 0) {
      onSelect(selectedUrls[0])
    }
    onClose()
  }

  const handleAddCustomUrl = () => {
    const trimmed = customUrlInput.trim()
    if (!trimmed) return
    if (multiple) {
      if (!selectedUrls.includes(trimmed)) {
        setSelectedUrls((prev) => [...prev, trimmed])
      }
      setCustomUrlInput('')
    } else {
      onSelect(trimmed)
      onClose()
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          height: '85vh',
          maxHeight: '780px',
          backgroundColor: '#0a0e12',
          border: '1px solid rgba(197, 168, 128, 0.3)',
          borderRadius: '14px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.02)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: 'rgba(197, 168, 128, 0.15)',
                color: '#c5a880',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FiImage size={18} />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#f8fafc', letterSpacing: '-0.01em' }}>
                {multiple ? 'Multi-Image Media Selection' : 'Media Library & Visual Assets'}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                {multiple
                  ? `Click items to toggle selection (${selectedUrls.length} selected). Then click Apply Selection.`
                  : 'Select an image from the library or specify a custom path'}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {multiple ? (
              <button
                type="button"
                onClick={handleApplyMultiple}
                style={{
                  padding: '7px 18px',
                  borderRadius: '6px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #c5a880, #9f825b)',
                  color: '#000',
                  fontWeight: 600,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 2px 8px rgba(197, 168, 128, 0.35)',
                }}
              >
                <FiCheck strokeWidth={3} /> Apply Selection ({selectedUrls.length})
              </button>
            ) : newlyUploadedUrls.length > 0 && selectedUrls[0] ? (
              <button
                type="button"
                onClick={() => {
                  onSelect(selectedUrls[0])
                  onClose()
                }}
                style={{
                  padding: '7px 18px',
                  borderRadius: '6px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #c5a880, #9f825b)',
                  color: '#000',
                  fontWeight: 600,
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 2px 8px rgba(197, 168, 128, 0.35)',
                }}
              >
                <FiCheck strokeWidth={3} /> Use Uploaded Image
              </button>
            ) : null}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '18px',
                width: 32,
                height: 32,
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <FiX />
            </button>
          </div>
        </div>

        {/* Search & Category Filter Pills */}
        <div
          style={{
            padding: '14px 22px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            background: '#0d1117',
            flexShrink: 0,
          }}
        >
          {/* Search bar & Upload Action */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                flex: 1,
              }}
            >
              <FiSearch
                style={{
                  position: 'absolute',
                  left: 14,
                  color: '#64748b',
                  fontSize: 14,
                }}
              />
              <input
                type="text"
                placeholder="Search images by name or file path..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 14px 9px 38px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>

            <input
              type="file"
              ref={fileInputRef}
              multiple={multiple}
              style={{ display: 'none' }}
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
              onChange={handleQuickUpload}
            />

            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                background: '#c5a880',
                color: '#000',
                border: 'none',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: isUploading ? 'not-allowed' : 'pointer',
                opacity: isUploading ? 0.7 : 1,
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease',
              }}
            >
              {isUploading ? <FiLoader /> : <FiUploadCloud />}
              <span>{isUploading ? 'Uploading...' : multiple ? 'Upload Images' : 'Upload Image'}</span>
            </button>
          </div>

          {uploadError && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#fca5a5',
                fontSize: '12px',
              }}
            >
              {uploadError}
            </div>
          )}

          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '5px 14px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  border: activeCategory === cat ? '1px solid #c5a880' : '1px solid rgba(255, 255, 255, 0.08)',
                  background: activeCategory === cat ? 'rgba(197, 168, 128, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                  color: activeCategory === cat ? '#f8fafc' : '#94a3b8',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s ease',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Non-overlapping Square Media Tiles Grid */}
        <div
          ref={gridRef}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            padding: '20px 22px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '16px',
            background: '#070a0d',
            alignContent: 'start',
          }}
        >
          {filteredMedia.map((item) => {
            const isSelected = multiple
              ? selectedUrls.includes(item.url)
              : selectedUrls.includes(item.url) || currentValue === item.url
            const isNewUpload = newlyUploadedUrls.includes(item.url)
            const selectedOrder = multiple && isSelected
              ? selectedUrls.indexOf(item.url) + 1
              : null
            const isHovered = hoveredUrl === item.url

            return (
              <div
                key={item.url}
                onClick={() => handleTileClick(item.url)}
                onMouseEnter={() => setHoveredUrl(item.url)}
                onMouseLeave={() => setHoveredUrl(null)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  cursor: 'pointer',
                }}
              >
                {/* 1:1 Square Image Container with real calculated height */}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: '10px',
                    border: isSelected
                      ? '2px solid #c5a880'
                      : isHovered
                        ? '1px solid rgba(197, 168, 128, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                    overflow: 'hidden',
                    backgroundColor: '#111827',
                    boxShadow: isSelected
                      ? '0 0 16px rgba(197, 168, 128, 0.45)'
                      : isHovered
                        ? '0 6px 16px rgba(0, 0, 0, 0.6)'
                        : '0 2px 6px rgba(0, 0, 0, 0.3)',
                    transition: 'all 0.2s ease',
                    transform: isHovered ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <Image
                    src={item.url}
                    alt={item.name}
                    fill
                    sizes="160px"
                    style={{
                      objectFit: 'cover',
                      objectPosition: item.category === 'Leadership' ? 'top center' : 'center',
                      transition: 'transform 0.3s ease',
                      transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    }}
                    unoptimized={true}
                  />

                  {/* New Upload Badge */}
                  {isNewUpload && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 6,
                        left: 6,
                        background: 'rgba(16, 185, 129, 0.92)',
                        color: '#fff',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '9px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        zIndex: 3,
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      NEW
                    </div>
                  )}

                  {/* Selected Checkmark / Order Badge */}
                  {isSelected && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        background: '#c5a880',
                        color: '#000',
                        padding: multiple ? '2px 7px' : '0',
                        width: multiple ? 'auto' : 22,
                        height: 22,
                        borderRadius: multiple ? '11px' : '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 3,
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.6)',
                        zIndex: 3,
                        fontSize: '11px',
                        fontWeight: 700,
                      }}
                    >
                      <FiCheck size={12} strokeWidth={3} />
                      {multiple && <span>#{selectedOrder}</span>}
                    </div>
                  )}
                </div>

                {/* Clear text label beneath the square */}
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 500,
                    color: isSelected ? '#c5a880' : isHovered ? '#f8fafc' : '#94a3b8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    lineHeight: 1.3,
                    padding: '0 2px',
                    transition: 'color 0.2s ease',
                  }}
                  title={item.name}
                >
                  {item.name}
                </div>
              </div>
            )
          })}
        </div>

        {/* Custom URL & Direct Path Footer */}
        <div
          style={{
            padding: '14px 22px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            background: '#0d1117',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
              Custom URL / Path:
            </span>
            <input
              type="text"
              placeholder="/images/example.jpg or https://..."
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCustomUrl()
                }
              }}
              style={{
                flex: 1,
                padding: '8px 12px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={handleAddCustomUrl}
              disabled={!customUrlInput.trim()}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                background: 'rgba(255, 255, 255, 0.06)',
                color: '#f8fafc',
                fontWeight: 500,
                fontSize: '12px',
                cursor: customUrlInput.trim() ? 'pointer' : 'not-allowed',
                opacity: customUrlInput.trim() ? 1 : 0.5,
                whiteSpace: 'nowrap',
              }}
            >
              {multiple ? '+ Add to Selection' : 'Apply URL'}
            </button>
          </div>

          {multiple && (
            <button
              type="button"
              onClick={handleApplyMultiple}
              style={{
                padding: '8px 20px',
                borderRadius: '6px',
                border: 'none',
                background: 'linear-gradient(135deg, #c5a880, #9f825b)',
                color: '#000',
                fontWeight: 600,
                fontSize: '12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 2px 8px rgba(197, 168, 128, 0.4)',
              }}
            >
              <FiCheck strokeWidth={3} /> Apply Selection ({selectedUrls.length} Photos)
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
