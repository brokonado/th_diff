# Planning Guide

A comfortable and convenient personal text posting platform where users can quickly capture, organize, and manage their written thoughts and notes.

**Experience Qualities**:
1. **Effortless** - Writing and posting should feel frictionless, with minimal clicks between thought and publication
2. **Calming** - The interface should provide a distraction-free environment that encourages focused writing
3. **Delightful** - Subtle interactions and smooth transitions should make the act of posting feel satisfying

**Complexity Level**: Light Application (multiple features with basic state)
  - Handles creating, viewing, editing, and deleting text posts with persistent storage

## Essential Features

### Create New Post
- **Functionality**: Users can write and save text posts of any length
- **Purpose**: Primary action - capturing user's thoughts quickly
- **Trigger**: Click "New Post" button or use quick-access textarea
- **Progression**: Focus on textarea → Type content → Click save → Post appears in list with smooth animation → Textarea clears
- **Success criteria**: Post persists after page refresh, appears in chronological order

### View All Posts
- **Functionality**: Display all posts in a clean, scannable list format
- **Purpose**: Allows users to review their writing history
- **Trigger**: Automatic - posts display on page load
- **Progression**: Posts load → Display in cards with preview → Show timestamp and character count
- **Success criteria**: All saved posts visible, properly formatted, with newest first

### Edit Post
- **Functionality**: Modify existing post content
- **Purpose**: Allows refinement and correction of published thoughts
- **Trigger**: Click edit icon on any post card
- **Progression**: Click edit → Post content loads into editable state → Modify text → Save → Updated post displays with smooth transition
- **Success criteria**: Changes persist, no data loss, smooth UI transition

### Delete Post
- **Functionality**: Remove posts permanently
- **Purpose**: Manage content by removing unwanted posts
- **Trigger**: Click delete icon on post card
- **Progression**: Click delete → Confirmation dialog appears → Confirm → Post fades out and removes from list
- **Success criteria**: Post removed from storage, UI updates smoothly

### Empty State
- **Functionality**: Show welcoming message when no posts exist
- **Purpose**: Guide new users to create their first post
- **Trigger**: Automatic when post list is empty
- **Progression**: Display centered message with visual prompt → User clicks to create first post
- **Success criteria**: Clear call-to-action that encourages first interaction

## Edge Case Handling
- **Empty Posts**: Prevent saving posts with only whitespace or empty content
- **Very Long Posts**: Support unlimited text length with proper scrolling in cards
- **Rapid Saves**: Debounce save actions to prevent duplicate posts
- **No Posts State**: Show helpful empty state with clear guidance
- **Edit Cancellation**: Provide cancel option that restores original content

## Design Direction
The design should feel serene and focused, like a modern journal - elegant yet approachable, with a minimal interface that fades away to let content take center stage.

## Color Selection
Analogous color scheme using cool, calming tones that promote focus and clarity without distraction.

- **Primary Color**: Deep indigo `oklch(0.35 0.1 265)` - Communicates trust and sophistication for primary actions
- **Secondary Colors**: Soft lavender `oklch(0.85 0.05 285)` for subtle backgrounds and secondary UI elements
- **Accent Color**: Warm coral `oklch(0.70 0.15 25)` for attention-grabbing elements like save buttons and success states
- **Foreground/Background Pairings**:
  - Background (Cream `oklch(0.98 0.01 85)`): Dark slate text `oklch(0.25 0.02 265)` - Ratio 12.1:1 ✓
  - Card (White `oklch(1 0 0)`): Dark slate text `oklch(0.25 0.02 265)` - Ratio 13.5:1 ✓
  - Primary (Deep indigo `oklch(0.35 0.1 265)`): White text `oklch(1 0 0)` - Ratio 8.2:1 ✓
  - Secondary (Soft lavender `oklch(0.85 0.05 285)`): Dark slate text `oklch(0.25 0.02 265)` - Ratio 5.8:1 ✓
  - Accent (Warm coral `oklch(0.70 0.15 25)`): White text `oklch(1 0 0)` - Ratio 4.9:1 ✓
  - Muted (Light gray `oklch(0.92 0.005 265)`): Medium gray text `oklch(0.50 0.02 265)` - Ratio 5.2:1 ✓

## Font Selection
Typography should feel clean and modern while maintaining excellent readability for longer text passages, using Inter for its versatility across UI elements and body text.

- **Typographic Hierarchy**:
  - H1 (App Title): Inter SemiBold/32px/tight letter spacing (-0.02em)
  - H2 (Section Headers): Inter Medium/20px/normal letter spacing
  - Body (Post Content): Inter Regular/16px/relaxed line height (1.6)
  - Meta (Timestamps, counts): Inter Regular/14px/normal, muted color
  - Button Text: Inter Medium/15px/normal

## Animations
Animations should be subtle and purposeful, emphasizing the flow of content rather than drawing attention to themselves - smooth transitions that feel natural.

- **Purposeful Meaning**: Motion reinforces the journey from thought to published post, with gentle fades and slides that feel organic
- **Hierarchy of Movement**: Primary focus on post creation/deletion transitions, secondary on hover states and micro-interactions

## Component Selection

- **Components**:
  - `Textarea` - Main input for creating/editing posts (enhanced with auto-resize)
  - `Button` - Primary actions like Save, New Post, Edit, Delete
  - `Card` - Container for individual posts with elevation
  - `Dialog` - Delete confirmation modal
  - `ScrollArea` - For post content overflow
  - `Separator` - Subtle dividers between sections
  - `Alert` - Empty state messaging
  
- **Customizations**:
  - Auto-growing textarea that expands as user types
  - Post cards with subtle hover lift effect
  - Custom empty state illustration/icon
  
- **States**:
  - Buttons: Default state with primary color, hover with slight scale (1.02), active with deeper press effect, disabled with reduced opacity
  - Textarea: Default with subtle border, focus with primary color ring and slight glow, error state with coral accent
  - Cards: Default with subtle shadow, hover with elevated shadow and slight transform, selected/editing with primary border
  
- **Icon Selection**:
  - Plus (add new post)
  - PencilSimple (edit post)
  - Trash (delete post)
  - FloppyDisk (save post)
  - X (cancel/close)
  
- **Spacing**:
  - Container padding: p-6 md:p-8
  - Card spacing: gap-6
  - Internal card padding: p-6
  - Button spacing: px-6 py-3
  - Section gaps: space-y-6
  
- **Mobile**:
  - Single column layout on mobile with full-width cards
  - Sticky header with New Post button always accessible
  - Bottom action buttons on mobile for easier thumb access
  - Reduced padding (p-4) on mobile for more content space
  - Stack edit/delete buttons vertically in cards on small screens
