import type { Express } from "express";
import { createServer, type Server } from "http";
import { supabase, createUserClient, isSupabaseAvailable } from "./supabase";
import { generateGameToken, validateGameSession, verifyGameToken } from "./jwt";

// Track used game session tokens (in-memory, single-use enforcement)
const usedTokens = new Map<string, { usedAt: number }>();

// Clean up old tokens periodically (older than 3 hours)
setInterval(() => {
  const threeHoursAgo = Date.now() - (3 * 60 * 60 * 1000);
  for (const [sessionId, data] of usedTokens.entries()) {
    if (data.usedAt < threeHoursAgo) {
      usedTokens.delete(sessionId);
    }
  }
}, 30 * 60 * 1000); // Run cleanup every 30 minutes

// Helper to get today's date string
function getTodayDateString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

// Helper to get current daily period (resets at 10pm CST)
function getCurrentDailyPeriod(): string {
  const now = new Date();
  // Convert to CST (UTC-6)
  const cstOffset = -6 * 60; // CST is UTC-6
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const cstTime = new Date(utc + (cstOffset * 60000));
  
  // If it's before 10 PM CST, use today's date, otherwise use tomorrow's date
  if (cstTime.getHours() < 22) {
    return cstTime.toISOString().split('T')[0]; // YYYY-MM-DD
  } else {
    // After 10 PM CST, consider it the next day's period
    const nextDay = new Date(cstTime);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay.toISOString().split('T')[0];
  }
}

// Helper to get yesterday's daily period
function getYesterdayDailyPeriod(): string {
  const now = new Date();
  // Convert to CST (UTC-6)
  const cstOffset = -6 * 60;
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const cstTime = new Date(utc + (cstOffset * 60000));
  
  // If it's before 10 PM CST, yesterday's period is 2 days ago
  // If it's after 10 PM CST, yesterday's period is 1 day ago (today)
  if (cstTime.getHours() < 22) {
    const yesterday = new Date(cstTime);
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
  } else {
    return cstTime.toISOString().split('T')[0];
  }
}

