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
  const tooltipRef = useRef<HTMLDivElement>(null)
  const hideTimeoutRef = useRef<number | null>(null)

  const showTooltip = (id: string, text: string, url: string | undefined, rect: DOMRect) => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
      hideTimeoutRef.current = null
    }
    setHoveredRef({ id, text, url, rect })
  }

  const hideTooltip = () => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
    hideTimeoutRef.current = window.setTimeout(() => {
      setHoveredRef(null)
    }, 150)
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

  return (
    <AnimatePresence>
      {hoveredRef && (
        <motion.div
          ref={tooltipRef}
          initial={{ opacity: 0, y: -4, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.95 }}
          transition={{ 
            duration: 0.2, 
            ease: [0.16, 1, 0.3, 1]
          }}
          className="fixed z-[9999] reference-tooltip pointer-events-auto"
          onMouseEnter={cancelHide}
          onMouseLeave={hideTooltip}
          style={{
            left: hoveredRef.rect.left + hoveredRef.rect.width / 2,
            top: hoveredRef.rect.top - 12,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-primary text-primary-foreground px-4 py-3 rounded-xl shadow-2xl max-w-sm backdrop-blur-sm border border-primary/20">
            <div className="text-sm font-medium leading-relaxed">
              {hoveredRef.text}
            </div>
            {hoveredRef.url && (
              <a
                href={hoveredRef.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 mt-2 text-xs opacity-90 hover:opacity-100 transition-opacity group"
                onClick={(e) => e.stopPropagation()}
              >
                <ArrowSquareOut size={14} weight="bold" className="flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                <span className="truncate max-w-[280px] underline underline-offset-2">{hoveredRef.url}</span>
              </a>
            )}
            <div 
              className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-3 h-3 bg-primary rotate-45 border-r border-b border-primary/20"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
