# Planning Guide

A Medium-inspired long-form writing platform that prioritizes readability, elegant typography, and distraction-free content creation with a focus on storytelling.

**Experience Qualities**:
1. **Literary** - Typography and layout should feel like reading a well-designed magazine, with generous spacing and beautiful serif fonts
2. **Immersive** - The interface should disappear when reading or writing, keeping full attention on the content
3. **Refined** - Every detail should feel polished and intentional, from animations to spacing to color choices

**Complexity Level**: Light Application (multiple features with basic state)
  - Handles creating, viewing, editing, and deleting long-form stories with full-screen reading experience

## Essential Features

### Write Story
- **Functionality**: Full-screen distraction-free writing experience with title and rich text content fields, supporting bold, italic, underline, headings, lists, quotes, code blocks, links, dividers, and reference annotations with live word/character count
- **Purpose**: Create long-form content with focus on writing, not interface, while allowing comprehensive text formatting, links, and scholarly references
- **Trigger**: Click "Write" button in header
- **Progression**: Click Write → Full-screen editor loads → Add title → Write story with formatting toolbar → Apply bold/italic/underline/headings/lists/quotes/code → Insert links → Add dividers → Add references → Monitor word count → Click Publish → Return to story list
- **Success criteria**: Clean interface, large readable text, comprehensive formatting toolbar (bold/italic/underline/H1/H2/bullet lists/numbered lists/quotes/code/links/dividers/references), real-time word count and estimated read time, references show on hover, auto-saves story with calculated read time, keyboard shortcuts work (⌘B, ⌘I, ⌘U, ⌘K)

### Read Story
- **Functionality**: Full-screen reading view with optimized typography, formatted text (bold/italic/underline/headings/lists/quotes/code/links), and interactive reference annotations
- **Purpose**: Provide immersive reading experience similar to Medium with scholarly reference support and comprehensive formatting
- **Trigger**: Click on any story from the list
- **Progression**: Click story → Full article loads → Displays title, metadata, formatted content with headings/lists/quotes/code → Hover over reference numbers to see nota benes → Click links → Can edit/delete via menu
- **Success criteria**: Content centered at optimal reading width (680px), readable font size (21px), proper line height, all formatted text renders correctly (headings, lists, quotes, code blocks, links, dividers), references appear with hover tooltips, links are clickable

### Browse Stories
- **Functionality**: Display all stories in a list format with titles, excerpts, and metadata
- **Purpose**: Allows users to navigate their published stories
- **Trigger**: Default home view or clicking Medium logo
- **Progression**: Page loads → Stories display with preview → Show title, excerpt, date, read time → Hover reveals edit/delete
- **Success criteria**: All stories visible, newest first, clean layout, smooth hover interactions

### Edit Story
- **Functionality**: Modify existing story title and formatted content with all editing capabilities including headings, lists, quotes, code, links, and references
- **Purpose**: Refine and update published stories while maintaining all formatting, links, and references
- **Trigger**: Click edit button on story card or in reading view menu
- **Progression**: Click edit → Full-screen editor loads with existing content and formatting → Modify text/formatting/references/links → Publish → Return to updated story
- **Success criteria**: Original content and all formatting loads correctly (headings, lists, quotes, code, links, dividers), references preserved, changes persist, smooth transitions

### Delete Story
- **Functionality**: Permanently remove stories
- **Purpose**: Content management and curation
- **Trigger**: Click delete button on story card or in reading view menu
- **Progression**: Click delete → Confirmation dialog → Confirm → Story removed → Returns to list or home
- **Success criteria**: Confirmation prevents accidents, removal is permanent, UI updates smoothly

### Empty State
- **Functionality**: Inspirational empty state encouraging writing
- **Purpose**: Guide new users to create first story
- **Trigger**: Automatic when no stories exist
- **Progression**: Display centered message about writing on Medium → Clear "Start writing" CTA
- **Success criteria**: Welcoming message, clear value proposition, obvious next action

## Edge Case Handling
- **Empty Stories**: Prevent publishing without both title and content
- **Very Long Stories**: Support unlimited text length with optimal reading layout
- **Rich Text Formatting**: Properly handle bold, italic, underline, headings (H1, H2), bullet lists, numbered lists, blockquotes, code blocks, links, dividers, and mixed formatting
- **References**: Support multiple reference markers with unique numbering, handle hover interactions
- **Links**: Support external links with proper target="_blank" and security attributes
- **Word/Character Count**: Live counting in editor toolbar with estimated read time
- **Read Time Calculation**: Automatically calculate based on text content (stripping HTML) at 200 words/min
- **No Stories State**: Show inspirational empty state
- **Edit Cancellation**: Clicking logo while editing cancels and returns to home
- **Navigation**: Maintain clear navigation between list, reading, and writing views
- **Keyboard Shortcuts**: Support ⌘B (bold), ⌘I (italic), ⌘U (underline), ⌘K (insert link)
- **Link Dialog**: Modal interface for inserting links with text and URL fields

## Design Direction
The design should feel like Medium - sophisticated, literary, and elegant with a strong focus on typography and readability. The interface should be minimal and refined, letting the content be the hero.

## Color Selection
Monochromatic grayscale palette with green accent, creating a clean, professional, and distraction-free reading environment inspired by Medium's design language.

