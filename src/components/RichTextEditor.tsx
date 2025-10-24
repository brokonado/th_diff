import { useState, useRef, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  TextB, 
  TextItalic, 
  TextUnderline,
  TextStrikethrough,
  TextAlignLeft,
  TextAlignCenter,
  TextAlignRight,
  Asterisk, 
  X, 
  Trash, 
  ListBullets,
  ListNumbers,
  Quotes,
  Code,
  TextHOne,
  TextHTwo,
  TextHThree,
  Link as LinkIcon,
  MinusCircle,
  TextAa,
  Palette,
  ListMagnifyingGlass,
  ArrowCounterClockwise,
  ArrowClockwise,
  TextIndent,
  TextOutdent,
  Highlighter,
} from '@phosphor-icons/react'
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
  selectedFont?: string
  onFontChange?: (font: string) => void
  fontSize?: number
  onFontSizeChange?: (size: number) => void
  textColor?: string
  onTextColorChange?: (color: string) => void
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  className,
  references,
  onReferencesChange,
  selectedFont = 'crimson',
  onFontChange,
  fontSize = 21,
  onFontSizeChange,
  textColor = 'default',
  onTextColorChange,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  
  // Reference system state - sidebar is always visible
  const [referenceNote, setReferenceNote] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [selectedText, setSelectedText] = useState('')
  const [savedSelection, setSavedSelection] = useState<{
    range: Range
    text: string
  } | null>(null)
  const [hasActiveSelection, setHasActiveSelection] = useState(false)

  // Link dialog state
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkText, setLinkText] = useState('')
  const linkSelectionRef = useRef<Range | null>(null)
  
  // Editor stats
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  
  // Table of contents
  const [showTableOfContents, setShowTableOfContents] = useState(false)
  const [tocItems, setTocItems] = useState<{ id: string; text: string; level: number }[]>([])

  const fonts = [
    { id: 'crimson', name: 'Crimson Pro', family: "'Crimson Pro', Georgia, serif" },
    { id: 'lora', name: 'Lora', family: "'Lora', Georgia, serif" },
    { id: 'merriweather', name: 'Merriweather', family: "'Merriweather', Georgia, serif" },
    { id: 'playfair', name: 'Playfair Display', family: "'Playfair Display', Georgia, serif" },
    { id: 'inter', name: 'Inter', family: "'Inter', system-ui, sans-serif" },
    { id: 'roboto', name: 'Roboto', family: "'Roboto', system-ui, sans-serif" },
    { id: 'source', name: 'Source Serif 4', family: "'Source Serif 4', Georgia, serif" },
    { id: 'vollkorn', name: 'Vollkorn', family: "'Vollkorn', Georgia, serif" },
  ]

  const fontSizes = [
    { value: 16, label: 'Small' },
    { value: 18, label: 'Medium' },
    { value: 21, label: 'Large' },
    { value: 24, label: 'Extra Large' },
  ]

  const textColors = [
    { id: 'default', name: 'Default', color: 'oklch(0.25 0.02 270)' },
    { id: 'muted', name: 'Muted', color: 'oklch(0.55 0.02 270)' },
    { id: 'primary', name: 'Primary', color: 'oklch(0.45 0.2 285)' },
    { id: 'secondary', name: 'Secondary', color: 'oklch(0.55 0.18 320)' },
    { id: 'accent', name: 'Accent', color: 'oklch(0.65 0.22 180)' },
  ]

  // Handle text selection for references
  const handleSelectionChange = useCallback(() => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    const text = range.toString().trim()

    // Only process if we have selected text within the editor
    if (text && editorRef.current?.contains(range.commonAncestorContainer)) {
      // Save the selection
      setSavedSelection({
        range: range.cloneRange(),
        text: text
      })
      setSelectedText(text)
      setHasActiveSelection(true)
      setReferenceNote('')
      setReferenceUrl('')
    }
  }, [hasActiveSelection])

  // Listen for text selection
  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange)
    return () => document.removeEventListener('selectionchange', handleSelectionChange)
  }, [handleSelectionChange])

  // Restore selection when needed
  const restoreSelection = useCallback(() => {
    if (savedSelection) {
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(savedSelection.range.cloneRange())
      }
    }
  }, [savedSelection])

  // Add reference to selected text
  const handleAddReference = useCallback(() => {
    if (!referenceNote.trim() || !savedSelection) return

    try {
      // Restore selection first
      restoreSelection()

      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) return

      const range = selection.getRangeAt(0)
      const refId = `ref-${Date.now()}`
      
      // Create reference span
      const span = document.createElement('span')
      span.className = 'reference-text'
      span.setAttribute('data-ref-id', refId)
      span.setAttribute('data-ref-note', referenceNote)
      if (referenceUrl.trim()) {
        span.setAttribute('data-ref-url', referenceUrl)
      }
      span.textContent = savedSelection.text

      // Insert the reference span
      range.deleteContents()
      range.insertNode(span)

      // Create reference object
      const newRef: Reference = {
        id: refId,
        number: references.length + 1,
        text: referenceNote,
        url: referenceUrl.trim() || undefined,
        position: 0,
      }

      // Update references
      onReferencesChange([...references, newRef])

      // Update editor content
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML)
      }

      // Reset state but keep sidebar visible
      setReferenceNote('')
      setReferenceUrl('')
      setSelectedText('')
      setSavedSelection(null)
      setHasActiveSelection(false)

      // Clear selection
      selection.removeAllRanges()

      // Focus back to editor
      editorRef.current?.focus()

      // Add visual feedback
      span.classList.add('reference-pulse')
      setTimeout(() => span.classList.remove('reference-pulse'), 600)

    } catch (error) {
      console.error('Error adding reference:', error)
    }
  }, [referenceNote, referenceUrl, savedSelection, references, onReferencesChange, onChange, restoreSelection])

  // Remove reference
  const handleRemoveReference = useCallback((refId: string) => {
    if (!editorRef.current) return

    // Find all elements with this reference ID
    const refElements = editorRef.current.querySelectorAll(`[data-ref-id="${refId}"]`)
    
    refElements.forEach((element) => {
      // Create a text node with the same content
      const textNode = document.createTextNode(element.textContent || '')
      // Replace the reference span with plain text
      element.parentNode?.replaceChild(textNode, element)
    })

    // Update references array
    const updatedReferences = references.filter(ref => ref.id !== refId)
    onReferencesChange(updatedReferences)

    // Update editor content to reflect the change
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }

    // Merge adjacent text nodes to clean up the DOM
    if (editorRef.current) {
      editorRef.current.normalize()
    }
  }, [references, onReferencesChange, onChange])

  // Close reference sidebar
  const handleCloseReferenceSidebar = useCallback(() => {
    setReferenceNote('')
    setReferenceUrl('')
    setSelectedText('')
    setSavedSelection(null)
    setHasActiveSelection(false)

    const selection = window.getSelection()
    if (selection) {
      selection.removeAllRanges()
    }
  }, [])

  // Handle clicking on reference spans (with URL)
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.classList.contains('reference-text')) {
        const url = target.getAttribute('data-ref-url')
        if (url) {
          e.preventDefault()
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

  // Update table of contents
  const updateTableOfContents = (html: string) => {
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html
    const headings = tempDiv.querySelectorAll('h1, h2, h3')
    const items: { id: string; text: string; level: number }[] = []
    
    headings.forEach((heading, index) => {
      const id = `heading-${index}`
      heading.id = id
      items.push({
        id,
        text: heading.textContent || '',
        level: parseInt(heading.tagName.charAt(1)),
      })
    })
    
    setTocItems(items)
    return tempDiv.innerHTML
  }

  // Handle editor input
  const handleInput = () => {
    if (editorRef.current) {
      const updatedHtml = updateTableOfContents(editorRef.current.innerHTML)
      onChange(updatedHtml)
      
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = updatedHtml
      const text = tempDiv.textContent || ''
      const words = text.trim().split(/\s+/).filter(w => w.length > 0)
      setWordCount(words.length)
      setCharCount(text.length)
      
      setCanUndo(document.queryCommandEnabled('undo'))
      setCanRedo(document.queryCommandEnabled('redo'))
    }
  }

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  // Calculate stats on load
  useEffect(() => {
    if (editorRef.current) {
      updateTableOfContents(value)
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = value
      const text = tempDiv.textContent || ''
      const words = text.trim().split(/\s+/).filter(w => w.length > 0)
      setWordCount(words.length)
      setCharCount(text.length)
    }
  }, [value])

  // Scroll to heading
  const scrollToHeading = (id: string) => {
    const element = editorRef.current?.querySelector(`#${id}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Format commands
  const applyFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
  }

  const insertHeading = (level: number) => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const heading = document.createElement(`h${level}`)
    heading.textContent = selection.toString() || `Heading ${level}`
    
    range.deleteContents()
    range.insertNode(heading)
    
    const newRange = document.createRange()
    newRange.selectNodeContents(heading)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
    handleInput()
  }

  const insertQuote = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const blockquote = document.createElement('blockquote')
    blockquote.textContent = selection.toString() || 'Quote text here'
    
    range.deleteContents()
    range.insertNode(blockquote)
    handleInput()
  }

  const insertCodeBlock = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const pre = document.createElement('pre')
    const code = document.createElement('code')
    code.textContent = selection.toString() || 'Code here'
    pre.appendChild(code)
    
    range.deleteContents()
    range.insertNode(pre)
    handleInput()
  }

  const insertDivider = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const hr = document.createElement('hr')
    const br = document.createElement('br')
    
    range.deleteContents()
    range.insertNode(br)
    range.insertNode(hr)
    handleInput()
  }

  const applyTextAlign = (alignment: 'left' | 'center' | 'right') => {
    document.execCommand('justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1), false)
    handleInput()
  }

  const applyIndent = () => {
    document.execCommand('indent', false)
    handleInput()
  }

  const applyOutdent = () => {
    document.execCommand('outdent', false)
    handleInput()
  }

  const applyHighlight = () => {
    document.execCommand('hiliteColor', false, 'oklch(0.85 0.15 285 / 0.3)')
    handleInput()
  }

  const applyUndo = () => {
    document.execCommand('undo', false)
    handleInput()
  }

  const applyRedo = () => {
    document.execCommand('redo', false)
    handleInput()
  }

  const applyFontSizeToSelection = (size: number) => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const selectedText = range.toString()
    
    if (!selectedText) return
    
    const span = document.createElement('span')
    span.style.fontSize = `${size}px`
    span.textContent = selectedText
    
    range.deleteContents()
    range.insertNode(span)
    handleInput()
  }

  const applyFontFamilyToSelection = (fontId: string) => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const selectedText = range.toString()
    
    if (!selectedText) return
    
    const font = fonts.find(f => f.id === fontId)
    if (!font) return
    
    const span = document.createElement('span')
    span.style.fontFamily = font.family
    span.textContent = selectedText
    
    range.deleteContents()
    range.insertNode(span)
    handleInput()
  }

  const applyTextColorToSelection = (colorId: string) => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const selectedText = range.toString()
    
    if (!selectedText) return
    
    const color = textColors.find(c => c.id === colorId)
    if (!color) return
    
    const span = document.createElement('span')
    span.style.color = color.color
    span.textContent = selectedText
    
    range.deleteContents()
    range.insertNode(span)
    handleInput()
  }

  // Link dialog functions
  const openLinkDialog = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const text = selection.toString().trim()
    if (text) {
      setLinkText(text)
      setLinkUrl('')
      setShowLinkDialog(true)
      linkSelectionRef.current = selection.getRangeAt(0).cloneRange()
    }
  }

  const insertLink = () => {
    if (!linkUrl.trim() || !linkSelectionRef.current) return
    
    const link = document.createElement('a')
    link.href = linkUrl
    link.textContent = linkText
    link.className = 'editor-link'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    
    try {
      const range = linkSelectionRef.current.cloneRange()
      range.deleteContents()
      range.insertNode(link)
      
      handleInput()
      
      setLinkUrl('')
      setLinkText('')
      setShowLinkDialog(false)
      linkSelectionRef.current = null
      
      editorRef.current?.focus()
    } catch (e) {
      console.error('Error inserting link:', e)
    }
  }

  // Keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'b' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyFormat('bold')
    } else if (e.key === 'i' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyFormat('italic')
    } else if (e.key === 'u' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyFormat('underline')
    } else if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      openLinkDialog()
    } else if (e.key === 'z' && (e.metaKey || e.ctrlKey) && !e.shiftKey) {
      e.preventDefault()
      applyUndo()
    } else if (e.key === 'z' && (e.metaKey || e.ctrlKey) && e.shiftKey) {
      e.preventDefault()
      applyRedo()
    }
  }

  return (
    <div className="relative flex justify-center">
      <div className="w-full" style={{ maxWidth: '800px' }}>
        {/* Toolbar */}
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-xl border-b border-border/60 py-3 mb-8 transition-all duration-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200 disabled:opacity-40"
                      onClick={applyUndo}
                      disabled={!canUndo}
                    >
                      <ArrowCounterClockwise size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Undo (⌘Z)</p>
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
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200 disabled:opacity-40"
                      onClick={applyRedo}
                      disabled={!canRedo}
                    >
                      <ArrowClockwise size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Redo (⌘⇧Z)</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3 rounded-lg hover:bg-muted/80 transition-all duration-200 gap-2"
                  >
                    <TextAa size={18} weight="bold" />
                    <span className="text-xs font-medium">Font</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[200px] rounded-xl">
                  {fonts.map((font) => (
                    <DropdownMenuItem
                      key={font.id}
                      onClick={() => applyFontFamilyToSelection(font.id)}
                      className="cursor-pointer rounded-lg"
                      style={{ fontFamily: font.family }}
                    >
                      {font.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3 rounded-lg hover:bg-muted/80 transition-all duration-200 gap-2"
                  >
                    <TextAa size={18} weight="fill" />
                    <span className="text-xs font-medium">Size</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[160px] rounded-xl">
                  {fontSizes.map((size) => (
                    <DropdownMenuItem
                      key={size.value}
                      onClick={() => applyFontSizeToSelection(size.value)}
                      className="cursor-pointer rounded-lg"
                    >
                      {size.label} ({size.value}px)
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 px-3 rounded-lg hover:bg-muted/80 transition-all duration-200 gap-2"
                  >
                    <Palette size={18} weight="bold" />
                    <span className="text-xs font-medium">Color</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[160px] rounded-xl">
                  {textColors.map((color) => (
                    <DropdownMenuItem
                      key={color.id}
                      onClick={() => applyTextColorToSelection(color.id)}
                      className="cursor-pointer rounded-lg flex items-center gap-2"
                    >
                      <div 
                        className="w-4 h-4 rounded-full border border-border" 
                        style={{ backgroundColor: color.color }}
                      />
                      {color.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Separator orientation="vertical" className="h-6 mx-1" />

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

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={() => applyFormat('underline')}
                    >
                      <TextUnderline size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Underline (⌘U)</p>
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
                      onClick={() => applyFormat('strikeThrough')}
                    >
                      <TextStrikethrough size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Strikethrough</p>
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
                      onClick={applyHighlight}
                    >
                      <Highlighter size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Highlight</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={() => insertHeading(1)}
                    >
                      <TextHOne size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Heading 1</p>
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
                      onClick={() => insertHeading(2)}
                    >
                      <TextHTwo size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Heading 2</p>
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
                      onClick={() => insertHeading(3)}
                    >
                      <TextHThree size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Heading 3</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={() => applyFormat('insertUnorderedList')}
                    >
                      <ListBullets size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Bullet List</p>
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
                      onClick={() => applyFormat('insertOrderedList')}
                    >
                      <ListNumbers size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Numbered List</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={() => applyTextAlign('left')}
                    >
                      <TextAlignLeft size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Align Left</p>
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
                      onClick={() => applyTextAlign('center')}
                    >
                      <TextAlignCenter size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Align Center</p>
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
                      onClick={() => applyTextAlign('right')}
                    >
                      <TextAlignRight size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Align Right</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={applyOutdent}
                    >
                      <TextOutdent size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Decrease Indent</p>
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
                      onClick={applyIndent}
                    >
                      <TextIndent size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Increase Indent</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={insertQuote}
                    >
                      <Quotes size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Quote Block</p>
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
                      onClick={insertCodeBlock}
                    >
                      <Code size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Code Block</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200"
                      onClick={openLinkDialog}
                    >
                      <LinkIcon size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Insert Link (⌘K)</p>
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
                      onClick={insertDivider}
                    >
                      <MinusCircle size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Divider</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Separator orientation="vertical" className="h-6 mx-1" />

              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-9 w-9 p-0 rounded-lg hover:bg-muted/80 transition-all duration-200",
                        showTableOfContents && tocItems.length > 0 && "bg-accent/10 text-accent"
                      )}
                      onClick={() => setShowTableOfContents(!showTableOfContents)}
                    >
                      <ListMagnifyingGlass size={18} weight="bold" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="rounded-lg">
                    <p>Table of Contents</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>{wordCount} words</span>
              <span>·</span>
              <span>{charCount} characters</span>
              <span>·</span>
              <span>{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
            </div>
          </div>
        </div>

        {/* Editor Content */}
        <div className="flex justify-center">
          <div className="w-full" style={{ maxWidth: '800px' }}>
            <div
              ref={editorRef}
              contentEditable
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              className={cn(
                'min-h-[400px] leading-[1.58] outline-none font-serif',
                'prose prose-lg max-w-none',
                '[&>b]:font-semibold [&>strong]:font-semibold',
                '[&>i]:italic [&>em]:italic',
                className
              )}
              data-placeholder={placeholder}
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: fonts.find(f => f.id === selectedFont)?.family,
                fontSize: `${fontSize}px`,
                color: textColors.find(c => c.id === textColor)?.color,
              }}
              suppressContentEditableWarning
            />
          </div>
        </div>

        {/* Table of Contents Sidebar */}
        <AnimatePresence>
          {showTableOfContents && tocItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed right-8 top-32 h-fit w-[280px] z-30"
            >
              <div className="bg-card border border-border rounded-2xl shadow-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-sm">Table of Contents</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowTableOfContents(false)}
                    className="h-7 w-7 rounded-full hover:bg-muted/80"
                  >
                    <X size={16} />
                  </Button>
                </div>
                <div className="space-y-1.5">
                  {tocItems.map((item, index) => (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.2 }}
                      onClick={() => scrollToHeading(item.id)}
                      className={cn(
                        "w-full text-left text-sm py-2 px-3 rounded-lg hover:bg-muted/60 transition-all duration-200 truncate",
                        item.level === 2 && "pl-6 text-muted-foreground",
                        item.level === 3 && "pl-9 text-muted-foreground text-xs"
                      )}
                      style={{
                        fontWeight: item.level === 1 ? 600 : 400,
                      }}
                    >
                      {item.text}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reference Sidebar - Always Visible */}
        <div className="fixed right-8 top-32 w-[360px] z-30">
          <div className="bg-card border border-border rounded-2xl shadow-lg overflow-hidden">
            {/* Add Reference Form */}
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-base mb-1">Add Reference</h4>
                  <p className="text-xs text-muted-foreground">
                    {selectedText ? 'Selected text ready for reference' : 'Select text in the editor to add a reference'}
                  </p>
                </div>
              </div>

              {selectedText && (
                <div className="text-xs bg-accent/10 border border-accent/20 rounded-lg px-3 py-2">
                  <span className="text-muted-foreground block mb-1">Selected:</span>
                  <span className="text-accent italic font-medium">
                    "{selectedText.slice(0, 50)}{selectedText.length > 50 ? '...' : ''}"
                  </span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <Label htmlFor="ref-note" className="text-xs font-medium mb-1.5 block">
                    Note {selectedText && <span className="text-destructive">*</span>}
                  </Label>
                  <Textarea
                    id="ref-note"
                    placeholder={selectedText ? "Enter your reference note..." : "Select text first..."}
                    value={referenceNote}
                    onChange={(e) => setReferenceNote(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault()
                        handleAddReference()
                      }
                      if (e.key === 'Escape') {
                        handleCloseReferenceSidebar()
                      }
                    }}
                    className="text-sm rounded-lg resize-none"
                    rows={3}
                    disabled={!selectedText}
                  />
                </div>

                <div>
                  <Label htmlFor="ref-url" className="text-xs font-medium mb-1.5 block">
                    URL (Optional)
                  </Label>
                  <Input
                    id="ref-url"
                    placeholder="https://example.com"
                    value={referenceUrl}
                    onChange={(e) => setReferenceUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddReference()
                      }
                      if (e.key === 'Escape') {
                        handleCloseReferenceSidebar()
                      }
                    }}
                    className="text-sm rounded-lg"
                    disabled={!selectedText}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddReference}
                  disabled={!referenceNote.trim() || !selectedText}
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground rounded-full"
                >
                  Add Reference
                </Button>
                {selectedText && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCloseReferenceSidebar}
                    className="rounded-full"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {/* All References List */}
            {references.length > 0 && (
              <>
                <Separator />
                <div className="p-5 pt-4">
                  <h5 className="text-sm font-semibold mb-3">All References ({references.length})</h5>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {references.map((ref) => (
                      <div
                        key={ref.id}
                        className="group p-3 bg-muted/40 hover:bg-muted/60 rounded-lg transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm leading-relaxed line-clamp-2">
                              {ref.text}
                            </p>
                            {ref.url && (
                              <a
                                href={ref.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-accent hover:underline mt-1 inline-block truncate max-w-full"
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
                            onClick={() => handleRemoveReference(ref.id)}
                            className="h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/10 flex-shrink-0"
                          >
                            <Trash size={14} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Link Dialog */}
        <AnimatePresence>
          {showLinkDialog && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
              onClick={() => setShowLinkDialog(false)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-card border border-border rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h4 className="font-semibold text-base">Insert Link</h4>
                    <p className="text-xs text-muted-foreground mt-1">Add a hyperlink to selected text</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLinkDialog(false)}
                    className="h-8 w-8 rounded-full"
                  >
                    <X size={18} />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="link-text" className="text-xs font-medium">Text</Label>
                    <Input
                      id="link-text"
                      placeholder="Link text"
                      value={linkText}
                      onChange={(e) => setLinkText(e.target.value)}
                      className="text-sm mt-1.5 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="link-url" className="text-xs font-medium">URL</Label>
                    <Input
                      id="link-url"
                      placeholder="https://example.com"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          insertLink()
                        }
                      }}
                      className="text-sm mt-1.5 rounded-lg"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLinkDialog(false)}
                    className="rounded-full"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={insertLink}
                    disabled={!linkUrl.trim()}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full"
                  >
                    Insert Link
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Styles */}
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

          [contenteditable] u {
            text-decoration: underline;
          }

          [contenteditable] s,
          [contenteditable] strike {
            text-decoration: line-through;
            color: oklch(0.55 0.02 270);
          }

          [contenteditable] mark {
            background: oklch(0.85 0.15 285 / 0.3);
            padding: 2px 4px;
            border-radius: 3px;
          }

          [contenteditable] h1 {
            font-size: 2.25rem;
            font-weight: 700;
            line-height: 1.2;
            margin-top: 2rem;
            margin-bottom: 1rem;
            font-family: 'Lora', 'Source Serif 4', serif;
          }

          [contenteditable] h2 {
            font-size: 1.875rem;
            font-weight: 600;
            line-height: 1.3;
            margin-top: 1.75rem;
            margin-bottom: 0.875rem;
            font-family: 'Lora', 'Source Serif 4', serif;
          }

          [contenteditable] h3 {
            font-size: 1.5rem;
            font-weight: 600;
            line-height: 1.35;
            margin-top: 1.5rem;
            margin-bottom: 0.75rem;
            font-family: 'Lora', 'Source Serif 4', serif;
            color: oklch(0.4 0.02 270);
          }

          [contenteditable] ul,
          [contenteditable] ol {
            margin: 1.5rem 0;
            padding-left: 2rem;
          }

          [contenteditable] li {
            margin: 0.5rem 0;
            line-height: 1.7;
          }

          [contenteditable] blockquote {
            margin: 2rem 0;
            padding-left: 1.5rem;
            border-left: 4px solid oklch(0.391 0.098 142.5);
            font-style: italic;
            color: oklch(0.35 0.007 256.85);
          }

          [contenteditable] pre {
            margin: 2rem 0;
            padding: 1.25rem;
            background: oklch(0.97 0.003 286.27);
            border-radius: 0.5rem;
            overflow-x: auto;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.875rem;
            line-height: 1.6;
          }

          [contenteditable] hr {
            margin: 3rem auto;
            border: none;
            border-top: 2px solid oklch(0.922 0.002 286.32);
            max-width: 100px;
          }

          [contenteditable] .editor-link {
            color: oklch(0.391 0.098 142.5);
            text-decoration: underline;
            text-decoration-color: oklch(0.391 0.098 142.5 / 0.3);
            text-underline-offset: 2px;
            transition: all 0.2s ease;
          }

          [contenteditable] .editor-link:hover {
            color: oklch(0.25 0.15 142.5);
            text-decoration-color: oklch(0.25 0.15 142.5);
          }
          
          [contenteditable] .reference-text {
            position: relative;
            color: oklch(0.391 0.098 142.5);
            cursor: help;
            text-decoration: none;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            display: inline;
            background: oklch(0.391 0.098 142.5 / 0.08);
            padding: 2px 6px;
            margin: 0 1px;
            border-radius: 4px;
            border-bottom: 2px solid oklch(0.391 0.098 142.5 / 0.3);
          }
          
          [contenteditable] .reference-text:hover {
            color: oklch(0.25 0.15 142.5);
            background: oklch(0.391 0.098 142.5 / 0.15);
            border-bottom-color: oklch(0.391 0.098 142.5);
            transform: translateY(-1px);
          }
          
          [contenteditable] .reference-text[data-ref-url] {
            cursor: pointer;
          }
          
          [contenteditable] .reference-text[data-ref-url]:hover {
            color: oklch(0.22 0.16 142.5);
            background: oklch(0.391 0.098 142.5 / 0.2);
          }
          
          @keyframes reference-pulse {
            0%, 100% {
              background: oklch(0.391 0.098 142.5 / 0.08);
            }
            50% {
              background: oklch(0.391 0.098 142.5 / 0.3);
            }
          }
          
          [contenteditable] .reference-text.reference-pulse {
            animation: reference-pulse 0.6s ease-in-out;
          }
        `}</style>
      </div>
    </div>
  )
}
