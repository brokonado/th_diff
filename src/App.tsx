import { useState, memo, useCallback, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Plus, PencilSimple, Trash, Article, DotsThree, User, ListMagnifyingGlass, Lock, SignOut } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { RichTextEditor } from '@/components/RichTextEditor'
import { ReferenceTooltipProvider } from '@/components/ReferenceTooltip'

interface TocItem {
  id: string
  text: string
  level: number
}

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
  const [tocItems, setTocItems] = useState<TocItem[]>([])
  const [showToc, setShowToc] = useState(false)
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [githubUsername, setGithubUsername] = useState('')
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)

  // Your allowed GitHub usernames (add your GitHub username here!)
  const ALLOWED_USERS = ['brokonado'] // Add your GitHub username(s) here

  // Check authentication on mount
  useEffect(() => {
    const authUser = localStorage.getItem('texthaven-auth-user')
    if (authUser && ALLOWED_USERS.includes(authUser)) {
      setIsAuthenticated(true)
      setGithubUsername(authUser)
    }
  }, [])

  // Verify GitHub username by checking if the user exists
  const handleAuth = useCallback(async () => {
    if (!githubUsername.trim()) {
      toast.error('Please enter a GitHub username')
      return
    }

    setIsVerifying(true)

    try {
      // Verify the GitHub user exists
      const response = await fetch(`https://api.github.com/users/${githubUsername.trim()}`)
      
      if (!response.ok) {
        toast.error('GitHub user not found')
        setIsVerifying(false)
        return
      }

      const userData = await response.json()
      
      // Check if this user is in the allowed list
      if (ALLOWED_USERS.includes(userData.login)) {
        setIsAuthenticated(true)
        localStorage.setItem('texthaven-auth-user', userData.login)
        setShowAuthDialog(false)
        toast.success(`Welcome, ${userData.login}!`)
      } else {
        toast.error('You are not authorized to access this site')
      }
    } catch (error) {
      toast.error('Failed to verify GitHub user')
      console.error(error)
    } finally {
      setIsVerifying(false)
    }
  }, [githubUsername])

  // Handle logout
  const handleLogout = useCallback(() => {
    setIsAuthenticated(false)
    localStorage.removeItem('texthaven-auth-user')
    setIsWriting(false)
    setSelectedPost(null)
    setGithubUsername('')
    toast.success('Logged out')
  }, [])

  const calculateReadTime = (text: string): number => {
    const wordsPerMinute = 200
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = text
    const wordCount = (tempDiv.textContent || '').trim().split(/\s+/).length
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute))
  }

  const extractTableOfContents = useCallback((html: string): TocItem[] => {
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = html
    const headings = tempDiv.querySelectorAll('h1, h2, h3')
    
    return Array.from(headings).map((heading, index) => {
      const level = parseInt(heading.tagName.substring(1))
      const text = heading.textContent || ''
      const id = `heading-${index}`
      heading.id = id
      
      return { id, text, level }
    })
  }, [])

  useEffect(() => {
    if (selectedPost) {
      const toc = extractTableOfContents(selectedPost.content)
      setTocItems(toc)
      setShowToc(toc.length > 0)
    }
  }, [selectedPost, extractTableOfContents])

  const handlePublish = useCallback(() => {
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
  }, [currentTitle, currentContent, currentReferences, currentFont, currentFontSize, currentTextColor, editingId, setPosts])

  const handleEdit = useCallback((post: Post) => {
    setCurrentTitle(post.title)
    setCurrentContent(post.content)
    setCurrentReferences(post.references || [])
    setCurrentFont(post.font || 'crimson')
    setCurrentFontSize(post.fontSize || 21)
    setCurrentTextColor(post.textColor || 'default')
    setEditingId(post.id)
    setIsWriting(true)
    setSelectedPost(null)
  }, [])

  const handleDelete = useCallback((id: string) => {
    setPosts((currentPosts) => (currentPosts || []).filter((post) => post.id !== id))
    setDeleteId(null)
    setSelectedPost(null)
    toast.success('Story deleted')
  }, [setPosts])

  const handleCancel = useCallback(() => {
    setCurrentTitle('')
    setCurrentContent('')
    setCurrentReferences([])
    setCurrentFont('crimson')
    setCurrentFontSize(21)
    setCurrentTextColor('default')
    setEditingId(null)
    setIsWriting(false)
  }, [])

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

  const RenderContent = memo(({ html, font, fontSize, textColor }: { html: string; font?: string; fontSize?: number; textColor?: string }) => {
    useEffect(() => {
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = html
      const headings = tempDiv.querySelectorAll('h1, h2, h3')
      
      headings.forEach((heading, index) => {
        heading.id = `heading-${index}`
      })
      
      const contentElement = document.querySelector('[data-article-content]')
      if (contentElement) {
        contentElement.innerHTML = tempDiv.innerHTML
      }
    }, [html])

    return (
      <>
        <div 
          data-article-content
          dangerouslySetInnerHTML={{ __html: html }}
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
            scroll-margin-top: 6rem;
          }

          .prose h2 {
            font-size: 2rem;
            font-weight: 600;
            line-height: 1.25;
            margin-top: 2rem;
            margin-bottom: 1rem;
            font-family: 'Space Grotesk', sans-serif;
            color: oklch(0.35 0.02 270);
            scroll-margin-top: 6rem;
          }

          .prose h3 {
            font-size: 1.5rem;
            font-weight: 600;
            line-height: 1.35;
            margin-top: 1.5rem;
            margin-bottom: 0.75rem;
            font-family: 'Space Grotesk', sans-serif;
            color: oklch(0.4 0.02 270);
            scroll-margin-top: 6rem;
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
  })

  if (selectedPost) {
    return (
      <div className="min-h-screen">
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
        <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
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
              {tocItems.length > 0 && (
                <Button
                  onClick={() => setShowToc(!showToc)}
                  variant="ghost"
                  size="icon"
                  className="rounded-xl hover:bg-muted/80 transition-all duration-200 active:scale-95"
                >
                  <ListMagnifyingGlass size={24} weight={showToc ? "fill" : "regular"} />
                </Button>
              )}
              {isAuthenticated && (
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
              )}
            </div>
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto px-8 py-20">
          <div className="flex gap-8 items-start">
            {showToc && tocItems.length > 0 && (
              <aside className="sticky top-32 w-64 shrink-0">
                <div className="bg-card/60 backdrop-blur-sm border border-border/60 rounded-xl p-6 shadow-lg">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Contents</h3>
                  <nav>
                    <ul className="space-y-2">
                      {tocItems.map((item) => (
                        <li
                          key={item.id}
                          style={{ paddingLeft: `${(item.level - 1) * 1}rem` }}
                        >
                          <a
                            href={`#${item.id}`}
                            onClick={(e) => {
                              e.preventDefault()
                              const element = document.getElementById(item.id)
                              if (element) {
                                element.scrollIntoView({ behavior: 'smooth', block: 'start' })
                              }
                            }}
                            className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200 line-clamp-2 block"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </aside>
            )}
            
            <article className="flex-1 max-w-[680px]">
              <div>
                <h1 className="text-[48px] leading-[1.15] font-bold tracking-tight mb-8 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
                  {selectedPost.title}
                </h1>
                
                <div className="flex items-center gap-4 mb-12">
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
                </div>

                <div style={{ transformOrigin: 'left' }}>
                  <div className="h-1 w-32 bg-gradient-to-r from-primary via-secondary to-accent rounded-full mb-12" />
                </div>

                <div>
                  <RenderContent 
                    html={selectedPost.content} 
                    font={selectedPost.font}
                    fontSize={selectedPost.fontSize}
                    textColor={selectedPost.textColor}
                  />
                </div>
              </div>
            </article>
          </div>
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
      </div>
    )
  }

  if (isWriting) {
    return (
      <div className="min-h-screen">
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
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
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all duration-200 active:scale-95"
              title="Logout"
            >
              <SignOut size={20} weight="bold" />
            </Button>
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
      </header>        <main className="w-full">
          <div className="container mx-auto" style={{ maxWidth: '800px', paddingLeft: '24px', paddingRight: '24px', paddingTop: '80px', paddingBottom: '80px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div>
                <textarea
                  value={currentTitle}
                  onChange={(e) => setCurrentTitle(e.target.value)}
                  placeholder="Give your story a title..."
                  rows={1}
                  style={{
                    fontSize: '36px',
                    lineHeight: '1.1',
                    fontWeight: '700',
                    resize: 'none',
                    overflow: 'hidden',
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    padding: '0',
                    margin: '0',
                    fontFamily: 'inherit'
                  }}
                  className="placeholder:text-muted-foreground/40 transition-all duration-200"
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement
                    target.style.height = 'auto'
                    target.style.height = target.scrollHeight + 'px'
                  }}
                />
              </div>
              
              <div>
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
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <ReferenceTooltipProvider />
      <Toaster position="top-center" />
      
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border/40 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <Article size={20} weight="bold" className="text-primary-foreground" />
            </div>
            Inkwell
          </h1>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Button 
                  onClick={() => setIsWriting(true)}
                  className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl gap-2 shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 font-semibold"
                  size="default"
                >
                  <Plus size={20} weight="bold" />
                  Write
                </Button>
                <Button 
                  onClick={handleLogout}
                  variant="ghost"
                  size="icon"
                  className="rounded-xl hover:bg-destructive/10 hover:text-destructive transition-all duration-200 active:scale-95"
                  title="Logout"
                >
                  <SignOut size={20} weight="bold" />
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => setShowAuthDialog(true)}
                variant="outline"
                className="rounded-xl gap-2 transition-all duration-200 active:scale-95 font-semibold"
                size="default"
              >
                <Lock size={18} weight="bold" />
                Admin Login
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-20">
        {!posts || posts.length === 0 ? (
          <div className="text-center py-32">
            <div className="flex justify-center mb-10">
              <div className="p-12 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl shadow-xl">
                <Article size={96} weight="duotone" className="text-primary" />
              </div>
            </div>
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
              Start Your Writing Journey
            </h2>
            <p className="text-xl text-muted-foreground mb-12 max-w-xl mx-auto leading-relaxed">
              Share your stories, ideas, and expertise with the world. Create compelling content that resonates.
            </p>
            {isAuthenticated && (
              <div>
                <Button
                  onClick={() => setIsWriting(true)}
                  className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl px-10 py-7 text-lg shadow-2xl hover:shadow-3xl transition-all duration-300 active:scale-95 font-semibold"
                >
                  <Plus className="mr-2" size={24} weight="bold" />
                  Create Your First Story
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[1400px] mx-auto">
            <div className="mb-16">
              <h2 className="text-5xl font-bold mb-4 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">Your Stories</h2>
              <p className="text-muted-foreground text-xl">Manage and explore your published content</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <AnimatePresence mode="popLayout">
                {(posts || []).map((post, index) => (
                  <motion.article
                    key={post.id}
                    layout="preserve-aspect"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -10 }}
                    transition={{ 
                      duration: 0.3, 
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="group cursor-pointer"
                    onClick={() => setSelectedPost(post)}
                  >
                    <div className="h-full p-8 bg-card/60 backdrop-blur-sm border border-border/60 rounded-2xl hover:shadow-2xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1">
                      <div className="flex flex-col h-full">
                        <div className="flex items-center gap-3 mb-5">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center ring-2 ring-border/60">
                            <User size={16} weight="fill" className="text-primary" />
                          </div>
                          <span className="text-sm font-semibold">You</span>
                        </div>
                        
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
                          
                          {isAuthenticated && (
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
                          )}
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

      <AlertDialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <AlertDialogContent className="rounded-3xl border-2">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl flex items-center gap-2">
              <Lock size={24} weight="bold" className="text-primary" />
              GitHub Authentication
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Enter your GitHub username to verify you're an authorized admin.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Input
              type="text"
              placeholder="Enter GitHub username"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isVerifying && handleAuth()}
              className="rounded-xl"
              autoFocus
              disabled={isVerifying}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel 
              className="rounded-xl"
              onClick={() => {
                setGithubUsername('')
                setShowAuthDialog(false)
              }}
              disabled={isVerifying}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleAuth}
              disabled={isVerifying}
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-primary-foreground rounded-xl"
            >
              {isVerifying ? 'Verifying...' : 'Login'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
    </div>
  )
}

export default App