- **Primary Color**: Near-black `oklch(0.172 0.009 285.88)` - Used for primary buttons and key actions, sophisticated and authoritative
- **Secondary Colors**: Very light gray `oklch(0.964 0.003 286.27)` for subtle backgrounds and muted elements
- **Accent Color**: Medium green `oklch(0.391 0.098 142.5)` for publish buttons and success states, conveys action and positivity
- **Foreground/Background Pairings**:
  - Background (White `oklch(1 0 0)`): Dark gray text `oklch(0.258 0.007 256.85)` - Ratio 14.2:1 ✓
  - Card (White `oklch(1 0 0)`): Dark gray text `oklch(0.258 0.007 256.85)` - Ratio 14.2:1 ✓
  - Primary (Near-black `oklch(0.172 0.009 285.88)`): White text `oklch(1 0 0)` - Ratio 18.5:1 ✓
  - Secondary (Light gray `oklch(0.964 0.003 286.27)`): Dark text `oklch(0.258 0.007 256.85)` - Ratio 12.8:1 ✓
  - Accent (Medium green `oklch(0.391 0.098 142.5)`): White text `oklch(1 0 0)` - Ratio 6.2:1 ✓
  - Muted (Light gray `oklch(0.964 0.003 286.27)`): Medium gray text `oklch(0.521 0.006 286.07)` - Ratio 5.4:1 ✓

## Font Selection
Typography is the cornerstone of the Medium experience - using serif fonts for content and sans-serif for UI creates a magazine-quality reading experience with optimal readability.

- **Typographic Hierarchy**:
  - Article Titles: Serif (Charter/Lora) Bold/42px/tight line height (1.2) - Literary and elegant
  - Story List Titles: Serif Bold/24px/tight line height (1.25) - Clear hierarchy
  - Article Body: Serif Regular/21px/relaxed line height (1.58) - Optimal reading size
  - UI Elements: Inter Medium/14px/normal - Clean and modern
  - Meta (Date, read time): Inter Regular/14px/muted - Subtle information
  - Input Placeholders: Serif/21-42px/muted - Consistent with content

## Animations
Animations should be refined and understated, reflecting Medium's sophisticated aesthetic - transitions should enhance the experience without calling attention to themselves.

- **Purposeful Meaning**: Motion guides users between reading, writing, and browsing modes with smooth full-screen transitions
- **Hierarchy of Movement**: Primary focus on view transitions (list ↔ reading ↔ writing), secondary on hover states revealing actions

## Component Selection

- **Components**:
  - `Input` - Large borderless input for story titles
  - `RichTextEditor` - Custom contentEditable-based editor with comprehensive formatting toolbar
  - `Button` - Rounded buttons for actions (Write, Publish, Edit, Delete, Format)
  - `AlertDialog` - Confirmation for destructive actions
  - `DropdownMenu` - Story options menu in reading view
  - `Separator` - Divider between article metadata and content, toolbar sections
  - `Tooltip` - Display reference text and button hints on hover
  - `Popover` - Interface for adding references/nota benes
  - Modal Dialog - Link insertion interface
  
- **Customizations**:
  - ContentEditable rich text editor with comprehensive formatting support
  - Sticky formatting toolbar (bold, italic, underline, H1, H2, bullet list, numbered list, quote, code, link, divider, reference buttons)
  - Live word count, character count, and estimated read time display
  - Reference markers as green highlighted text with hover tooltips
  - Borderless large text inputs that blend into the page
  - Sticky header with backdrop blur effect
  - Full-screen reading view centered at 680px max width
  - Full-screen writing view centered at 1200px max width (to accommodate sidebar)
  - Story list at 1000px max width for comfortable browsing
  - Link dialog modal for inserting hyperlinks
  
- **States**:
  - Buttons: Rounded-full style, primary/accent colors, subtle hover effects, icon-only with tooltips
  - Inputs: Borderless with focus ring removed, seamless integration
  - Story cards: Hover reveals edit/delete actions, text color changes on hover
  - Reading view: Clean single-column layout, generous line height, all formatting rendered
  - Formatting toolbar: Sticky at top of editor, organized icon buttons with separators, live stats display
  - References: Green highlighted text with background, hover shows tooltip with reference text
  - Links: Green color with underline, hover effects, open in new tab
  - Headings: Serif font, larger sizes, proper spacing
  - Lists: Proper indentation and spacing
  - Quotes: Left border accent, italic, indented
  - Code blocks: Monospace font, gray background, rounded corners
  - Dividers: Centered horizontal rule with limited width
  
- **Icon Selection**:
  - Plus (start writing)
  - PencilSimple (edit story)
  - Trash (delete story)
  - Article (empty state)
  - DotsThree (story options menu)
  - User (author avatar placeholder)
  - TextB (bold formatting)
  - TextItalic (italic formatting)
  - TextUnderline (underline formatting)
  - TextHOne (heading 1)
  - TextHTwo (heading 2)
  - ListBullets (bullet list)
  - ListNumbers (numbered list)
  - Quotes (blockquote)
  - Code (code block)
  - Link (insert link)
  - MinusCircle (divider)
  - Asterisk (add reference/nota bene)
  - X (close dialogs)
  
- **Spacing**:
  - Article max width: 680px (optimal reading)
  - Editor max width: 740px (comfortable writing)
  - List max width: 1000px (browsing)
  - Header height: 56px (14 tailwind units)
  - Article padding: py-12 (generous vertical space)
  - Line height: 1.58 for body text (Medium standard)
  
- **Mobile**:
  - Same layout principles apply, narrower max widths adapt naturally
  - Sticky header remains accessible
  - Reading and writing remain full-screen focused
  - Touch-friendly button sizes
  - Responsive padding reduces on smaller screens
