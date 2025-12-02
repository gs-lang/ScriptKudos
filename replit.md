# ScriptKudos - Screenplay Review Platform

## Overview

ScriptKudos is a screenplay review platform where writers earn kudos to unlock script visibility by reviewing other writers' work. The platform uses a fair review system where every writer must contribute to the community before gaining visibility for their own work.

## Core Mechanics

### Writer Flow
1. **Pay to Upload**: Writers pay $75 via Stripe to unlock the ability to upload a screenplay
2. **Upload Script**: After payment, writers upload their screenplay and receive 50 kudos to distribute. Script enters "pending_review" status
3. **Distribute Kudos**: Writers distribute all 50 kudos to other scripts (2-10 kudos per review). Can give all 50 to one amazing script or spread across many. Cannot review own scripts
4. **Activation**: Once a writer distributes all 50 kudos (reaching 0 remaining), their oldest pending script becomes active and visible to the community
5. **Recognition**: Active scripts can receive kudos from other writers, building reputation
6. **Kudos-to-Cash**: Kudos can be exchanged 1:1 for dollars at any time via the Wallet page
7. **Multiple Scripts**: Writers can upload multiple scripts. Each script requires its own $75 payment + distributing 50 kudos to activate

### Access Control
- **Writers Only**: Only users who have paid $75 and uploaded a screenplay can read and review other scripts
- **No Pay-to-Read**: Casual readers cannot purchase access - you must be a contributing writer to read scripts

## Technical Stack

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components
- Tailwind CSS for styling
- Uppy for file uploads

### Backend
- Express.js server
- PostgreSQL database (Neon-backed)
- Drizzle ORM
- Traditional email/password authentication with bcrypt
- Object Storage for script files
- Session management with connect-pg-simple

### Key Integrations
- **Authentication**: Email/password auth with bcrypt (12 salt rounds), session-based auth stored in PostgreSQL
- **Object Storage**: Stores uploaded screenplay files
- **PostgreSQL**: Persists all application data

## Database Schema

### Users
- Stores: id, email, passwordHash, firstName, lastName, profileImageUrl
- Password hashed with bcrypt (12 salt rounds)

### Scripts
- id, userId, title, genre, logline, filePath
- status (pending_review, active)
- totalKudosReceived, readCount, createdAt

### Reviews
- id, reviewerId, scriptId, kudosGiven
- reviewText (optional), createdAt

### UserStats
- userId, kudosToDistribute, reviewsCompleted
- scriptsUploaded, totalKudosReceived, kudosCashedOut

### PayoutRequests
- id, userId, kudosAmount, dollarAmount
- status (pending, completed, failed), stripePayoutId
- createdAt, processedAt

### UploadPayments
- id, userId, stripeSessionId, stripePaymentIntentId
- amount (in cents), status (pending, completed, failed)
- used (0 or 1), createdAt, completedAt

### Sessions
- Stores session data for authenticated users
- Uses connect-pg-simple for PostgreSQL session storage

## User Flows

### New User Journey
1. Land on marketing page
2. Click "Get Started" → Navigate to signup page
3. Fill in email, password, first name, last name → Create account
4. Redirected to dashboard (empty state)
5. Go to Upload → Pay $75 via Stripe checkout
6. After payment verification, upload screenplay
7. Receive 50 kudos to distribute
8. Click "Review Scripts" → Get randomly assigned a script to review
9. Read assigned script and distribute kudos (2-10 per review)
10. After review, automatically get next random script assigned
11. Once all 50 kudos distributed, script becomes active and visible

### Returning User Journey
1. Login → Dashboard with comprehensive performance metrics
2. View top stats bar: Total Scripts, Active, Reviews Received, Total Kudos, Available Balance, Cashed Out
3. See uploaded scripts with detailed performance cards (kudos, reviews, avg rating, earnings)
4. Filter scripts by status: All, Active, Pending tabs
5. View recent reviews with reviewer names and feedback
6. Track earnings summary and cash out when ready
7. Continue reviewing if pending, or browse for new scripts
8. Upload additional scripts (requires $100 payment each)

## Pages

- **Landing** (`/`): Marketing page for logged-out users
- **Login** (`/login`): Email/password login form
- **Signup** (`/signup`): Registration form with email, password, first name, last name
- **Dashboard** (`/`): Home for logged-in users with comprehensive script performance metrics, earnings tracking, tabbed script filtering (All/Active/Pending), recent reviews, and quick action links
- **Upload** (`/upload`): Script upload form with file uploader
- **Review** (`/review`): Random script assignment page for kudos distribution
- **Browse** (`/browse`): Grid of active scripts with search, genre filters, and sorting (legacy, for direct access)
- **Read** (`/read/:id`): Script reader with iframe viewer and review panel (writers only)
- **Wallet** (`/wallet`): Cash out earned kudos at $1 per kudos with payout history
- **Leaderboard** (`/leaderboard`): Trending scripts and top writers rankings
- **Manager** (`/manager`): Admin dashboard showing user signups and kudos distribution activity

