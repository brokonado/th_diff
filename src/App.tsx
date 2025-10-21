import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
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
import { Toaster } from '@/components/ui/sonner'
import { Plus, PencilSimple, Trash, FloppyDisk, X, Note } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'

interface Post {
  id: string
  content: string
  createdAt: number
  updatedAt: number
}

function App() {
  const [posts, setPosts] = useKV<Post[]>('text-posts', [])
  const [currentContent, setCurrentContent] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleSave = () => {
    const trimmedContent = currentContent.trim()
    
    if (!trimmedContent) {
      toast.error('Please write something before saving')
      return
    }

    if (editingId) {
      setPosts((currentPosts) =>
        (currentPosts || []).map((post) =>
          post.id === editingId
            ? { ...post, content: trimmedContent, updatedAt: Date.now() }
            : post
        )
      )
      toast.success('Post updated')
    } else {
      const newPost: Post = {
        id: Date.now().toString(),
        content: trimmedContent,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      setPosts((currentPosts) => [newPost, ...(currentPosts || [])])
      toast.success('Post saved')
    }

    setCurrentContent('')
    setEditingId(null)
  }

  const handleEdit = (post: Post) => {
    setCurrentContent(post.content)
    setEditingId(post.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = (id: string) => {
    setPosts((currentPosts) => (currentPosts || []).filter((post) => post.id !== id))
    setDeleteId(null)
    toast.success('Post deleted')
  }

  const handleCancel = () => {
    setCurrentContent('')
    setEditingId(null)
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      })
    } else if (diffInHours < 168) {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit'
      })
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      })
    }
  }

  const getCharCount = (text: string) => {
    return text.length
  }

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-12">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 md:mb-12"
        >
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight">
            TextPost
          </h1>
          <p className="text-muted-foreground mt-2">Your personal writing space</p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 mb-8 shadow-lg border-2 transition-all duration-300 hover:shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-foreground">
                  {editingId ? 'Edit Post' : 'New Post'}
                </h2>
                {currentContent && (
                  <span className="text-sm text-muted-foreground">
                    {getCharCount(currentContent)} characters
                  </span>
                )}
              </div>
              
              <Textarea
                id="post-content"
                value={currentContent}
                onChange={(e) => setCurrentContent(e.target.value)}
                placeholder="What's on your mind?"
                className="min-h-[150px] resize-none text-base leading-relaxed focus:ring-2 focus:ring-primary/20"
                rows={6}
              />
              
              <div className="flex gap-3 flex-wrap">
                <Button
                  onClick={handleSave}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  disabled={!currentContent.trim()}
                >
                  <FloppyDisk className="mr-2" />
                  {editingId ? 'Update' : 'Save Post'}
                </Button>
                
                {editingId && (
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <X className="mr-2" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        <Separator className="my-8" />

        {!posts || posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center py-16"
          >
            <div className="flex justify-center mb-6">
              <div className="p-6 bg-secondary/30 rounded-full">
                <Note size={64} weight="duotone" className="text-primary" />
              </div>
            </div>
            <h3 className="text-2xl font-medium text-foreground mb-3">
              No posts yet
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Start writing to capture your thoughts, ideas, and reflections.
              Your posts will appear here.
            </p>
            <Button
              onClick={() => document.getElementById('post-content')?.focus()}
              className="bg-accent hover:bg-accent/90 text-accent-foreground transition-all duration-200 hover:scale-[1.02]"
            >
              <Plus className="mr-2" />
              Write Your First Post
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-xl font-medium text-foreground">Your Posts</h2>
            
            <AnimatePresence mode="popLayout">
              {(posts || []).map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, height: 0 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <Card className="p-6 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <div className="space-y-4">
                      <ScrollArea className="max-h-[300px]">
                        <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap break-words">
                          {post.content}
                        </p>
                      </ScrollArea>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-border">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-muted-foreground">
                            {formatDate(post.updatedAt)}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {getCharCount(post.content)} characters
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleEdit(post)}
                            variant="outline"
                            size="sm"
                            className="transition-all duration-200 hover:scale-[1.05] hover:bg-secondary"
                          >
                            <PencilSimple className="mr-1" />
                            Edit
                          </Button>
                          
                          <Button
                            onClick={() => setDeleteId(post.id)}
                            variant="outline"
                            size="sm"
                            className="transition-all duration-200 hover:scale-[1.05] hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                          >
                            <Trash className="mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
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
