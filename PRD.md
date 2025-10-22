# Planning Guide

A modern long-form writing platform with vibrant, contemporary aesthetics that prioritizes creativity, self-expression, and engaging content creation with bold visual design.

**Experience Qualities**:
1. **Contemporary** - Modern design with gradient accents, rounded corners, and vibrant colors that feel fresh and energetic
2. **Creative** - The interface should inspire and energize writers with colorful elements and playful design touches
3. **Polished** - Every detail should feel premium and intentional, from smooth animations to balanced spacing to thoughtful color harmony

**Complexity Level**: Light Application (multiple features with basic state)
  - Handles creating, viewing, editing, and deleting long-form stories with full-screen reading experience

## Essential Features

### Write Story
- **Functionality**: Full-screen distraction-free writing experience with title and rich text content fields, supporting bold, italic, underline, strikethrough, highlight, headings (H1, H2, H3), lists (bullet & numbered), text alignment (left, center, right), indentation, quotes, code blocks, links, dividers, and reference annotations with live word/character count, undo/redo capabilities, font family selection, font size adjustment, and text color options
- **Purpose**: Create long-form content with focus on writing, not interface, while allowing comprehensive text formatting, links, and scholarly references with complete editorial control
- **Trigger**: Click "Write" button in header
- **Progression**: Click Write → Full-screen editor loads → Select font family, font size, and text color → Add title → Write story with formatting toolbar → Apply bold/italic/underline/strikethrough/highlight → Insert headings (H1/H2/H3) → Apply text alignment and indentation → Create bullet/numbered lists → Insert links → Add quotes and code blocks → Add dividers → Add references → Monitor word count and read time → Use undo/redo → Toggle table of contents → Click Publish → Return to story list
- **Success criteria**: Clean interface, large readable text, comprehensive formatting toolbar (undo/redo, font selection, font size, text color, bold/italic/underline/strikethrough/highlight, H1/H2/H3, bullet/numbered lists, text alignment, indent/outdent, quotes/code/links/dividers/references), real-time word count, character count, and estimated read time, references show on hover, auto-saves story with calculated read time, keyboard shortcuts work (⌘B, ⌘I, ⌘U, ⌘K, ⌘Z, ⌘⇧Z, ⌘A), table of contents generated from headings

### Read Story
- **Functionality**: Full-screen reading view with optimized typography, formatted text (bold/italic/underline/strikethrough/highlight/headings/lists/quotes/code/links/text alignment), interactive reference annotations, and optional table of contents sidebar
- **Purpose**: Provide immersive reading experience similar to Medium with scholarly reference support, comprehensive formatting display, and easy navigation via table of contents
- **Trigger**: Click on any story from the list
- **Progression**: Click story → Full article loads → Displays title, metadata, formatted content with headings (H1/H2/H3), lists, quotes, code, alignment, and styling → Toggle table of contents button in header → TOC sidebar appears with hierarchical heading list → Click TOC items to jump to sections → Hover over reference numbers to see nota benes → Click links → Can edit/delete via menu
- **Success criteria**: Content centered at optimal reading width (680px), readable font size (configurable), proper line height, all formatted text renders correctly (headings, lists, quotes, code blocks, links, dividers, strikethrough, highlight, alignment), references appear with hover tooltips, links are clickable, font family and colors preserved, table of contents auto-generated from headings with smooth scroll navigation, TOC toggle button only shows when headings exist

### Browse Stories
- **Functionality**: Display all stories in a list format with titles, excerpts, and metadata
- **Purpose**: Allows users to navigate their published stories
- **Trigger**: Default home view or clicking Medium logo
- **Progression**: Page loads → Stories display with preview → Show title, excerpt, date, read time → Hover reveals edit/delete
- **Success criteria**: All stories visible, newest first, clean layout, smooth hover interactions

