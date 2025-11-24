# ScriptShare - Screenplay Review Platform

## Overview

ScriptShare is a screenplay review platform where writers earn kudos to unlock script visibility by reviewing other writers' work. The platform uses a fair review system where every writer must contribute to the community before gaining visibility for their own work.

## Core Mechanics

1. **Upload Script**: Writers upload their screenplay and receive 50 kudos to distribute. Script enters "pending_review" status
2. **Review Scripts**: Writers must review exactly 5 other scripts and distribute all 50 kudos (1-10 kudos per review). Cannot review own scripts
3. **Activation**: Once a writer completes 5 reviews AND distributes all 50 kudos (reaching 0 remaining), their oldest pending script becomes active and visible to the community. Review counter resets for next script
4. **Recognition**: Active scripts can receive kudos from other writers, building reputation
5. **Multiple Scripts**: Writers can upload multiple scripts. Each script requires its own set of 5 reviews + 50 kudos to activate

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
- Replit Auth for authentication
- Object Storage for script files
- Session management with connect-pg-simple

### Key Integrations
- **Replit Auth**: Handles user authentication with OpenID Connect
- **Object Storage**: Stores uploaded screenplay files
- **PostgreSQL**: Persists all application data

## Database Schema

### Users
- Managed by Replit Auth
- Stores: id, email, firstName, lastName, profileImageUrl

### Scripts
- id, userId, title, genre, logline, filePath
- status (pending_review, active)
- totalKudosReceived, createdAt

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

### Sessions
- Required for Replit Auth session management

## User Flows

### New User Journey
1. Land on marketing page
2. Click "Get Started" → Replit Auth login
3. Redirected to dashboard (empty state)
4. Upload first script → Receive 50 kudos
5. Browse available scripts
6. Read and review 5 scripts (distribute 50 kudos)
7. Script becomes active and visible to community

### Returning User Journey
1. Login → Dashboard
2. View stats: kudos to distribute, reviews completed, kudos received
3. See uploaded scripts with status badges
4. Continue reviewing if pending, or browse for new scripts
5. Upload additional scripts (each grants 50 new kudos)

## Pages

- **Landing** (`/`): Marketing page for logged-out users
- **Dashboard** (`/`): Home for logged-in users with stats and script overview
- **Upload** (`/upload`): Script upload form with file uploader
- **Browse** (`/browse`): Grid of active scripts with search, genre filters, and sorting
- **Read** (`/read/:id`): Script reader with iframe viewer, review panel, and kudos distribution
- **Wallet** (`/wallet`): Kudos-to-cash conversion at $1 per kudos with payout history
- **Leaderboard** (`/leaderboard`): Trending scripts and top writers rankings

## Design Guidelines

- Primary font: Inter (UI), Courier New (script content)
- Color scheme: Purple primary (#8B5CF6), neutral grays
- Component library: Shadcn UI with custom styling
- Spacing: Consistent 6-8px padding on cards/components
- Status badges: Gray for pending, Green for active
- Kudos display: Prominent with Award icon

## Environment Variables

### Development (Auto-configured)
- DATABASE_URL
- SESSION_SECRET
- DEFAULT_OBJECT_STORAGE_BUCKET_ID
- PUBLIC_OBJECT_SEARCH_PATHS
- PRIVATE_OBJECT_DIR

### Auth (Runtime-provided)
- REPL_ID
- ISSUER_URL (can be overridden for testing)

## Recent Changes

- 2024-11-24: Initial project setup with complete schema and frontend
- All MVP features implemented: auth, upload, review, browse, dashboard
- 2024-11-24: Added Stripe kudos-to-cash integration with transactional cashout flow
- 2024-11-24: Enhanced review system with visible review text and feedback display
- 2024-11-24: Improved script reader with iframe viewer, open in new tab, and download buttons
- 2024-11-24: Added leaderboard page with trending scripts and top writers rankings
- 2024-11-24: Added search functionality for scripts by title, genre, logline, or writer name

## User Preferences

- Design approach: Clean, productivity-focused with Material Design inspiration
- Typography: Reading-optimized for long-form script content
- Minimal animations: Only purposeful interactions
- No mock data: All features use real backend integration
