# StackJack - Mobile Blackjack Game

## Overview

StackJack is a cutesy mobile-first blackjack game built with React, TypeScript, and Express.js. The game features a neo-brutalist design with chunky elements, bold colors, and smooth animations. Players start with 10 chips and aim to build their stack as high as possible through strategic blackjack gameplay. The application includes progressive betting mechanics with a "wager power" system that increases every 4 hands, allowing players to bet larger amounts as they progress.

## Recent Changes

### October 2025 - Insurance Countdown Enhancement
- **Dramatic 3-2-1 Countdown**: Added suspenseful countdown timer after insurance decision
  - After player accepts or declines insurance, shows "3...", "2...", "1..." countdown
  - Dealer hole card is only revealed if dealer has blackjack
  - If no blackjack, hole card stays hidden and play continues normally
  - Total countdown duration: 2.6 seconds for optimal dramatic effect

### October 2025 - Escalating Blackjack Payouts
- **Progressive Blackjack Bonuses**: Blackjack payouts increase as players accumulate wins during a game session
  - 1st and 2nd blackjacks: Standard 3:2 payout (2.5x total)
  - 3rd and subsequent blackjacks: Enhanced 3:1 payout (4x total)
  - Counter tracks blackjack wins throughout game session
  - Automatically resets when chip stack depletes or game is manually reset
  - Documented in claude.md house rules file

### October 2025 - Triple After Blackjack
- **Triple Down Mechanic**: Win a blackjack to unlock special triple betting on next hand
  - Replaces Double button when available
  - Requires 2x current bet in chips (places 3x total)
  - Available for exactly one hand after blackjack win
  - Automatically falls back to Double if insufficient chips
  - Bonus clears after any action or split

### October 2025 - JWT Security for Score Submission
- **Single-Use Game Tokens**: Implemented JWT-based security system to prevent bogus score submissions
  - Server issues signed tokens at game start with unique sessionId, startTime, and gameSeed
  - Tokens expire after 1 hour and require minimum 30 seconds of gameplay before score submission
  - Single-use enforcement with immediate token reservation to prevent race conditions
  - In-memory tracking with automatic cleanup of old tokens (3+ hours)
  - Token validation includes signature verification, expiration check, and age validation
  - Rollback mechanism releases tokens on validation failures or database errors
  - Frontend useGameToken hook manages token lifecycle and integration with score submission
  - Comprehensive unit tests with 18 test cases covering security scenarios

### October 2025 - Odometer Animation Enhancement
- **Chip Stack Odometer Effect**: Implemented smooth rollover odometer animation for chip stack changes using react-odometerjs library
  - Digits animate smoothly in both up/down directions when winning or losing chips
  - Custom CSS styling ensures odometer inherits neo-brutalist font-weight and colors
  - Applied to both live chip stack display and high score dialog final chips
  - Consistent sizing with no layout jank during animations

### December 2024 - Major Blackjack Gameplay Improvements
- **Auto-Win at 21**: Players automatically win when hitting exactly 21 without needing to Stand (house rule for instant gratification)
- **Surrender Removal**: Completely removed Surrender option from UI and game logic for streamlined gameplay
- **Enhanced Split Logic**: Updated canSplit to allow splitting any 10-value cards (10, J, Q, K) even if ranks don't match exactly
- **Insurance Modal**: Replaced insurance action button with modal overlay that appears when dealer shows Ace, with proper decline handling
- **Sound Effects Integration**: Added audio feedback for key game outcomes:
  - `player-21.mp3`: Plays when hitting exactly 21 for auto-win
  - `player-win.mp3`: Plays when player wins (including blackjack)
  - `dealer-win.mp3`: Plays when dealer wins
- **Image Preloading**: Implemented chip image caching system for instant loading between hands with enhanced locked chip designs

### September 2025 - Card Visual Feedback Enhancements
- **Delayed Bust Borders**: Red borders on player cards now appear only AFTER all card animations complete, preventing immediate visual feedback that could interrupt the smooth dealing experience
- **Consistent Bust Styling**: Card borders use theme's `destructive` color (darker red) to exactly match the bust pill color for visual consistency
- **Game Phase Handling**: Intelligent timing logic that adapts to different game phases (playing, ended, dealer) with appropriate delays for optimal user experience

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React hooks with custom game logic hook (`useBlackjackGame`)
- **UI Components**: Radix UI primitives with shadcn/ui components for consistent, accessible interface elements
- **Styling**: Tailwind CSS with custom design tokens following neo-brutalist principles
- **Animations**: Framer Motion for smooth card dealing animations and UI transitions
- **Data Fetching**: TanStack Query for server state management

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Build System**: ESBuild for production bundling
- **Development**: TSX for TypeScript execution in development
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Zod schemas for runtime validation and type inference
- **Tables**: Users table for authentication, game_scores table for leaderboard functionality
- **Session Storage**: Database-backed sessions for user state persistence

### Game Logic Architecture
- **Game Engine**: Custom blackjack engine with pure functions for game rules
- **State Management**: Centralized game state with phases (betting, dealing, playing, dealer, ended)
- **Card System**: Type-safe card representations with suit, rank, value, and visibility properties
- **Hand Evaluation**: Automatic soft/hard ace handling and blackjack detection
- **Progressive Betting**: Wager power system that increases betting limits based on hands played

### Design System
- **Theme**: Neo-brutalist design with chunky borders, drop shadows, and bold typography
- **Typography**: Inter font family with varying weights (400-800) for hierarchy
- **Colors**: Warm color palette with peach/coral primary, dark blue-gray secondary
- **Layout**: Mobile-first responsive design with generous touch targets
- **Components**: Reusable card displays, betting interfaces, action buttons, and game statistics

## External Dependencies

### UI and Styling
- **@radix-ui/react-***: Complete set of accessible UI primitives for dropdowns, dialogs, tooltips, and form components
- **@mui/material** and **@mui/icons-material**: Material Design components and icons
- **@emotion/react** and **@emotion/styled**: CSS-in-JS styling solution
- **tailwindcss**: Utility-first CSS framework with custom configuration
- **class-variance-authority** and **clsx**: Utilities for conditional CSS classes
- **framer-motion**: Animation library for smooth transitions and card dealing effects

### Database and Backend
- **@neondatabase/serverless**: Serverless PostgreSQL database client
- **drizzle-orm** and **drizzle-kit**: Type-safe ORM with migration tools
- **connect-pg-simple**: PostgreSQL session store for Express
- **express**: Web application framework with JSON parsing middleware

### Development Tools
- **vite**: Fast build tool with React plugin and development server
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tools
- **typescript**: Static type checking with strict mode enabled
- **tsx**: TypeScript execution engine for development

### Validation and Forms
- **zod**: Schema validation library for runtime type checking
- **@hookform/resolvers**: React Hook Form integration with Zod validators
- **react-hook-form**: Form handling with validation support

### State Management
- **@tanstack/react-query**: Server state management with caching and synchronization
- **wouter**: Lightweight routing library for single-page applications