## Design Guidelines

- Primary font: Inter (UI), Courier New (script content)
- Color scheme: Black and gold theme
  - Light mode: Warm cream backgrounds with rich gold (#C4930C) accents
  - Dark mode: Pure black backgrounds with bright gold (#D4A20A) accents
- Component library: Shadcn UI with custom styling
- Spacing: Consistent 6-8px padding on cards/components
- Status badges: Gray for pending, Green for active
- Kudos display: Prominent gold styling with Award icon
- Logo: Custom typewriter/dollar sign logo on all pages as clickable home button

## Environment Variables

### Development (Auto-configured)
- DATABASE_URL
- SESSION_SECRET
- DEFAULT_OBJECT_STORAGE_BUCKET_ID
- PUBLIC_OBJECT_SEARCH_PATHS
- PRIVATE_OBJECT_DIR


## Recent Changes

- 2024-11-24: Initial project setup with complete schema and frontend
- All MVP features implemented: auth, upload, review, browse, dashboard
- 2024-11-24: Added Stripe kudos-to-cash integration with transactional cashout flow
- 2024-11-24: Enhanced review system with visible review text and feedback display
- 2024-11-24: Improved script reader with iframe viewer, open in new tab, and download buttons
- 2024-11-24: Added leaderboard page with trending scripts and top writers rankings
- 2024-11-24: Added search functionality for scripts by title, genre, logline, or writer name
- 2024-11-24: Added $100 upload payment requirement with Stripe checkout integration
  - Uses transactional flow to prevent double-spending or race conditions
  - Payment verification validates session ownership before marking complete
  - Script creation atomically consumes payment and updates stats
- 2024-11-29: Removed pay-to-read feature - Writers only access
  - Only users who have uploaded a screenplay can read and review scripts
  - Removed kudos purchase functionality from Wallet page
  - Removed paywall and tip functionality from Read page
  - Simplified access control: writers can read all active scripts
- 2024-11-25: Replaced Replit Auth with traditional email/password authentication
  - Uses bcrypt with 12 salt rounds for secure password hashing
  - Session regeneration on login/register to prevent session fixation
  - Added /login and /signup pages with form validation
  - Updated storage interface with getUserByEmail and createUser methods
- 2024-11-25: Updated site color palette to black and gold
  - Light mode: Warm cream backgrounds with rich gold accents
  - Dark mode: Pure black backgrounds with bright gold accents
  - Updated all pages and components to use new color scheme
- 2024-11-25: Added custom typewriter/dollar sign logo
  - Logo appears on all pages (landing, login, signup, 404, authenticated pages)
  - Clickable home button that navigates to home/landing page
- 2024-11-26: Added Hollywood premiere theme throughout the site
  - Hero section with Hollywood premiere background image (red carpet, spotlights)
  - Hollywood-inspired logo with Oscar statuette and film elements
  - "Premiere" language for script activation (scripts "premiere" not "go live")
  - Dashboard uses Hollywood terms: Productions, Reviews, Kudos, Royalties
  - Red carpet aesthetic with spotlight effects
- 2024-11-26: Implemented random script assignment for balanced review distribution
  - Added `/review` page that assigns random scripts to reviewers
  - Scripts weighted by lowest read count for balanced exposure
  - Added `readCount` field to scripts table for tracking
  - Created 8 seed scripts for platform launch
  - Replaced Browse navigation with Review in header/dashboard
  - After reviewing, users automatically get next random script
- 2024-12-02: Added social media sharing prompts after script upload
  - Dialog with Twitter, LinkedIn, Facebook share buttons
  - Pre-filled share text with script title, genre, and hashtags
- 2024-12-02: Added Manager Dashboard at `/manager`
  - Shows all user signups with registration timestamps
  - Displays all kudos distribution activity with reviewer/script/amount details
  - Summary stats: Total Users, Active Writers, Total Reviews, Kudos Given

## User Preferences

- Design approach: Hollywood premiere theme with modern icon aesthetics
- Typography: Reading-optimized for long-form script content
- Color scheme: Black and gold (cinema elegance)
- Minimal animations: Only purposeful interactions
- No mock data: All features use real backend integration