### Edit Story
- **Functionality**: Modify existing story title and formatted content with all editing capabilities including headings (H1, H2, H3), lists, quotes, code, links, references, text alignment, indentation, strikethrough, highlight, font selection, font size, and text color
- **Purpose**: Refine and update published stories while maintaining all formatting, links, references, and styling preferences
- **Trigger**: Click edit button on story card or in reading view menu
- **Progression**: Click edit → Full-screen editor loads with existing content, formatting, and style preferences → Modify text/formatting/references/links/styles → Use undo/redo → Toggle table of contents → Publish → Return to updated story
- **Success criteria**: Original content and all formatting loads correctly (headings, lists, quotes, code, links, dividers, alignment, strikethrough, highlight), font family, font size, and text color preserved, references preserved, changes persist, smooth transitions, undo/redo functions properly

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
- **Rich Text Formatting**: Properly handle bold, italic, underline, strikethrough, highlight, headings (H1, H2, H3), bullet lists, numbered lists, blockquotes, code blocks, links, dividers, text alignment (left, center, right), indentation, and mixed formatting
- **Font Customization**: Support 8 different font families (Crimson Pro, Lora, Merriweather, Playfair Display, Inter, Roboto, Source Serif 4, Vollkorn) with 4 font sizes (Small/16px, Medium/18px, Large/21px, Extra Large/24px)
- **Text Colors**: Support 5 text color options (Default, Muted, Primary, Secondary, Accent) with proper contrast ratios
- **References**: Support multiple reference markers with unique numbering, handle hover interactions
- **Links**: Support external links with proper target="_blank" and security attributes
- **Word/Character Count**: Live counting in editor toolbar with estimated read time
- **Read Time Calculation**: Automatically calculate based on text content (stripping HTML) at 200 words/min
- **Undo/Redo**: Full support for undo (⌘Z) and redo (⌘⇧Z or ⌘Y) with proper state tracking
- **Table of Contents**: Auto-generated from H1, H2, and H3 headings with hierarchical indentation, clickable navigation to sections
- **No Stories State**: Show inspirational empty state
- **Edit Cancellation**: Clicking logo while editing cancels and returns to home
- **Navigation**: Maintain clear navigation between list, reading, and writing views
- **Keyboard Shortcuts**: Support ⌘B (bold), ⌘I (italic), ⌘U (underline), ⌘K (insert link), ⌘Z (undo), ⌘⇧Z (redo), ⌘Y (redo), ⌘A (select all)
- **Link Dialog**: Modal interface for inserting links with text and URL fields
- **Style Persistence**: Font family, font size, and text color preferences saved per story
- **Table of Contents**: Auto-generated from H1, H2, and H3 headings in reading view, fixed sidebar position on right side, hierarchical indentation based on heading level, smooth scroll navigation to sections, toggle button only visible when headings exist, scroll offset to account for sticky header

## Design Direction
The design should feel modern and vibrant - contemporary, energetic, and creative with bold colors and gradients. The interface should be visually engaging while maintaining excellent readability.

## Color Selection
Vibrant purple-to-teal gradient palette with complementary accent colors, creating an energetic, modern, and visually engaging environment that stands out from traditional platforms.

- **Primary Color**: Rich purple `oklch(0.45 0.2 285)` - Used for primary actions and brand identity, conveys creativity and sophistication
- **Secondary Colors**: Vibrant magenta `oklch(0.55 0.18 320)` for secondary actions and gradients, adds energy and personality  
- **Accent Color**: Cyan-teal `oklch(0.65 0.22 180)` for highlights and interactive elements, provides visual contrast and freshness
- **Foreground/Background Pairings**:
  - Background (Soft lavender `oklch(0.985 0.005 270)`): Dark purple text `oklch(0.25 0.02 270)` - Ratio 15.8:1 ✓
  - Card (Off-white `oklch(0.995 0.002 280)`): Dark purple text `oklch(0.25 0.02 270)` - Ratio 17.2:1 ✓
  - Primary (Rich purple `oklch(0.45 0.2 285)`): Off-white text `oklch(0.99 0.002 280)` - Ratio 9.5:1 ✓
  - Secondary (Magenta `oklch(0.55 0.18 320)`): Off-white text `oklch(0.99 0.002 280)` - Ratio 7.1:1 ✓
  - Accent (Cyan-teal `oklch(0.65 0.22 180)`): Off-white text `oklch(0.99 0.002 280)` - Ratio 5.2:1 ✓
  - Muted (Light purple-gray `oklch(0.92 0.01 275)`): Medium purple-gray text `oklch(0.55 0.02 270)` - Ratio 5.8:1 ✓

## Font Selection
Typography combines modern sans-serif with elegant serif - Space Grotesk for UI and headings provides a contemporary, geometric feel while Crimson Pro for body content ensures excellent readability.

- **Typographic Hierarchy**:
  - Article Titles: Space Grotesk Bold/48px/tight line height (1.15) with gradient - Bold and contemporary
  - Story Card Titles: Space Grotesk Bold/24px/tight line height (1.2) - Clear modern hierarchy
  - Article Body: Crimson Pro Regular/20px/relaxed line height (1.7) - Comfortable reading experience
  - UI Elements: Space Grotesk Medium/14-16px/normal - Clean and geometric
  - Meta (Date, read time): Space Grotesk Regular/14px/muted - Subtle information display
  - Input Placeholders: Space Grotesk/48px/muted - Consistent with headings

