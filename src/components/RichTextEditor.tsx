import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'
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
  TextSubscript,
  TextSuperscript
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
  const [referenceText, setReferenceText] = useState('')
  const [referenceUrl, setReferenceUrl] = useState('')
  const [showReferenceSidebar, setShowReferenceSidebar] = useState(false)
  const [selectionRange, setSelectionRange] = useState<Range | null>(null)
  const [selectedText, setSelectedText] = useState('')
  const savedSelectionRef = useRef<{ range: Range; text: string } | null>(null)
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkText, setLinkText] = useState('')
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [showTableOfContents, setShowTableOfContents] = useState(false)
  const [tocItems, setTocItems] = useState<{ id: string; text: string; level: number }[]>([])
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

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
    { value: 16, label: 'Small', htmlSize: '2' },
    { value: 18, label: 'Medium', htmlSize: '3' },
    { value: 21, label: 'Large', htmlSize: '4' },
    { value: 24, label: 'Extra Large', htmlSize: '5' },
  ]

  const textColors = [
    { id: 'default', name: 'Default', color: 'oklch(0.25 0.02 270)' },
    { id: 'muted', name: 'Muted', color: 'oklch(0.55 0.02 270)' },
    { id: 'primary', name: 'Primary', color: 'oklch(0.45 0.2 285)' },
    { id: 'secondary', name: 'Secondary', color: 'oklch(0.55 0.18 320)' },
    { id: 'accent', name: 'Accent', color: 'oklch(0.65 0.22 180)' },
  ]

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
    let debounceTimer: number | null = null
    
    const handleSelectionChange = () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer)
      }
      
      debounceTimer = window.setTimeout(() => {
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
          
          requestAnimationFrame(() => {
            if (savedSelectionRef.current) {
              const sel = window.getSelection()
              if (sel) {
                sel.removeAllRanges()
                sel.addRange(savedSelectionRef.current.range.cloneRange())
              }
            }
          })
        }
      }, 150)
    }

    document.addEventListener('selectionchange', handleSelectionChange, { passive: true })
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange)
      if (debounceTimer) {
        clearTimeout(debounceTimer)
      }
    }
  }, [])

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

  const scrollToHeading = (id: string) => {
    const element = editorRef.current?.querySelector(`#${id}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      const range = document.createRange()
      range.selectNodeContents(element)
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
  }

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
    
    const newRange = document.createRange()
    newRange.selectNodeContents(blockquote)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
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
    
    const newRange = document.createRange()
    newRange.selectNodeContents(code)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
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
    
    const newRange = document.createRange()
    newRange.setStartAfter(br)
    newRange.collapse(true)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
    handleInput()
  }

  const insertHeading3 = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const range = selection.getRangeAt(0)
    const heading = document.createElement('h3')
    heading.textContent = selection.toString() || 'Heading 3'
    
    range.deleteContents()
    range.insertNode(heading)
    
    const newRange = document.createRange()
    newRange.selectNodeContents(heading)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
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

  const removeFormat = () => {
    document.execCommand('removeFormat', false)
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

  const selectAll = () => {
    document.execCommand('selectAll', false)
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
    
    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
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
    
    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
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
    
    const newRange = document.createRange()
    newRange.selectNodeContents(span)
    newRange.collapse(false)
    selection.removeAllRanges()
    selection.addRange(newRange)
    
    handleInput()
  }

  const openLinkDialog = () => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    
    const text = selection.toString().trim()
    if (text) {
      setLinkText(text)
      setLinkUrl('')
      setShowLinkDialog(true)
      
      const range = selection.getRangeAt(0).cloneRange()
      savedSelectionRef.current = { range, text }
    }
  }

  const insertLink = () => {
    if (!linkUrl.trim()) return
    
    const rangeToUse = savedSelectionRef.current?.range
    const textToUse = savedSelectionRef.current?.text || linkText
    
    if (!rangeToUse || !textToUse) return
    
    const link = document.createElement('a')
    link.href = linkUrl
    link.textContent = textToUse
    link.className = 'editor-link'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    
    try {
      const clonedRange = rangeToUse.cloneRange()
      clonedRange.deleteContents()
      clonedRange.insertNode(link)
      
      handleInput()
      
      setLinkUrl('')
      setLinkText('')
      setShowLinkDialog(false)
      savedSelectionRef.current = null
      
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
      }
      
      editorRef.current?.focus()
    } catch (e) {
      console.error('Error inserting link:', e)
    }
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
    } else if (e.key === 'y' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      applyRedo()
    } else if (e.key === 'a' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      selectAll()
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
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1">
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
                      onClick={insertHeading3}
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

        <div className="flex gap-6">
          <div className="flex-1 font-thin \n">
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

          <AnimatePresence>
            {showTableOfContents && tocItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="sticky top-32 h-fit w-[280px] flex-shrink-0"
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
        </div>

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

          [contenteditable] [style*="text-align: center"] {
            text-align: center;
          }

          [contenteditable] [style*="text-align: right"] {
            text-align: right;
          }

          [contenteditable] [style*="text-align: left"] {
            text-align: left;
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

          [contenteditable] code {
            font-family: 'Monaco', 'Menlo', monospace;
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
            onMouseDown={(e) => e.preventDefault()}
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
      <AnimatePresence>
        {showLinkDialog && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
            onClick={() => setShowLinkDialog(false)}
          >
            <motion.div
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              exit={{ y: 20 }}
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
                  className="h-8 w-8 rounded-full -mt-1 -mr-1"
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
    </div>
  );
}
