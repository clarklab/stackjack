# StackJack

A mobile-first blackjack game with daily play mechanics, leaderboards, and custom house rules.

## Project Overview

StackJack is a React-based blackjack game deployed on Netlify with serverless functions for the API backend. It uses Supabase for authentication (magic links) and game score storage.

## Architecture

```
stackjack/
├── client/                    # React frontend (Vite)
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom hooks (useBlackjackGame, useSound, etc.)
│   │   ├── lib/               # Utilities (blackjackEngine, gameStorage)
│   │   └── pages/             # Route pages
│   └── public/                # Static assets
├── netlify/
│   └── functions/             # Netlify serverless functions
│       ├── lib/               # Shared utilities (jwt, supabase)
│       ├── game/              # Game-related endpoints
│       └── scores/            # Score-related endpoints
├── shared/                    # Shared schemas (Drizzle/Zod)
├── attached_assets/           # Game assets (images, sounds)
└── tests/                     # Test files
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **UI Components**: Radix UI (shadcn/ui), Framer Motion
- **Backend**: Netlify Functions (serverless)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Magic Links
- **Styling**: Tailwind CSS with custom animations

## Key Files

| File | Purpose |
|------|---------|
| `netlify.toml` | Netlify build and redirect configuration |
| `client/src/hooks/useBlackjackGame.ts` | Core game state and logic |
| `client/src/lib/blackjackEngine.ts` | Pure function game calculations |
| `netlify/functions/scores/submit.ts` | Score submission with JWT validation |
| `supabase-schema.sql` | Database schema for Supabase |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/game/start` | GET | Generate game session JWT |
| `/api/scores/submit` | POST | Submit score (requires game token + email) |
| `/api/scores/leaderboard` | GET | Get today's + yesterday's top scores |
| `/api/scores/claim` | POST | Claim score with Supabase auth token |
| `/api/scores/my-scores` | GET | Get user's score history |

## Environment Variables

Required for deployment:

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |
| `JWT_SECRET` | Secret for game token signing |

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Netlify dev server (localhost:8888)
npm run build        # Build frontend for production
npm run check        # TypeScript type checking
```

## Daily Play Mechanics

- Players get one score submission per email per day
- Leaderboard resets at 10 PM CST
- Scores must be "claimed" via email magic link to appear on leaderboard
- Unclaimed scores show as "Unclaimed" on the leaderboard

## Game Flow

1. Player starts game → Frontend requests JWT from `/api/game/start`
2. Player plays blackjack (all logic runs client-side)
3. Game ends → Player submits score with email + JWT to `/api/scores/submit`
4. Server validates JWT (minimum 30s gameplay), saves score, sends magic link
5. Player clicks magic link → Redirected to `/claim` page
6. Player enters display name → Score is claimed and appears on leaderboard

---

# House Rules

Custom rules that deviate from standard blackjack:

## 1. Auto-Win at 21
When a player hits exactly 21, they automatically win without needing to Stand.
- Triggers on any hand reaching exactly 21 after hitting
- Pays 1:1 (2x total return)
- Hand resolves immediately

## 2. Triple After Blackjack
After winning with a blackjack, the next hand unlocks a "Triple" action.
- Allows tripling bet instead of doubling
- Available for exactly one hand after blackjack
- Requires 2x current bet in chip stack
- Consumed after any action

## 3. Escalating Blackjack Payouts
Blackjack payouts increase with consecutive wins:
- **1st-2nd Blackjack**: 3:2 payout (2.5x total)
- **3rd+ Blackjacks**: 3:1 payout (4x total)
- Counter resets on game over or manual reset

## 4. Enhanced Split Logic
Can split any two 10-value cards regardless of rank.
- Standard: Split matching ranks (8-8, Q-Q)
- Enhanced: Split mixed 10-values (10-J, Q-K)

## 5. No Surrender
Surrender option is removed for streamlined gameplay.

## Standard Rules Preserved
- Dealer hits on soft 17
- Insurance pays 2:1
- Double down on any first two cards
- Dealer peeks for blackjack

---

# Design System

## Visual Style
- Neo-brutalist design with chunky elements
- Warm peach/coral color palette
- Inter font family (400-800 weights)
- Mobile-first responsive layout

## Animations
- Card dealing (0.5s ease-out)
- Card flipping (0.6s ease-in-out)
- Chip stacking (0.3s ease-out)
- Win pulse effect

## Key Colors
- Primary: Warm peach/coral
- Background: Off-white with subtle texture
- Accents: Bold black borders and shadows