## Animations
Animations should be smooth and purposeful, reflecting a modern, energetic aesthetic - transitions should feel fluid and delightful while maintaining performance.

- **Purposeful Meaning**: Motion guides users between reading, writing, and browsing modes with smooth transitions and playful hover effects
- **Hierarchy of Movement**: Primary focus on view transitions and card interactions, secondary on gradient shifts and scale transforms

## Component Selection

- **Components**:
  - `Input` - Large borderless input for story titles
  - `RichTextEditor` - Custom contentEditable-based editor with comprehensive formatting toolbar
  - `Button` - Rounded-xl buttons with gradient fills for primary actions
  - `AlertDialog` - Confirmation for destructive actions with rounded corners
  - `DropdownMenu` - Story options menu in reading view
  - `Separator` - Gradient dividers between sections
  - `Tooltip` - Display reference text and button hints on hover
  - `Popover` - Interface for adding references/nota benes
  - Modal Dialog - Link insertion interface
  
- **Customizations**:
  - Logo icon with gradient background (purple to magenta)
  - Gradient button fills (primary to secondary)
  - Grid layout for story cards instead of list view
  - Glassmorphic card backgrounds with backdrop blur
  - Gradient text for headings and titles
  - Gradient horizontal divider instead of separator line
  - Larger, more generous spacing throughout
  - Vibrant color accents on interactive elements
  - Rounded-xl (0.75rem) border radius throughout
  - Enhanced shadows and depth on cards
  - ContentEditable rich text editor with comprehensive formatting support
  - Sticky formatting toolbar
  - Live word count, character count, and estimated read time display
  - Reference markers as cyan highlighted text with hover tooltips
  - Borderless large text inputs
  - Sticky header with backdrop blur and shadow
  - Full-screen reading view centered at 1200px max width
  - Full-screen writing view centered at 1400px max width
  - Story grid at 1400px max width (2 columns on desktop)
  - Link dialog modal for inserting hyperlinks
  
- **States**:
  - Buttons: Rounded-xl style, gradient fills, hover opacity changes, scale transforms on click
  - Inputs: Borderless with transparent background, seamless integration
  - Story cards: Glassmorphic backgrounds, hover lifts card up, border color shifts to primary
  - Reading view: Clean single-column layout, generous line height, gradient heading text
  - Formatting toolbar: Sticky at top, organized icon buttons, live stats display
  - References: Cyan highlighted text with background, hover shows tooltip
  - Links: Purple color with underline, hover effects, open in new tab
  - Headings: H1 with gradient, H2 with solid color, proper spacing
  - Lists: Proper indentation, cyan bullet markers
  - Quotes: Purple left border, background fill, italic, shadow
  - Code blocks: Gray background with border, rounded corners, shadow
  - Dividers: Gradient horizontal rule (purple → magenta → cyan)
  
- **Icon Selection**:
  - Plus (start writing)
  - PencilSimple (edit story)
  - Trash (delete story)
  - Article (empty state and logo)
  - DotsThree (story options menu)
  - User (author avatar placeholder)
  - TextB (bold formatting)
  - TextItalic (italic formatting)
  - TextUnderline (underline formatting)
  - TextStrikethrough (strikethrough formatting)
  - Highlighter (highlight formatting)
  - TextHOne (heading 1)
  - TextHTwo (heading 2)
  - TextHThree (heading 3)
  - ListBullets (bullet list)
  - ListNumbers (numbered list)
  - TextAlignLeft (align left)
  - TextAlignCenter (align center)
  - TextAlignRight (align right)
  - TextIndent (increase indent)
  - TextOutdent (decrease indent)
  - Quotes (blockquote)
  - Code (code block)
  - Link (insert link)
  - MinusCircle (divider)
  - Asterisk (add reference/nota bene)
  - ArrowCounterClockwise (undo)
  - ArrowClockwise (redo)
  - TextAa (font selection)
  - Palette (text color)
  - ListMagnifyingGlass (table of contents)
  - X (close dialogs)
  
- **Spacing**:
  - Article max width: 1200px (wider for modern feel)
  - Editor max width: 1400px (wider workspace)
  - Grid max width: 1400px (browsing)
  - Header height: 80px (20 tailwind units - taller, more prominent)
  - Article padding: py-20 (extra generous vertical space)
  - Line height: 1.7 for body text (comfortable reading)
  - Card grid: 2 columns on desktop with 2rem gap
  
- **Mobile**:
  - Grid becomes single column on mobile
  - Sticky header remains accessible
  - Reading and writing remain full-screen focused
  - Touch-friendly button sizes
  - Responsive padding reduces on smaller screens
