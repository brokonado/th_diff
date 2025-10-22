import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowSquareOut } from '@phosphor-icons/react'

export function ReferenceTooltipProvider() {
  const [hoveredRef, setHoveredRef] = useState<{ 
    id: string
    text: string
    url?: string
    rect: DOMRect 
  } | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState<{ left: number; top: number; placement: 'top' | 'bottom' }>({ 
    left: 0, 
    top: 0, 
    placement: 'top' 
  })
  const tooltipRef = useRef<HTMLDivElement>(null)
  const hideTimeoutRef = useRef<number | null>(null)

  const calculatePosition = (rect: DOMRect, tooltipHeight: number = 120) => {
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const padding = 32
    const tooltipWidth = 400
    
    const rightSpace = viewportWidth - padding
    const left = Math.min(rightSpace - tooltipWidth, viewportWidth - tooltipWidth - padding)
    
    const verticalCenter = rect.top + rect.height / 2
    const top = Math.max(padding, Math.min(verticalCenter, viewportHeight - tooltipHeight - padding))
    
    return { left, top, placement: 'top' as const }
  }

  const showTooltip = (id: string, text: string, url: string | undefined, rect: DOMRect) => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }
    const position = calculatePosition(rect)
    setTooltipPosition(position)
    setHoveredRef({ id, text, url, rect })
  }

  const hideTooltip = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
    hideTimeoutRef.current = window.setTimeout(() => {
      setHoveredRef(null)
    }, 100)
  }

  const cancelHide = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }
  }

  useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('reference-text') || target.classList.contains('reference-marker')) {
        const refId = target.getAttribute('data-ref-id')
        const refNote = target.getAttribute('data-ref-note')
        const refUrl = target.getAttribute('data-ref-url')
        
        if (refId && refNote) {
          const rect = target.getBoundingClientRect()
          showTooltip(refId, refNote, refUrl || undefined, rect)
        }
      }
    }

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const relatedTarget = e.relatedTarget as HTMLElement
      
      if (target.classList.contains('reference-text') || target.classList.contains('reference-marker')) {
        if (!relatedTarget || 
            (!relatedTarget.classList?.contains('reference-text') && 
             !relatedTarget.classList?.contains('reference-marker') &&
             !relatedTarget.closest('.reference-tooltip'))) {
          hideTooltip()
        }
      }
    }

    document.addEventListener('mouseover', handleMouseOver, { passive: true })
    document.addEventListener('mouseout', handleMouseOut, { passive: true })

    return () => {
      document.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('mouseout', handleMouseOut)
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (hoveredRef && tooltipRef.current) {
      const tooltipHeight = tooltipRef.current.offsetHeight
      const position = calculatePosition(hoveredRef.rect, tooltipHeight)
      if (position.top !== tooltipPosition.top || position.left !== tooltipPosition.left) {
        setTooltipPosition(position)
      }
    }
  }, [hoveredRef?.id])

  return (
    <AnimatePresence>
      {hoveredRef && (
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, x: -16, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -16, scale: 0.96 }}
          transition={{ 
            duration: 0.3, 
            ease: [0.16, 1, 0.3, 1]
          }}
          className="fixed z-[9999] reference-tooltip pointer-events-auto"
          onMouseEnter={cancelHide}
          onMouseLeave={hideTooltip}
          style={{
            right: '32px',
            top: tooltipPosition.top,
            transform: 'translateY(-50%)',
            maxWidth: '400px',
            width: '400px',
          }}
        >
          <div className="bg-gradient-to-br from-white to-white/95 border border-border/80 shadow-[0_12px_48px_rgba(0,0,0,0.15),0_4px_12px_rgba(0,0,0,0.08)] rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
            <div className="relative">
              <div className="text-[15px] leading-[1.65] text-foreground/90 font-sans">
                {hoveredRef.text}
              </div>
              {hoveredRef.url && (
                <a
                  href={hoveredRef.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 mt-4 pt-4 border-t border-border/60 text-[13px] text-accent hover:text-accent/70 transition-all group font-medium"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ArrowSquareOut size={18} weight="bold" className="flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                  <span className="truncate">{hoveredRef.url}</span>
                </a>
              )}
            </div>
            <div 
              className="absolute top-1/2 -translate-y-1/2 -right-2 w-4 h-4 bg-gradient-to-br from-white to-white/95 border-border/80 rotate-45"
              style={{
                borderWidth: '1px 1px 0 0',
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
