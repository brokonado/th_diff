import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { TextB, TextItalic, Asterisk, ArrowSquareOut } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface Reference {
  id: string
  number: number
  text: string
  url?: string
  position: number
}

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  references: Reference[]
  onReferencesChange: (references: Reference[]) => void
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  className,
  references,
  onReferencesChange,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const [referenceText, setReferenceText] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [showReferencePopover, setShowReferencePopover] = useState(false)
  const [selectionRange, setSelectionRange] = useState<Range | null>(null)
  const [selectedText, setSelectedText] = useState('')

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      const selection = window.getSelection()
      const currentPosition = selection?.anchorOffset || 0
      
      editorRef.current.innerHTML = value || ''
      
      if (selection && editorRef.current.firstChild) {
        try {
          const range = document.createRange()
          const textNode = editorRef.current.firstChild
          const safePosition = Math.min(currentPosition, textNode.textContent?.length || 0)
          range.setStart(textNode, safePosition)
          range.collapse(true)
          selection.removeAllRanges()
          selection.addRange(range)
        } catch (e) {
          console.error('Error restoring cursor position:', e)
        }
      }
    }
  }, [value])

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const applyFormat = (command: string) => {
    document.execCommand(command, false, undefined)
    editorRef.current?.focus()
  }

  const insertReference = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    const text = range.toString().trim()
    
    if (!text) {
      return
    }

    setSelectedText(text)
    setSelectionRange(range.cloneRange())
    setShowReferencePopover(true)
  }

  const addReference = () => {
    if (!referenceText.trim() || !selectionRange || !selectedText) return

    const refId = `ref-${Date.now()}`
    
    const span = document.createElement('span')
    span.className = 'reference-text'
    span.setAttribute('data-ref-id', refId)
    span.setAttribute('data-ref-note', referenceText)
    if (referenceUrl.trim()) {
      span.setAttribute('data-ref-url', referenceUrl)
      span.style.cursor = 'pointer'
    }
    span.textContent = selectedText

    try {
      selectionRange.deleteContents()
      selectionRange.insertNode(span)
      selectionRange.collapse(false)
      
      const newRef: Reference = {
        id: refId,
        number: references.length + 1,
        text: referenceText,
        url: referenceUrl.trim() || undefined,
        position: 0,
      }
      
      onReferencesChange([...references, newRef])
      
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML)
      }

      setReferenceText('')
      setReferenceUrl('')
      setSelectedText('')
      setShowReferencePopover(false)
      setSelectionRange(null)
      
      editorRef.current?.focus()
    } catch (e) {
      console.error('Error inserting reference:', e)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'b' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyFormat('bold')
    } else if (e.key === 'i' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyFormat('italic')
    }
  }

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('reference-text')) {
        const url = target.getAttribute('data-ref-url')
        if (url) {
          e.preventDefault()
          e.stopPropagation()
          window.open(url, '_blank', 'noopener,noreferrer')
        }
      }
    }

    const editor = editorRef.current
    if (editor) {
      editor.addEventListener('click', handleClick)
      return () => editor.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <div className="relative">
      <div className="sticky top-14 z-40 bg-background/95 backdrop-blur-sm border-b border-border py-2 mb-6">
        <div className="flex items-center gap-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => applyFormat('bold')}
                >
                  <TextB size={18} weight="bold" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Bold (⌘B)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => applyFormat('italic')}
                >
                  <TextItalic size={18} weight="bold" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Italic (⌘I)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="w-px h-6 bg-border mx-1" />

          <Popover open={showReferencePopover} onOpenChange={setShowReferencePopover}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 gap-2"
                      onClick={insertReference}
                    >
                      <Asterisk size={18} weight="bold" />
                      <span className="text-xs font-medium">Add Reference</span>
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add reference or nota bene</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <PopoverContent className="w-80" align="start">
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm mb-1">Add Reference</h4>
                  <p className="text-xs text-muted-foreground">
                    Selected text: <span className="font-medium text-foreground">"{selectedText}"</span>
                  </p>
                </div>
                <div className="space-y-2">
                  <div>
                    <Label htmlFor="ref-note" className="text-xs">Note</Label>
                    <Input
                      id="ref-note"
                      placeholder="Enter note or description..."
                      value={referenceText}
                      onChange={(e) => setReferenceText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          addReference()
                        }
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ref-url" className="text-xs">URL (optional)</Label>
                    <Input
                      id="ref-url"
                      placeholder="https://example.com"
                      value={referenceUrl}
                      onChange={(e) => setReferenceUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addReference()
                        }
                      }}
                      className="text-sm mt-1"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowReferencePopover(false)
                      setReferenceText('')
                      setReferenceUrl('')
                      setSelectedText('')
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addReference}
                    disabled={!referenceText.trim()}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                  >
                    Add
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        className={cn(
          'min-h-[400px] text-[21px] leading-[1.58] outline-none font-serif',
          'prose prose-lg max-w-none',
          '[&>b]:font-semibold [&>strong]:font-semibold',
          '[&>i]:italic [&>em]:italic',
          className
        )}
        data-placeholder={placeholder}
        style={{
          whiteSpace: 'pre-wrap',
        }}
        suppressContentEditableWarning
      />

      <style>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: oklch(0.521 0.006 286.07 / 0.4);
          pointer-events: none;
        }
        
        [contenteditable] b,
        [contenteditable] strong {
          font-weight: 600;
        }
        
        [contenteditable] i,
        [contenteditable] em {
          font-style: italic;
        }
        
        [contenteditable] .reference-text {
          position: relative;
          color: oklch(0.391 0.098 142.5);
          text-decoration: underline;
          text-decoration-style: dotted;
          text-underline-offset: 4px;
          text-decoration-thickness: 1.5px;
          text-decoration-color: oklch(0.391 0.098 142.5 / 0.4);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background: linear-gradient(to bottom, transparent 0%, transparent 88%, oklch(0.391 0.098 142.5 / 0.08) 88%, oklch(0.391 0.098 142.5 / 0.08) 100%);
          padding: 2px 1px;
          border-radius: 2px;
          cursor: help;
          box-shadow: 0 0 0 0 oklch(0.391 0.098 142.5 / 0);
        }
        
        [contenteditable] .reference-text:hover {
          color: oklch(0.3 0.13 142.5);
          text-decoration-color: oklch(0.3 0.13 142.5 / 0.9);
          text-decoration-style: solid;
          text-decoration-thickness: 2px;
          background: linear-gradient(to bottom, transparent 0%, transparent 86%, oklch(0.391 0.098 142.5 / 0.2) 86%, oklch(0.391 0.098 142.5 / 0.2) 100%);
          box-shadow: 0 0 0 4px oklch(0.391 0.098 142.5 / 0.08), 0 2px 8px oklch(0.391 0.098 142.5 / 0.15);
          transform: translateY(-1px);
        }
        
        [contenteditable] .reference-text[data-ref-url] {
          cursor: pointer;
        }
        
        [contenteditable] .reference-text[data-ref-url]:hover {
          color: oklch(0.28 0.14 142.5);
          box-shadow: 0 0 0 6px oklch(0.391 0.098 142.5 / 0.12), 0 3px 12px oklch(0.391 0.098 142.5 / 0.2);
          background: linear-gradient(to bottom, transparent 0%, transparent 86%, oklch(0.391 0.098 142.5 / 0.28) 86%, oklch(0.391 0.098 142.5 / 0.28) 100%);
        }
      `}</style>

      <ReferenceTooltips references={references} />
    </div>
  )
}

function ReferenceTooltips({ references }: { references: Reference[] }) {
  const [hoveredRef, setHoveredRef] = useState<{ id: string; text: string; url?: string; rect: DOMRect } | null>(null)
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
      if (target.classList.contains('reference-text')) {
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
      
      if (target.classList.contains('reference-text')) {
        if (!relatedTarget || (!relatedTarget.classList?.contains('reference-text') && !relatedTarget.closest('.reference-tooltip'))) {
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
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="fixed z-[9999] reference-tooltip"
          onMouseEnter={cancelHide}
          onMouseLeave={hideTooltip}
          style={{
            left: hoveredRef.rect.left + hoveredRef.rect.width / 2,
            top: hoveredRef.rect.top - 8,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-foreground text-background px-3 py-2 rounded-lg shadow-lg max-w-xs">
            <div className="text-sm font-medium leading-snug">
              {hoveredRef.text}
            </div>
            {hoveredRef.url && (
              <div className="flex items-center gap-1 mt-1.5 text-xs opacity-80">
                <ArrowSquareOut size={12} weight="bold" />
                <span className="truncate max-w-[240px]">{hoveredRef.url}</span>
              </div>
            )}
            <div 
              className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-foreground rotate-45"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
