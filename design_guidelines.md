# Screenplay Review Platform - Design Guidelines

## Design Approach

**Selected Approach:** Hollywood Premiere Theme with awards show glamour and cinema aesthetics

**Justification:** This is a platform for screenwriters - people creating content for Hollywood. The design evokes the excitement of movie premieres, Oscar nights, and red carpet events while maintaining functionality for reading and reviewing scripts.

**Key Design Principles:**
- Hollywood glamour with black and gold color scheme
- Cinema-inspired iconography (film reels, clapperboards, cameras, stars, trophies)
- "Premiere" language - scripts don't just "go live," they premiere
- Awards/Oscars aesthetic for recognition and kudos
- Red carpet atmosphere with spotlight effects

## Color Palette - Black & Gold

**Primary Theme:** Elegant black and gold with warm undertones

### Light Mode
- **Background:** Warm cream (#F8F6F2) - `45 20% 97%`
- **Primary (Gold):** Rich gold (#C4930C) - `45 90% 45%`
- **Cards:** Off-white with warm tint (#FEFDFB) - `45 25% 99%`
- **Borders:** Warm gray (#DED8CC) - `45 15% 85%`
- **Text:** Near black with warm tint (#1A1816) - `45 10% 8%`
- **Muted Text:** Medium warm gray (#6B6358) - `45 10% 40%`

### Dark Mode
- **Background:** Pure black (#0A0A0A) - `0 0% 4%`
- **Primary (Gold):** Bright gold (#D4A20A) - `45 90% 50%`
- **Cards:** Near black (#121212) - `0 0% 7%`
- **Borders:** Dark warm gray (#2E2A26) - `45 10% 18%`
- **Text:** Warm off-white (#F5F3EF) - `45 15% 95%`
- **Muted Text:** Medium gray (#9A9590) - `45 10% 60%`

### Accent Colors
- **Success/Positive:** Use primary gold for positive states
- **Destructive:** Red (#DC2626) - `0 84% 48%`
- **Medal Colors (Leaderboard):** Gold (#EAB308), Silver (#9CA3AF), Bronze (#D97706)

## Typography

**Font Families:**
- Primary: Inter (UI elements, navigation, metadata)
- Reading: Georgia or Courier New (script content - monospace for screenplay format)

**Hierarchy:**
- H1: text-4xl font-bold (page titles)
- H2: text-2xl font-semibold (section headers)
- H3: text-xl font-medium (card titles, script titles)
- Body: text-base (general content)
- Small: text-sm (metadata, timestamps, kudos counts)
- Script text: text-base font-mono leading-relaxed (screenplay content)

## Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12, 16, 24
- Component padding: p-6 or p-8
- Section spacing: space-y-8 or space-y-12
- Card gaps: gap-6
- Page margins: px-4 md:px-8

**Container Strategy:**
- Dashboard/Browse: max-w-7xl mx-auto
- Script reader: max-w-4xl mx-auto (optimal reading width)
- Upload forms: max-w-2xl mx-auto

## Component Library

### Navigation
- Top navigation bar with logo, dashboard link, browse scripts, upload button, user menu
- Active kudos balance displayed prominently in header (e.g., "50 kudos available")
- Progress indicator showing "X/5 reviews completed" when in review mode

### Dashboard Cards
**My Scripts Card:**
- Script title, genre tag, status badge (Pending Review / Active)
- Kudos received count with icon
- Upload date
- Review progress bar (if pending)

**Review Progress Card:**
- Large progress circle showing reviews completed (X/5)
- Remaining kudos to distribute
- "Continue Reviewing" CTA button

### Script Upload Interface
- Drag-and-drop zone with file type indicators (PDF, FDX, TXT)
- Form fields: Title, Genre dropdown, Logline (textarea), Writer name
- Upload progress indicator
- Success state showing kudos allocation confirmation

### Script Reading Interface
**Two-column layout (desktop):**
- Left: Script content in monospace, clean reading view with line numbers
- Right: Fixed sidebar with metadata, kudos distribution slider (1-10), review textarea, submit button

**Mobile:** Stacked with floating review panel

**Reading Features:**
- Page navigation for long scripts
- Bookmark/save position
- Print-friendly view option

### Browse Scripts Page
**Filter Bar:** Genre chips, sort dropdown (Most Kudos, Recent, Random)

**Script Grid:** 2-column cards (mobile: 1 column, desktop: 3 columns)
- Each card: Title, genre tag, writer name, total kudos badge, brief logline excerpt, "Read & Review" button

### Kudos Distribution Component
- Slider input (1-10 range) with live preview
- Remaining kudos counter updates in real-time
- Visual feedback when distributing kudos (subtle animation on submission)

### Status Badges
- Pending Review: Neutral gray
- Active: Success green indicator
- Kudos counts: Prominent numeric badge with gold styling

## Animations
**Minimal, purposeful only:**
- Kudos submission: Brief success checkmark animation
- Progress bar fills: Smooth transition
- Card hover: Subtle lift (translate-y-1)
- File upload: Progress bar animation

## Images

**Hero Section (Landing Page):**
Full-bleed Hollywood premiere hero image with red carpet, golden spotlights, and cinema equipment. 70vh with dark gradient overlay for text readability. Features star icons and "premiere" language.

**Hollywood Elements Throughout:**
- Star icons (filled gold) for premium/featured items
- Film/camera icons for scripts and productions
- Trophy icons for kudos and achievements
- Clapperboard icons for actions and reviews
- Sparkle effects for active/premiere status

**Logo:**
Custom Hollywood-inspired logo featuring typewriter merged with Oscar statuette and film elements, in black and gold.

## Page-Specific Layouts

### Landing Page (Marketing)
1. Hero: 60vh with background image, headline "Share Your Story, Earn Recognition", CTA "Get Started", subtitle explaining kudos system
2. How It Works: 3-step process cards (Upload → Review → Get Discovered)
3. Value Props: 2-column grid explaining fair review system and community building
4. CTA Section: Strong final call-to-action with signup prompt

### Dashboard (Authenticated)
- Welcome header with user name and kudos balance
- Two-column grid: My Scripts (left 60%), Review Progress (right 40%)
- Recent activity feed below
- Quick action buttons: Upload New Script, Browse Scripts

### Script Reader
- Clean, distraction-free reading environment
- Fixed header with back button, script title, progress indicator
- Main content area with generous line-height (leading-loose)
- Sticky review panel on desktop

This design prioritizes readability, clear progress tracking, and efficient workflows for the screenplay review economy.