// Helper to validate email
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Helper to validate score
function isValidScore(score: any): boolean {
  return typeof score === 'number' && score >= 0 && score <= 1000000;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Generate game session token
  app.get('/api/game/start', (req, res) => {
    try {
      const token = generateGameToken();
      res.json({ 
        success: true,
        token,
        expiresIn: '1h'
      });
    } catch (error) {
      console.error('Error generating game token:', error);
      res.status(500).json({ error: 'Failed to generate game session' });
    }
  });

  // Submit score (unclaimed) - requires valid game token
  app.post('/api/scores/submit', async (req, res) => {
    let tokenReserved = false;
    let sessionId: string | null = null;

    try {
      // Check if Supabase is available
      if (!isSupabaseAvailable()) {
        return res.status(503).json({ 
          error: 'Score submission is temporarily unavailable. Please try again later.' 
        });
      }

      const { score, email, gameToken } = req.body;
      
      // Validate game token (minimum 30 seconds of gameplay)
      if (!gameToken || !validateGameSession(gameToken, 30)) {
        return res.status(401).json({ 
          error: 'Invalid or expired game session. Please start a new game.' 
        });
      }

      // Verify token and extract sessionId
      const tokenPayload = verifyGameToken(gameToken);
      if (!tokenPayload) {
        return res.status(401).json({ 
          error: 'Invalid game token. Please start a new game.' 
        });
      }

      sessionId = tokenPayload.sessionId;

      // Check if token has already been used (single-use enforcement)
      if (usedTokens.has(sessionId)) {
        return res.status(409).json({ 
          error: 'This game session has already been used. Please start a new game.' 
        });
      }

      // CRITICAL: Mark token as used IMMEDIATELY to prevent race conditions
      // This reserves the token before any async operations
      usedTokens.set(sessionId, { usedAt: Date.now() });
      tokenReserved = true;
      
      // Validate inputs
      if (!isValidScore(score)) {
        // Remove token marking if validation fails
        if (sessionId) usedTokens.delete(sessionId);
        tokenReserved = false;
        return res.status(400).json({ error: 'Invalid score. Must be between 0 and 1,000,000' });
      }

      if (!email || !isValidEmail(email)) {
        // Remove token marking if validation fails
        if (sessionId) usedTokens.delete(sessionId);
        tokenReserved = false;
        return res.status(400).json({ error: 'Valid email address is required' });
      }

      // Normalize email
      const normalizedEmail = email.toLowerCase().trim();
      const today = getTodayDateString();

      // Check if email has ANY score today (claimed or unclaimed)
      const { data: existingScores } = await supabase!
        .from('game_scores')
        .select('*')
        .eq('email', normalizedEmail)
        .gte('created_at', `${today}T00:00:00`)
        .lt('created_at', `${today}T23:59:59`);

      if (existingScores && existingScores.length > 0) {
        // Remove token marking if email already has a score
        if (sessionId) usedTokens.delete(sessionId);
        tokenReserved = false;
        const hasUnclaimed = existingScores.some(s => !s.claimed_by);
        return res.status(409).json({ 
          error: hasUnclaimed 
            ? 'You have already submitted a score today. Please check your email to claim it.'
            : 'You have already submitted and claimed a score today. Come back tomorrow!'
        });
      }

      // Insert the unclaimed score
      const { data, error } = await supabase!
        .from('game_scores')
        .insert({ 
          score, 
          email: normalizedEmail 
        })
        .select()
        .single();

      if (error) {
        console.error('Error inserting score:', error);
        // Remove token marking if database insert fails
        if (sessionId) usedTokens.delete(sessionId);
        tokenReserved = false;
        return res.status(500).json({ error: 'Failed to save score' });
      }

      // Send magic link with proper production URL
      // Use the custom domain for production
      const baseUrl = 'https://stackjack.superfun.games';

      const { error: authError } = await supabase!.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${baseUrl}/claim`,
          data: {
            scoreId: data.id
          }
        }
      });

      if (authError) {
        console.error('Error sending magic link:', authError);
        // Score is still saved, so don't error out completely
        // Token remains marked as used since score was successfully saved
      }

      // Token is already marked as used (set earlier to prevent race conditions)
      res.json({ 
        success: true, 
        message: 'Score saved! Check your email to claim it.',
        scoreId: data.id 
      });
    } catch (error) {
      console.error('Error in submit score:', error);
      
      // Release token if it was reserved but score wasn't saved
      if (tokenReserved && sessionId) {
        usedTokens.delete(sessionId);
      }
      
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Get leaderboard (today's scores + yesterday's top score)
  app.get('/api/scores/leaderboard', async (req, res) => {
    try {
      // Check if Supabase is available
      if (!isSupabaseAvailable()) {
        return res.status(503).json({ 
          error: 'Leaderboard is temporarily unavailable. Please try again later.',
          claimed: [],
          unclaimed: [],
          yesterdayTop: null
        });
      }

      const today = getCurrentDailyPeriod();
      const yesterday = getYesterdayDailyPeriod();
      
      // Get today's scores only, excluding email for privacy
      const { data: scores, error } = await supabase!
        .from('game_scores')
        .select('id, score, player_name, claimed_by, created_at, claimed_at')
        .gte('created_at', `${today}T00:00:00`)
        .lt('created_at', `${today}T23:59:59`)
        .order('score', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching leaderboard:', error);
        return res.status(500).json({ error: 'Failed to fetch leaderboard' });
      }

      // Get yesterday's top score (only if claimed)
      const { data: yesterdayScores } = await supabase!
        .from('game_scores')
        .select('id, score, player_name, claimed_by, created_at, claimed_at')
        .gte('created_at', `${yesterday}T00:00:00`)
        .lt('created_at', `${yesterday}T23:59:59`)
        .not('claimed_by', 'is', null)
        .order('score', { ascending: false })
        .limit(1);

      const yesterdayTop = yesterdayScores && yesterdayScores.length > 0 ? yesterdayScores[0] : null;

      // Split into claimed and unclaimed (without exposing emails)
      const claimed = scores?.filter(s => s.claimed_by) || [];
      const unclaimed = scores?.filter(s => !s.claimed_by).map(s => ({
        ...s,
        // Show "Unclaimed" instead of missing player name
        display_status: 'Unclaimed'
      })) || [];

      res.json({ claimed, unclaimed, yesterdayTop });
    } catch (error) {
      console.error('Error in leaderboard:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Claim score endpoint (using user's auth token)
  app.post('/api/scores/claim', async (req, res) => {
    try {
      // Check if Supabase is available
      if (!isSupabaseAvailable()) {
        return res.status(503).json({ 
          error: 'Score claiming is temporarily unavailable. Please try again later.' 
        });
      }

      const { access_token, player_name } = req.body;

      if (!access_token) {
        return res.status(400).json({ error: 'Access token is required' });
      }

      if (!player_name || player_name.trim().length < 1 || player_name.trim().length > 50) {
        return res.status(400).json({ error: 'Player name must be between 1 and 50 characters' });
      }

      // Create a client with the user's access token
      const userClient = createUserClient(access_token);
      
      // Verify the access token and get user
      const { data: { user }, error: authError } = await userClient.auth.getUser();
      
      if (authError || !user) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }

      // Find the most recent unclaimed score for this email
      const { data: unclaimedScores, error: fetchError } = await supabase!
        .from('game_scores')
        .select('*')
        .eq('email', user.email || '')
        .is('claimed_by', null)
        .order('created_at', { ascending: false })
        .limit(1);

      if (fetchError) {
        console.error('Error fetching unclaimed scores:', fetchError);
        return res.status(500).json({ error: 'Failed to fetch scores' });
      }

      if (!unclaimedScores || unclaimedScores.length === 0) {
        return res.status(404).json({ error: 'No unclaimed scores found for this email' });
      }

      // Update the score using the user's authenticated client
      const scoreToClaim = unclaimedScores[0];
      const { data: claimedScore, error: updateError } = await userClient
        .from('game_scores')
        .update({ 
          claimed_by: user.id, 
          player_name: player_name.trim(),
          claimed_at: new Date().toISOString() 
        })
        .eq('id', scoreToClaim.id)
        .eq('email', user.email || '') // Extra safety check
        .is('claimed_by', null) // Ensure it's still unclaimed
        .select()
        .single();

      if (updateError) {
        console.error('Error claiming score:', updateError);
        return res.status(500).json({ error: 'Failed to claim score' });
      }

      if (!claimedScore) {
        return res.status(409).json({ error: 'Score was already claimed or not found' });
      }

      res.json({ 
        success: true, 
        message: `Successfully claimed your score of ${claimedScore.score}!`,
        score: claimedScore
      });
    } catch (error) {
      console.error('Error in claim score:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Get user's claimed scores (authenticated)
  app.get('/api/scores/my-scores', async (req, res) => {
    try {
      // Check if Supabase is available
      if (!isSupabaseAvailable()) {
        return res.status(503).json({ 
          error: 'Score history is temporarily unavailable. Please try again later.',
          scores: []
        });
      }

      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({ error: 'No authorization header' });
      }

      const token = authHeader.replace('Bearer ', '');
      const userClient = createUserClient(token);
      
      const { data: { user }, error: authError } = await userClient.auth.getUser();
      
      if (authError || !user) {
        return res.status(401).json({ error: 'Invalid or expired token' });
      }

      const { data: scores, error } = await userClient
        .from('game_scores')
        .select('id, score, player_name, created_at, claimed_at')
        .eq('claimed_by', user.id)
        .order('score', { ascending: false });

      if (error) {
        console.error('Error fetching user scores:', error);
        return res.status(500).json({ error: 'Failed to fetch scores' });
      }

      res.json({ scores });
    } catch (error) {
      console.error('Error in my scores:', error);
      res.status(500).json({ error: 'Server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}