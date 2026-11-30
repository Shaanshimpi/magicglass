'use client'

import React from 'react'
import { useLayoutContext } from '@/components/Shell/ClientLayoutShell'

interface ProjectInquireButtonProps {
  className?: string
}

export const ProjectInquireButton: React.FC<ProjectInquireButtonProps> = ({ className }) => {
  const { openQuoteDrawer } = useLayoutContext()

  return (
    <button type="button" className={className} onClick={openQuoteDrawer}>
      Inquire About This Specification
    </button>
  )
}
