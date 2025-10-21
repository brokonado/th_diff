import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { TextB, TextItalic, Asterisk } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface Reference {
  id: string
  number: number
  text: string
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
  const [showReferencePopover, setShowReferencePopover] = useState(false)
  const [selectionRange, setSelectionRange] = useState<Range | null>(null)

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
    setSelectionRange(range)
    setShowReferencePopover(true)
  }

  const addReference = () => {
    if (!referenceText.trim() || !selectionRange) return

    const newNumber = references.length + 1
    const refId = `ref-${Date.now()}`
    
    const sup = document.createElement('sup')
    sup.className = 'reference-marker'
    sup.setAttribute('data-ref-id', refId)
    sup.contentEditable = 'false'
    sup.style.cssText = 'color: oklch(0.391 0.098 142.5); cursor: pointer; font-weight: 600; margin: 0 1px;'
    sup.textContent = `[${newNumber}]`

    try {
      selectionRange.insertNode(sup)
      selectionRange.collapse(false)
      
      const newRef: Reference = {
        id: refId,
        number: newNumber,
        text: referenceText,
        position: 0,
      }
      
      onReferencesChange([...references, newRef])
      
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML)
      }

      setReferenceText('')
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
      if (target.classList.contains('reference-marker')) {
        e.preventDefault()
        e.stopPropagation()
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
                    Add a note or reference that appears on hover
                  </p>
                </div>
                <Input
                  placeholder="Enter reference text..."
                  value={referenceText}
                  onChange={(e) => setReferenceText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addReference()
                    }
                  }}
                  className="text-sm"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowReferencePopover(false)
                      setReferenceText('')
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
      `}</style>

      <ReferenceTooltips references={references} />
    </div>
  )
}

function ReferenceTooltips({ references }: { references: Reference[] }) {
  useEffect(() => {
    references.forEach((ref) => {
      const marker = document.querySelector(`[data-ref-id="${ref.id}"]`)
      if (marker) {
        marker.setAttribute('title', ref.text)
      }
    })
  }, [references])

  return (
    <>
      {references.map((ref) => (
        <TooltipProvider key={ref.id}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span data-tooltip-ref={ref.id} style={{ display: 'none' }} />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <p className="text-sm">{ref.text}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ))}
    </>
  )
}
