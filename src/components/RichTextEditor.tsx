import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { TextB, TextItalic, Asterisk } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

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

          <div className="w-px h-6 bg-border/60 mx-2" />

          <Popover open={showReferencePopover} onOpenChange={setShowReferencePopover}>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 px-4 gap-2 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={insertReference}
                    >
                      <Asterisk size={18} weight="bold" />
                      <span className="text-xs font-medium">Add Reference</span>
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="rounded-lg">
                  <p>Add reference or nota bene</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <PopoverContent className="w-80 rounded-2xl shadow-lg" align="start">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-1.5">Add Reference</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Selected text: <span className="font-medium text-foreground">"{selectedText}"</span>
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="ref-note" className="text-xs font-medium">Note</Label>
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
                      className="text-sm mt-1.5 rounded-lg"
                    />
                  </div>
                  <div>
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
                      }}
                      className="text-sm mt-1.5 rounded-lg"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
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
                    className="rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addReference}
                    disabled={!referenceText.trim()}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full"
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
      `}</style>
    </div>
  )
}
