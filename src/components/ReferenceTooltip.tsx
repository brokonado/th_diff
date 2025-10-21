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
    const left = rect.left + rect.width / 2
    const spaceAbove = rect.top
    const spaceBelow = window.innerHeight - rect.bottom
    const padding = 16
    
    if (spaceAbove >= tooltipHeight + padding) {
      return { left, top: rect.top - padding, placement: 'top' as const }
    } else {
      return { left, top: rect.bottom + padding, placement: 'bottom' as const }
    }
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

    document.addEventListener('mouseover', handleMouseOver)
    document.addEventListener('mouseout', handleMouseOut)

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
      setTooltipPosition(position)
    }
  }, [hoveredRef])

  return (
    <AnimatePresence>
      {hoveredRef && (
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, y: tooltipPosition.placement === 'top' ? 8 : -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: tooltipPosition.placement === 'top' ? 8 : -8, scale: 0.96 }}
          transition={{ 
            duration: 0.25, 
            ease: [0.16, 1, 0.3, 1]
          }}
          className="fixed z-[9999] reference-tooltip pointer-events-auto"
          onMouseEnter={cancelHide}
          onMouseLeave={hideTooltip}
          style={{
            left: tooltipPosition.left,
            top: tooltipPosition.top,
            transform: tooltipPosition.placement === 'top' 
              ? 'translate(-50%, -100%)' 
              : 'translate(-50%, 0%)',
          }}
        >
          <div className="bg-white border border-border shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-2xl px-5 py-4 max-w-sm backdrop-blur-sm relative">
            <div className="text-sm leading-relaxed text-foreground/95 font-sans">
              {hoveredRef.text}
            </div>
            {hoveredRef.url && (
              <a
                href={hoveredRef.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 mt-3 pt-3 border-t border-border text-xs text-accent hover:text-accent/80 transition-all group"
                onClick={(e) => e.stopPropagation()}
              >
                <ArrowSquareOut size={16} weight="bold" className="flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                <span className="truncate max-w-[280px] font-medium">{hoveredRef.url}</span>
              </a>
            )}
            <div 
              className="absolute left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-border rotate-45"
              style={{
                [tooltipPosition.placement === 'top' ? 'bottom' : 'top']: '-6px',
                borderWidth: tooltipPosition.placement === 'top' 
                  ? '0 1px 1px 0' 
                  : '1px 0 0 1px',
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
