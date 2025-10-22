import { useState, useEffect, useRef } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Toaster } from '@/components/ui/sonner'
import { Plus, PencilSimple, Trash, Article, DotsThree, User } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { RichTextEditor } from '@/components/RichTextEditor'
import { ReferenceTooltipProvider } from '@/components/ReferenceTooltip'
import { cn } from '@/lib/utils'

interface Reference {
  id: string
  number: number
  text: string
  url?: string
  position: number
}

interface Post {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  readTime: number
  references: Reference[]
  font?: string
  fontSize?: number
  textColor?: string
}

function App() {
  const [posts, setPosts] = useKV<Post[]>('medium-posts', [])
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentContent, setCurrentContent] = useState('')
  const [currentReferences, setCurrentReferences] = useState<Reference[]>([])
  const [currentFont, setCurrentFont] = useState('crimson')
  const [currentFontSize, setCurrentFontSize] = useState(21)
  const [currentTextColor, setCurrentTextColor] = useState('default')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isWriting, setIsWriting] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [tocItems, setTocItems] = useState<{ id: string; text: string; level: number }[]>([])

  const calculateReadTime = (text: string): number => {
    const wordsPerMinute = 200
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = text
    const wordCount = (tempDiv.textContent || '').trim().split(/\s+/).length
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute))
  }

  const handlePublish = () => {
    const trimmedTitle = currentTitle.trim()
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = currentContent
    const trimmedContent = (tempDiv.textContent || '').trim()
    
    if (!trimmedTitle || !trimmedContent) {
      toast.error('Please add both a title and content')
      return
    }

    const readTime = calculateReadTime(currentContent)

    if (editingId) {
      setPosts((currentPosts) =>
        (currentPosts || []).map((post) =>
          post.id === editingId
            ? { 
                ...post, 
                title: trimmedTitle, 
                content: currentContent, 
                updatedAt: Date.now(), 
                readTime,
                references: currentReferences,
                font: currentFont,
                fontSize: currentFontSize,
                textColor: currentTextColor
              }
            : post
        )
      )
      toast.success('Story updated')
    } else {
      const newPost: Post = {
        id: Date.now().toString(),
        title: trimmedTitle,
        content: currentContent,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        readTime,
        references: currentReferences,
        font: currentFont,
        fontSize: currentFontSize,
        textColor: currentTextColor,
      }
      setPosts((currentPosts) => [newPost, ...(currentPosts || [])])
      toast.success('Story published')
    }

    setCurrentTitle('')
    setCurrentContent('')
    setCurrentReferences([])
    setCurrentFont('crimson')
    setCurrentFontSize(21)
    setCurrentTextColor('default')
    setEditingId(null)
    setIsWriting(false)
  }

  const handleEdit = (post: Post) => {
    setCurrentTitle(post.title)
    setCurrentContent(post.content)
    setCurrentReferences(post.references || [])
    setCurrentFont(post.font || 'crimson')
    setCurrentFontSize(post.fontSize || 21)
    setCurrentTextColor(post.textColor || 'default')
    setEditingId(post.id)
    setIsWriting(true)
    setSelectedPost(null)
  }

  const handleDelete = (id: string) => {
    setPosts((currentPosts) => (currentPosts || []).filter((post) => post.id !== id))
    setDeleteId(null)
    setSelectedPost(null)
    toast.success('Story deleted')
  }

  const handleCancel = () => {
    setCurrentTitle('')
    setCurrentContent('')
    setCurrentReferences([])
    setCurrentFont('crimson')
    setCurrentFontSize(21)
    setCurrentTextColor('default')
    setEditingId(null)
    setIsWriting(false)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getExcerpt = (content: string, maxLength: number = 150) => {
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = content
    const text = tempDiv.textContent || ''
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength).trim() + '...'
  }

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

  const textColors = [
    { id: 'default', name: 'Default', color: 'oklch(0.25 0.02 270)' },
    { id: 'muted', name: 'Muted', color: 'oklch(0.55 0.02 270)' },
    { id: 'primary', name: 'Primary', color: 'oklch(0.45 0.2 285)' },
    { id: 'secondary', name: 'Secondary', color: 'oklch(0.55 0.18 320)' },
    { id: 'accent', name: 'Accent', color: 'oklch(0.65 0.22 180)' },
  ]

  const RenderContent = ({ html, references, font, fontSize, textColor }: { html: string; references: Reference[]; font?: string; fontSize?: number; textColor?: string }) => {
    const contentRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
      if (!contentRef.current) return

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
      
      contentRef.current.innerHTML = tempDiv.innerHTML
      setTocItems(items)
    }, [html])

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

      document.addEventListener('click', handleClick)
      return () => document.removeEventListener('click', handleClick)
    }, [])

    return (
      <>
        <div 
          ref={contentRef}
          className="prose prose-lg max-w-none leading-[1.7]"
          style={{ 
            fontFamily: fonts.find(f => f.id === font)?.family,
            fontSize: `${fontSize || 20}px`,
            color: textColors.find(c => c.id === textColor)?.color || 'oklch(0.25 0.02 270)',
          }}
        />
        <style>{`
          .prose {
            font-family: 'Crimson Pro', Georgia, serif;
          }

          .prose b,
          .prose strong {
            font-weight: 600;
            color: oklch(0.25 0.02 270);
          }
          
          .prose i,
          .prose em {
            font-style: italic;
          }

          .prose u {
            text-decoration: underline;
            text-decoration-color: oklch(0.65 0.22 180 / 0.4);
            text-underline-offset: 3px;
          }

          .prose s,
          .prose strike {
            text-decoration: line-through;
            color: oklch(0.55 0.02 270);
          }

          .prose mark {
            background: oklch(0.85 0.15 285 / 0.3);
            padding: 2px 4px;
            border-radius: 3px;
          }

          .prose [style*="text-align: center"] {
            text-align: center;
          }

          .prose [style*="text-align: right"] {
            text-align: right;
          }

          .prose [style*="text-align: left"] {
            text-align: left;
          }

          .prose h1 {
            font-size: 2.5rem;
            font-weight: 700;
            line-height: 1.15;
            margin-top: 2.5rem;
            margin-bottom: 1.25rem;
            font-family: 'Space Grotesk', sans-serif;
            background: linear-gradient(135deg, oklch(0.45 0.2 285), oklch(0.55 0.18 320));
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }

          .prose h2 {
            font-size: 2rem;
            font-weight: 600;
            line-height: 1.25;
            margin-top: 2rem;
            margin-bottom: 1rem;
            font-family: 'Space Grotesk', sans-serif;
            color: oklch(0.35 0.02 270);
          }

          .prose h3 {
            font-size: 1.5rem;
            font-weight: 600;
            line-height: 1.35;
            margin-top: 1.5rem;
            margin-bottom: 0.75rem;
            font-family: 'Space Grotesk', sans-serif;
            color: oklch(0.4 0.02 270);
          }

          .prose ul,
          .prose ol {
            margin: 1.75rem 0;
            padding-left: 2.25rem;
          }

          .prose li {
            margin: 0.75rem 0;
            line-height: 1.8;
          }

          .prose li::marker {
            color: oklch(0.65 0.22 180);
            font-weight: 600;
          }

          .prose blockquote {
            margin: 2.5rem 0;
            padding: 1.5rem 2rem;
            border-left: 5px solid oklch(0.45 0.2 285);
            background: oklch(0.97 0.008 280);
            border-radius: 0 1rem 1rem 0;
            font-style: italic;
            color: oklch(0.4 0.02 270);
            box-shadow: 0 2px 8px oklch(0 0 0 / 0.04);
          }

          .prose pre {
            margin: 2.5rem 0;
            padding: 1.75rem;
            background: oklch(0.95 0.01 275);
            border-radius: 1rem;
            overflow-x: auto;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.9rem;
            line-height: 1.7;
            border: 1px solid oklch(0.88 0.01 275);
            box-shadow: 0 4px 12px oklch(0 0 0 / 0.05);
          }

          .prose code {
            font-family: 'Monaco', 'Menlo', monospace;
            background: oklch(0.95 0.01 275);
            padding: 0.2rem 0.5rem;
            border-radius: 0.375rem;
            font-size: 0.9em;
          }

          .prose hr {
            margin: 4rem auto;
            border: none;
            height: 4px;
            background: linear-gradient(to right, transparent, oklch(0.45 0.2 285), oklch(0.55 0.18 320), oklch(0.65 0.22 180), transparent);
            max-width: 200px;
            border-radius: 2px;
          }

          .prose .editor-link,
          .prose a:not(.reference-text) {
            color: oklch(0.45 0.2 285);
            text-decoration: underline;
            text-decoration-color: oklch(0.45 0.2 285 / 0.3);
            text-underline-offset: 3px;
            transition: all 0.2s ease;
            font-weight: 500;
          }

          .prose .editor-link:hover,
          .prose a:not(.reference-text):hover {
            color: oklch(0.35 0.25 285);
            text-decoration-color: oklch(0.35 0.25 285);
          }
          
          .prose .reference-text {
            position: relative;
            color: oklch(0.65 0.22 180);
            cursor: help;
            text-decoration: none;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            display: inline;
            background: linear-gradient(to right, oklch(0.65 0.22 180 / 0.15) 0%, oklch(0.65 0.22 180 / 0.15) 100%);
            background-size: 0% 3px;
            background-repeat: no-repeat;
            background-position: left bottom;
            padding: 3px 8px;
            margin: 0 2px;
            border-radius: 0.5rem;
            box-shadow: 0 0 0 0 oklch(0.65 0.22 180 / 0);
            font-weight: 600;
          }
          
          .prose .reference-text::before {
            content: '';
            position: absolute;
            inset: 0;
            background: oklch(0.65 0.22 180 / 0.1);
            border-radius: 0.5rem;
            opacity: 1;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            pointer-events: none;
          }
          
          .prose .reference-text:hover {
            color: oklch(0.55 0.24 180);
            background-size: 100% 3px;
            box-shadow: 
              0 0 0 0 oklch(0.65 0.22 180 / 0),
              0 4px 12px oklch(0.65 0.22 180 / 0.2),
              0 12px 32px oklch(0.65 0.22 180 / 0.15);
            transform: translateY(-1px);
          }
          
          .prose .reference-text:hover::before {
            background: oklch(0.65 0.22 180 / 0.2);
          }
          
          .prose .reference-text[data-ref-url] {
            cursor: pointer;
          }
          
          .prose .reference-text[data-ref-url]:hover {
            color: oklch(0.5 0.26 180);
            box-shadow: 
              0 0 0 0 oklch(0.65 0.22 180 / 0),
              0 6px 16px oklch(0.65 0.22 180 / 0.25),
              0 16px 48px oklch(0.65 0.22 180 / 0.2);
            transform: translateY(-2px);
          }
          
          .prose .reference-text[data-ref-url]:hover::before {
            background: oklch(0.65 0.22 180 / 0.25);
          }
        `}</style>
      </>
    )
  }

  if (selectedPost) {
    return (
      <motion.div 
        className="min-h-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
        <motion.header 
          className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
            <button 
              onClick={() => setSelectedPost(null)}
              className="text-2xl font-bold tracking-tight hover:text-primary transition-all duration-300 active:scale-95 flex items-center gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <Article size={20} weight="bold" className="text-primary-foreground" />
              </div>
              Inkwell
            </button>
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-xl hover:bg-muted/80 transition-all duration-200 active:scale-95">
                    <DotsThree size={24} weight="bold" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[160px] rounded-xl">
                  <DropdownMenuItem onClick={() => handleEdit(selectedPost)} className="cursor-pointer rounded-lg">
                    <PencilSimple className="mr-2" size={18} />
                    Edit story
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setDeleteId(selectedPost.id)}
                    className="text-destructive cursor-pointer rounded-lg"
                  >
                    <Trash className="mr-2" size={18} />
                    Delete story
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </motion.header>

        <div className="max-w-[1600px] mx-auto px-8 py-20 flex gap-12">
          <AnimatePresence>
            {tocItems.length > 0 && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="hidden lg:block sticky top-32 h-fit w-[280px] flex-shrink-0"
              >
                <div className="bg-card/60 backdrop-blur-sm border border-border/60 rounded-2xl shadow-lg p-6">
                  <h4 className="font-semibold text-sm mb-4 text-muted-foreground uppercase tracking-wide">Table of Contents</h4>
                  <div className="space-y-1">
                    {tocItems.map((item, index) => (
                      <motion.button
                        key={item.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.05, duration: 0.3 }}
                        onClick={() => {
                          const element = document.getElementById(item.id)
                          if (element) {
                            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                          }
                        }}
                        className={cn(
                          "w-full text-left text-sm py-2.5 px-3 rounded-lg hover:bg-muted/80 transition-all duration-200 truncate",
                          item.level === 1 && "font-semibold text-foreground",
                          item.level === 2 && "pl-5 text-muted-foreground font-medium",
                          item.level === 3 && "pl-8 text-muted-foreground text-xs"
                        )}
                      >
                        {item.text}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          <article className="flex-1 max-w-[800px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.h1 
                className="text-[48px] leading-[1.15] font-bold tracking-tight mb-8 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                {selectedPost.title}
              </motion.h1>
              
              <motion.div 
                className="flex items-center gap-4 mb-12"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center ring-2 ring-border/60">
                  <User size={28} weight="fill" className="text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="text-base font-semibold">You</span>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{formatDate(selectedPost.updatedAt)}</span>
                    <span>·</span>
                    <span>{selectedPost.readTime} min read</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
              >
                <div className="h-1 w-32 bg-gradient-to-r from-primary via-secondary to-accent rounded-full mb-12" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <RenderContent 
                  html={selectedPost.content} 
                  references={selectedPost.references || []} 
                  font={selectedPost.font}
                  fontSize={selectedPost.fontSize}
                  textColor={selectedPost.textColor}
                />
              </motion.div>
            </motion.div>
          </article>
        </div>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent className="rounded-3xl border-2">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-2xl">Delete story?</AlertDialogTitle>
              <AlertDialogDescription className="text-base">
                Deletion is not reversible, and the story will be completely deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && handleDelete(deleteId)}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </motion.div>
    )
  }

  if (isWriting) {
    return (
      <motion.div 
        className="min-h-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
        <motion.header 
          className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm"
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
            <button 
              onClick={handleCancel}
              className="text-2xl font-bold tracking-tight hover:text-primary transition-all duration-300 active:scale-95 flex items-center gap-2"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <Article size={20} weight="bold" className="text-primary-foreground" />
              </div>
              Inkwell
            </button>
            <div className="flex items-center gap-3">
              <Button 
                onClick={handlePublish}
                disabled={!currentTitle.trim() || !currentContent.trim()}
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl px-6 shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 disabled:opacity-50 font-semibold"
                size="default"
              >
                Publish
              </Button>
            </div>
          </div>
        </motion.header>

        <div className="max-w-[1400px] mx-auto px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <Input
                value={currentTitle}
                onChange={(e) => setCurrentTitle(e.target.value)}
                placeholder="Give your story a title..."
                className="text-[48px] leading-[1.15] font-bold tracking-tight border-0 focus-visible:ring-0 px-0 h-auto py-3 placeholder:text-muted-foreground/40 transition-all duration-200 bg-transparent"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <RichTextEditor
                value={currentContent}
                onChange={setCurrentContent}
                placeholder="Tell your story..."
                references={currentReferences}
                onReferencesChange={setCurrentReferences}
                selectedFont={currentFont}
                onFontChange={setCurrentFont}
                fontSize={currentFontSize}
                onFontSizeChange={setCurrentFontSize}
                textColor={currentTextColor}
                onTextColorChange={setCurrentTextColor}
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div 
      className="min-h-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <ReferenceTooltipProvider />
      <Toaster position="top-center" />
      
      <motion.header 
        className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <Article size={20} weight="bold" className="text-primary-foreground" />
            </div>
            Inkwell
          </h1>
          <Button 
            onClick={() => setIsWriting(true)}
            className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl gap-2 shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 font-semibold"
            size="default"
          >
            <Plus size={20} weight="bold" />
            Write
          </Button>
        </div>
      </motion.header>

      <main className="max-w-[1600px] mx-auto px-8 py-20">
        {!posts || posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-center py-32"
          >
            <motion.div 
              className="flex justify-center mb-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="p-12 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl shadow-xl">
                <Article size={96} weight="duotone" className="text-primary" />
              </div>
            </motion.div>
            <motion.h2 
              className="text-5xl font-bold mb-6 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              Start Your Writing Journey
            </motion.h2>
            <motion.p 
              className="text-xl text-muted-foreground mb-12 max-w-xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              Share your stories, ideas, and expertise with the world. Create compelling content that resonates.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <Button
                onClick={() => setIsWriting(true)}
                className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl px-10 py-7 text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 active:scale-95 font-semibold"
              >
                <Plus className="mr-2" size={24} weight="bold" />
                Create Your First Story
              </Button>
            </motion.div>
          </motion.div>
        ) : (
          <div className="max-w-[1400px] mx-auto">
            <motion.div 
              className="mb-16"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">Your Stories</h2>
              <p className="text-muted-foreground text-xl">Manage and explore your published content</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <AnimatePresence mode="popLayout">
                {(posts || []).map((post, index) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -10 }}
                    transition={{ 
                      duration: 0.4, 
                      ease: [0.16, 1, 0.3, 1],
                      delay: index * 0.05
                    }}
                    layout
                    className="group cursor-pointer"
                    onClick={() => setSelectedPost(post)}
                  >
                    <div className="h-full p-8 bg-card/60 backdrop-blur-sm border border-border/60 rounded-2xl hover:shadow-2xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
                      <div className="flex flex-col h-full">
                        <motion.div 
                          className="flex items-center gap-3 mb-5"
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + index * 0.05, duration: 0.3 }}
                        >
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center ring-2 ring-border/60">
                            <User size={16} weight="fill" className="text-primary" />
                          </div>
                          <span className="text-sm font-semibold">You</span>
                        </motion.div>
                        
                        <h3 className="text-2xl font-bold mb-4 group-hover:text-primary transition-all duration-300 line-clamp-2 min-h-[3.5rem]">
                          {post.title}
                        </h3>
                        
                        <p className="text-base text-muted-foreground mb-6 line-clamp-3 leading-relaxed flex-grow">
                          {getExcerpt(post.content, 180)}
                        </p>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-border/40">
                          <div className="flex items-center gap-3 text-sm text-muted-foreground font-medium">
                            <span>{formatDate(post.updatedAt)}</span>
                            <span>·</span>
                            <span>{post.readTime} min</span>
                          </div>
                          
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <Button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEdit(post)
                              }}
                              variant="ghost"
                              size="sm"
                              className="h-9 px-4 rounded-xl hover:bg-primary/10 hover:text-primary transition-all duration-200 active:scale-95"
                            >
                              <PencilSimple className="mr-1.5" size={16} />
                              Edit
                            </Button>
                            
                            <Button
                              onClick={(e) => {
                                e.stopPropagation()
                                setDeleteId(post.id)
                              }}
                              variant="ghost"
                              size="sm"
                              className="h-9 px-4 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 transition-all duration-200 active:scale-95"
                            >
                              <Trash className="mr-1.5" size={16} />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl border-2">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">Delete story?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Deletion is not reversible, and the story will be completely deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  )
}

export default App
