import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { TextB, TextItalic, Asterisk, X, Trash } from '@phosphor-icons/react'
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
  const [showReferenceSidebar, setShowReferenceSidebar] = useState(false)
  const [selectionRange, setSelectionRange] = useState<Range | null>(null)
  const [selectedText, setSelectedText] = useState('')
  const savedSelectionRef = useRef<{ range: Range; text: string } | null>(null)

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

  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) return
      
      const range = selection.getRangeAt(0)
      const text = range.toString().trim()
      
      if (text && editorRef.current?.contains(range.commonAncestorContainer)) {
        const clonedRange = range.cloneRange()
        savedSelectionRef.current = { range: clonedRange, text }
        setSelectedText(text)
        setSelectionRange(clonedRange)
        setShowReferenceSidebar(true)
      }
    }

    document.addEventListener('selectionchange', handleSelectionChange)
    return () => document.removeEventListener('selectionchange', handleSelectionChange)
  }, [])

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  const applyFormat = (command: string) => {
    document.execCommand(command, false, undefined)
    editorRef.current?.focus()
  }

  const addReference = () => {
    if (!referenceText.trim()) return

    const rangeToUse = savedSelectionRef.current?.range || selectionRange
    const textToUse = savedSelectionRef.current?.text || selectedText
    
    if (!rangeToUse || !textToUse) return

    const refId = `ref-${Date.now()}`
    
    const span = document.createElement('span')
    span.className = 'reference-text'
    span.setAttribute('data-ref-id', refId)
    span.setAttribute('data-ref-note', referenceText)
    if (referenceUrl.trim()) {
      span.setAttribute('data-ref-url', referenceUrl)
      span.style.cursor = 'pointer'
    }
    span.textContent = textToUse

    try {
      const clonedRange = rangeToUse.cloneRange()
      clonedRange.deleteContents()
      clonedRange.insertNode(span)
      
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
      setShowReferenceSidebar(false)
      setSelectionRange(null)
      savedSelectionRef.current = null
      
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
      }
      
      editorRef.current?.focus()
      
      span.classList.add('reference-pulse')
      setTimeout(() => {
        span.classList.remove('reference-pulse')
      }, 600)
    } catch (e) {
      console.error('Error inserting reference:', e)
    }
  }

  const removeReference = (refId: string) => {
    const refElements = editorRef.current?.querySelectorAll(`[data-ref-id="${refId}"]`)
    if (refElements) {
      refElements.forEach((element) => {
        element.classList.add('reference-removing')
        setTimeout(() => {
          const textNode = document.createTextNode(element.textContent || '')
          element.parentNode?.replaceChild(textNode, element)
          
          onReferencesChange(references.filter(ref => ref.id !== refId))
          
          if (editorRef.current) {
            onChange(editorRef.current.innerHTML)
          }
        }, 300)
      })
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
    <div className="relative flex gap-8">
      <div className="flex-1">
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-xl border-b border-border/60 py-3 mb-8 transition-all duration-300">
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                    onClick={() => applyFormat('bold')}
                  >
                    <TextB size={18} weight="bold" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="rounded-lg">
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
                    className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                    onClick={() => applyFormat('italic')}
                  >
                    <TextItalic size={18} weight="bold" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="rounded-lg">
                  <p>Italic (⌘I)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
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
            cursor: help;
            text-decoration: none;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            display: inline;
            background: linear-gradient(to right, oklch(0.391 0.098 142.5 / 0.15) 0%, oklch(0.391 0.098 142.5 / 0.15) 100%);
            background-size: 0% 2px;
            background-repeat: no-repeat;
            background-position: left bottom;
            padding: 2px 6px;
            margin: 0 1px;
            border-radius: 4px;
            box-shadow: 0 0 0 0 oklch(0.391 0.098 142.5 / 0);
          }
          
          [contenteditable] .reference-text::before {
            content: '';
            position: absolute;
            inset: 0;
            background: oklch(0.391 0.098 142.5 / 0.08);
            border-radius: 4px;
            opacity: 1;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          }
          
          [contenteditable] .reference-text:hover {
            color: oklch(0.25 0.15 142.5);
            background-size: 100% 2px;
            box-shadow: 
              0 0 0 0 oklch(0.391 0.098 142.5 / 0),
              0 2px 8px oklch(0.391 0.098 142.5 / 0.15),
              0 8px 24px oklch(0.391 0.098 142.5 / 0.1);
            transform: translateY(-1px);
          }
          
          [contenteditable] .reference-text:hover::before {
            background: oklch(0.391 0.098 142.5 / 0.15);
          }
          
          [contenteditable] .reference-text[data-ref-url] {
            cursor: pointer;
          }
          
          [contenteditable] .reference-text[data-ref-url]:hover {
            color: oklch(0.22 0.16 142.5);
            box-shadow: 
              0 0 0 0 oklch(0.391 0.098 142.5 / 0),
              0 3px 12px oklch(0.391 0.098 142.5 / 0.2),
              0 10px 32px oklch(0.391 0.098 142.5 / 0.15);
            transform: translateY(-1.5px);
          }
          
          [contenteditable] .reference-text[data-ref-url]:hover::before {
            background: oklch(0.391 0.098 142.5 / 0.2);
          }
          
          @keyframes reference-pulse {
            0% {
              box-shadow: 0 0 0 0 oklch(0.391 0.098 142.5 / 0.4);
              background: oklch(0.391 0.098 142.5 / 0.2);
            }
            50% {
              box-shadow: 0 0 0 8px oklch(0.391 0.098 142.5 / 0);
              background: oklch(0.391 0.098 142.5 / 0.15);
            }
            100% {
              box-shadow: 0 0 0 0 oklch(0.391 0.098 142.5 / 0);
              background: transparent;
            }
          }
          
          [contenteditable] .reference-text.reference-pulse::before {
            animation: reference-pulse 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          }
          
          @keyframes reference-removing {
            0% {
              opacity: 1;
              transform: scale(1);
            }
            100% {
              opacity: 0;
              transform: scale(0.9);
            }
          }
          
          [contenteditable] .reference-text.reference-removing {
            animation: reference-removing 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}</style>
      </div>

      <AnimatePresence>
        {showReferenceSidebar && (
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="sticky top-16 h-fit w-[360px] flex-shrink-0 reference-sidebar"
          >
            <motion.div 
              className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden"
              initial={{ boxShadow: '0 0 0 0 oklch(0.391 0.098 142.5 / 0)' }}
              animate={{ 
                boxShadow: [
                  '0 0 0 0 oklch(0.391 0.098 142.5 / 0)',
                  '0 0 0 4px oklch(0.391 0.098 142.5 / 0.1)',
                  '0 0 0 0 oklch(0.391 0.098 142.5 / 0)'
                ]
              }}
              transition={{ duration: 1, ease: 'easeOut' }}
            >
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between">
                  <motion.div 
                    className="flex-1 min-w-0 pr-3"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                  >
                    <h4 className="font-semibold text-base mb-1">Add Reference</h4>
                    <motion.div 
                      className="text-xs text-muted-foreground leading-relaxed bg-muted/40 rounded-lg px-3 py-2 mt-2"
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.15, duration: 0.3 }}
                    >
                      <span className="block font-medium text-foreground/60 mb-1">Selected text:</span>
                      <span className="font-medium text-accent italic">"{selectedText.slice(0, 60)}{selectedText.length > 60 ? '...' : ''}"</span>
                    </motion.div>
                  </motion.div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setShowReferenceSidebar(false)
                      setReferenceText('')
                      setReferenceUrl('')
                      setSelectedText('')
                      setSelectionRange(null)
                      savedSelectionRef.current = null
                      
                      const selection = window.getSelection()
                      if (selection) {
                        selection.removeAllRanges()
                      }
                    }}
                    className="h-8 w-8 rounded-full -mt-1 -mr-1 hover:bg-muted/80 flex-shrink-0 transition-all duration-200"
                  >
                    <X size={18} />
                  </Button>
                </div>

                <motion.div 
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                >
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25, duration: 0.3 }}
                  >
                    <Label htmlFor="ref-note" className="text-xs font-medium mb-1.5 flex items-center justify-between">
                      <span>Note</span>
                      <span className="text-muted-foreground font-normal">Press Enter to add</span>
                    </Label>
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
                        if (e.key === 'Escape') {
                          e.preventDefault()
                          setShowReferenceSidebar(false)
                          setReferenceText('')
                          setReferenceUrl('')
                          setSelectedText('')
                          setSelectionRange(null)
                          savedSelectionRef.current = null
                        }
                      }}
                      className="text-sm mt-1.5 rounded-lg transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/30"
                      autoFocus
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.3 }}
                  >
                    <Label htmlFor="ref-url" className="text-xs font-medium">URL (optional)</Label>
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
                        if (e.key === 'Escape') {
                          e.preventDefault()
                          setShowReferenceSidebar(false)
                          setReferenceText('')
                          setReferenceUrl('')
                          setSelectedText('')
                          setSelectionRange(null)
                          savedSelectionRef.current = null
                        }
                      }}
                      className="text-sm mt-1.5 rounded-lg transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/30"
                    />
                  </motion.div>
                </motion.div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowReferenceSidebar(false)
                      setReferenceText('')
                      setReferenceUrl('')
                      setSelectedText('')
                      setSelectionRange(null)
                      savedSelectionRef.current = null
                    }}
                    className="rounded-full transition-all duration-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addReference}
                    disabled={!referenceText.trim()}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full transition-all duration-200 active:scale-95"
                  >
                    Add Reference
                  </Button>
                </div>
              </div>

              {references.length > 0 && (
                <>
                  <div className="h-px bg-border" />
                  <div className="p-6 pt-5">
                    <h5 className="text-sm font-semibold mb-3">All References</h5>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                      <AnimatePresence mode="popLayout">
                        {references.map((ref, index) => (
                          <motion.div
                            key={ref.id}
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -20, scale: 0.9 }}
                            transition={{ 
                              duration: 0.3, 
                              ease: [0.16, 1, 0.3, 1],
                              delay: index * 0.05
                            }}
                            layout
                            className="group p-3 bg-muted/40 hover:bg-muted/60 rounded-lg transition-all duration-200"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-foreground/90 leading-relaxed line-clamp-2">
                                  {ref.text}
                                </p>
                                {ref.url && (
                                  <a
                                    href={ref.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-accent hover:text-accent/70 transition-colors mt-1.5 inline-block truncate max-w-full"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {ref.url}
                                  </a>
                                )}
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeReference(ref.id)}
                                className="h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 text-destructive hover:bg-destructive/10 hover:text-destructive flex-shrink-0"
                              >
                                <Trash size={14} weight="bold" />
                              </Button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
