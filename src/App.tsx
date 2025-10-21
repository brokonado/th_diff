import { useState, useEffect } from 'react'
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
}

function App() {
  const [posts, setPosts] = useKV<Post[]>('medium-posts', [])
  const [currentTitle, setCurrentTitle] = useState('')
  const [currentContent, setCurrentContent] = useState('')
  const [currentReferences, setCurrentReferences] = useState<Reference[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isWriting, setIsWriting] = useState(false)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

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
                references: currentReferences 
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
      }
      setPosts((currentPosts) => [newPost, ...(currentPosts || [])])
      toast.success('Story published')
    }

    setCurrentTitle('')
    setCurrentContent('')
    setCurrentReferences([])
    setEditingId(null)
    setIsWriting(false)
  }

  const handleEdit = (post: Post) => {
    setCurrentTitle(post.title)
    setCurrentContent(post.content)
    setCurrentReferences(post.references || [])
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

  const RenderContent = ({ html, references }: { html: string; references: Reference[] }) => {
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
      <div 
        className="prose prose-lg max-w-none text-[21px] leading-[1.58] font-serif text-foreground/90"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  if (selectedPost) {
    return (
      <div className="min-h-screen bg-background">
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
        <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/60 transition-all duration-300">
          <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
            <button 
              onClick={() => setSelectedPost(null)}
              className="text-2xl font-serif font-semibold tracking-tight hover:text-foreground/70 transition-all duration-300"
            >
              Medium
            </button>
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted/80 transition-all duration-200">
                    <DotsThree size={24} weight="bold" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[160px]">
                  <DropdownMenuItem onClick={() => handleEdit(selectedPost)} className="cursor-pointer">
                    <PencilSimple className="mr-2" size={18} />
                    Edit story
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setDeleteId(selectedPost.id)}
                    className="text-destructive cursor-pointer"
                  >
                    <Trash className="mr-2" size={18} />
                    Delete story
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <article className="max-w-[680px] mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[42px] leading-[1.2] font-bold tracking-tight mb-6 font-serif">
              {selectedPost.title}
            </h1>
            
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center ring-1 ring-border/40">
                <User size={24} weight="fill" className="text-muted-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">You</span>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatDate(selectedPost.updatedAt)}</span>
                  <span>·</span>
                  <span>{selectedPost.readTime} min read</span>
                </div>
              </div>
            </div>

            <Separator className="mb-10 bg-border/60" />

            <RenderContent html={selectedPost.content} references={selectedPost.references || []} />
          </motion.div>
        </article>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete story?</AlertDialogTitle>
              <AlertDialogDescription>
                Deletion is not reversible, and the story will be completely deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && handleDelete(deleteId)}
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-full"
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
      <div className="min-h-screen bg-background">
        <ReferenceTooltipProvider />
        <Toaster position="top-center" />
        
        <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/60 transition-all duration-300">
          <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
            <button 
              onClick={handleCancel}
              className="text-2xl font-serif font-semibold tracking-tight hover:text-foreground/70 transition-all duration-300"
            >
              Medium
            </button>
            <div className="flex items-center gap-3">
              <Button 
                onClick={handlePublish}
                disabled={!currentTitle.trim() || !currentContent.trim()}
                className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full px-5 shadow-sm hover:shadow-md transition-all duration-200"
                size="sm"
              >
                Publish
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-[1200px] mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <Input
              value={currentTitle}
              onChange={(e) => setCurrentTitle(e.target.value)}
              placeholder="Title"
              className="text-[42px] leading-[1.2] font-bold tracking-tight border-0 focus-visible:ring-0 px-0 h-auto py-2 placeholder:text-muted-foreground/40 font-serif transition-all duration-200"
            />
            
            <RichTextEditor
              value={currentContent}
              onChange={setCurrentContent}
              placeholder="Tell your story..."
              references={currentReferences}
              onReferencesChange={setCurrentReferences}
            />
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <ReferenceTooltipProvider />
      <Toaster position="top-center" />
      
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/60 transition-all duration-300">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-serif font-semibold tracking-tight">
            Medium
          </h1>
          <Button 
            onClick={() => setIsWriting(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full gap-2 shadow-sm hover:shadow-md transition-all duration-200"
            size="sm"
          >
            <Plus size={18} weight="bold" />
            Write
          </Button>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-16">
        {!posts || posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-center py-24"
          >
            <div className="flex justify-center mb-8">
              <div className="p-10 bg-muted/30 rounded-full">
                <Article size={80} weight="duotone" className="text-muted-foreground" />
              </div>
            </div>
            <h2 className="text-4xl font-serif font-semibold mb-5">
              Write and publish on Medium
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed">
              Share your thinking, your expertise, and your stories to the people who follow you.
            </p>
            <Button
              onClick={() => setIsWriting(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-8 py-6 text-base shadow-md hover:shadow-lg transition-all duration-300"
            >
              <Plus className="mr-2" size={20} weight="bold" />
              Start writing
            </Button>
          </motion.div>
        ) : (
          <div className="max-w-[1000px] mx-auto">
            <div className="mb-12">
              <h2 className="text-4xl font-serif font-semibold mb-3">Your stories</h2>
              <p className="text-muted-foreground text-lg">Manage your published stories</p>
            </div>

            <div className="space-y-10">
              <AnimatePresence mode="popLayout">
                {(posts || []).map((post) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    layout
                    className="group cursor-pointer"
                    onClick={() => setSelectedPost(post)}
                  >
                    <div className="flex gap-8 pb-10 border-b border-border/60 hover:border-border transition-all duration-300">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center ring-1 ring-border/40">
                            <User size={14} weight="fill" className="text-muted-foreground" />
                          </div>
                          <span className="text-sm font-medium">You</span>
                        </div>
                        
                        <h3 className="text-2xl font-bold font-serif mb-3 group-hover:text-foreground/70 transition-all duration-300 line-clamp-2">
                          {post.title}
                        </h3>
                        
                        <p className="text-base text-muted-foreground mb-5 line-clamp-2 leading-relaxed">
                          {getExcerpt(post.content)}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>{formatDate(post.updatedAt)}</span>
                            <span>·</span>
                            <span>{post.readTime} min read</span>
                          </div>
                          
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <Button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEdit(post)
                              }}
                              variant="ghost"
                              size="sm"
                              className="h-9 px-4 rounded-full hover:bg-muted/80 transition-all duration-200"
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
                              className="h-9 px-4 rounded-full text-destructive hover:text-destructive hover:bg-destructive/10 transition-all duration-200"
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
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete story?</AlertDialogTitle>
            <AlertDialogDescription>
              Deletion is not reversible, and the story will be completely deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-full"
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
