# Netlify Migration Guide

This document outlines the steps to complete the migration from Replit to Netlify and get StackJack running in production.

## Prerequisites

- [Netlify CLI](https://docs.netlify.com/cli/get-started/) installed (`npm install -g netlify-cli`)
- A Netlify account
- Access to your Supabase project dashboard

## Environment Variables

You need to configure the following environment variables in Netlify:

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `SUPABASE_URL` | Your Supabase project URL | `https://abc123xyz.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anonymous/public key | `eyJhbGciOiJIUzI1NiIs...` |
| `JWT_SECRET` | Secret for signing game tokens (generate a secure random string) | `your-64-char-random-secret` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` (auto-set by Netlify) |
| `URL` | Base URL for magic links | Auto-detected by Netlify |

## Setup Steps

### 1. Link to Netlify

```bash
# Login to Netlify
netlify login

# Initialize/link the site
netlify init
# Or link to existing site:
netlify link
```

### 2. Configure Environment Variables

Using the Netlify CLI:

```bash
# Set required variables
netlify env:set SUPABASE_URL "https://your-project.supabase.co"
netlify env:set SUPABASE_ANON_KEY "your-anon-key-here"
netlify env:set JWT_SECRET "$(openssl rand -hex 32)"
```

Or via the Netlify Dashboard:
1. Go to Site Settings → Environment Variables
2. Add each variable with its value
3. Save changes

### 3. Update Supabase Configuration

In your Supabase dashboard:

1. Go to **Authentication → URL Configuration**
2. Update the **Site URL** to your Netlify domain (e.g., `https://stackjack.netlify.app`)
3. Add your Netlify domain to **Redirect URLs**: `https://your-site.netlify.app/claim`
4. If using a custom domain, add that as well

### 4. Deploy

```bash
# Build and deploy
netlify deploy --prod

# Or for preview deploy first:
netlify deploy
```

### 5. Verify Deployment

After deployment, test these endpoints:

```bash
# Health check
curl https://your-site.netlify.app/api/health
# Should return: {"status":"ok"}

# Leaderboard (if Supabase is configured)
curl https://your-site.netlify.app/api/scores/leaderboard
```

## Local Development

To run locally with Netlify Functions:

```bash
# Install dependencies
npm install

# Start Netlify dev server
npm run dev
# This runs: netlify dev
```

The app will be available at `http://localhost:8888`

## Architecture Changes

### Before (Replit)
- Express.js server handling API routes
- Replit Auth for authentication
- Server-side session management

### After (Netlify)
- Static frontend served from CDN
- Netlify Functions for serverless API
- Supabase Magic Links for authentication
- Stateless JWT tokens for game sessions

## API Endpoints

All API endpoints remain the same from the client's perspective:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/game/start` | GET | Get new game token |
| `/api/scores/submit` | POST | Submit score for claiming |
| `/api/scores/leaderboard` | GET | Get today's leaderboard |
| `/api/scores/claim` | POST | Claim a submitted score |
| `/api/scores/my-scores` | GET | Get user's claimed scores |

## Files Changed

### Removed (Replit-specific)
- `replit.md` - Replit documentation
- `server/` - Express server (replaced by Netlify Functions)
- `server/replitAuth.ts` - Replit authentication
- Replit Vite plugins

### Added (Netlify-specific)
- `netlify.toml` - Netlify configuration
- `netlify/functions/` - Serverless function handlers
  - `health.ts` - Health check endpoint
  - `game/start.ts` - Game token generation
  - `scores/submit.ts` - Score submission
  - `scores/leaderboard.ts` - Leaderboard fetching
  - `scores/claim.ts` - Score claiming
  - `scores/my-scores.ts` - User's score history
  - `lib/jwt.ts` - JWT utilities
  - `lib/supabase.ts` - Supabase client

### Modified
- `package.json` - Removed Express/Replit deps, added Netlify deps
- `vite.config.ts` - Removed Replit plugins

## Troubleshooting

### Functions returning 500 errors
- Check Netlify function logs in the dashboard
- Verify environment variables are set correctly
- Ensure Supabase credentials are valid

### Magic links not working
- Verify `URL` environment variable or Netlify auto-detection
- Check Supabase redirect URL configuration
- Ensure the `/claim` route exists in your SPA

### CORS issues
- Netlify handles CORS automatically for functions
- If issues persist, check the `[[headers]]` section in `netlify.toml`

### Build failures
- Ensure Node.js version matches (18.x recommended)
- Check for TypeScript errors: `npm run check`
- Review build logs in Netlify dashboard

## Custom Domain Setup

1. Add custom domain in Netlify Dashboard → Domain Settings
2. Update Supabase authentication redirect URLs
3. Update any hardcoded URLs in your code (search for `stackjack.superfun.games`)

The magic link URL in `scores/submit.ts` uses `process.env.URL` which Netlify sets automatically, so it should work with custom domains.

## Security Notes

- `JWT_SECRET` must be set consistently across all function invocations
- Never commit secrets to version control
- Use Netlify's environment variable encryption for sensitive data
- The serverless architecture means tokens can't be tracked in-memory for single-use enforcement (documented limitation)
