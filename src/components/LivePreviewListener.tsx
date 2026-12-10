'use client'

import { useEffect } from 'react'

export const LivePreviewListener: React.FC = () => {
  useEffect(() => {
    // Only listen for live CMS preview messages when embedded inside the Dashboard iframe
    if (typeof window === 'undefined' || window.self === window.top) {
      return
    }

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'MAGIC_GLASS_CMS_PREVIEW_UPDATE') {
        const { fieldPath, value } = event.data
        if (!fieldPath) return

        // Direct DOM update for live visual feedback in preview mode
        const cleanField = fieldPath.replace(/^hero_/, '')
        const selector = `[data-cms-field="${fieldPath}"], [data-cms-field="hero_${cleanField}"], [data-cms-field="${cleanField}"]`
        const targetElement = document.querySelector(selector)
        if (targetElement) {
          if (targetElement.tagName === 'IMG') {
            const img = targetElement as HTMLImageElement
            img.src = value
            img.srcset = ''
          } else {
            targetElement.textContent = value
          }
          targetElement.classList.add('cms-field-highlight')
          setTimeout(() => {
            targetElement.classList.remove('cms-field-highlight')
          }, 1000)
        }
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  return null
}
