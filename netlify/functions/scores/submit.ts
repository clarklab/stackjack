import type { Handler } from '@netlify/functions';
import { getSupabase, isSupabaseAvailable } from '../lib/supabase';
import { validateGameSession, verifyGameToken } from '../lib/jwt';

// Helper to get today's date string
function getTodayDateString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

// Helper to validate email
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Helper to validate score
function isValidScore(score: unknown): boolean {
  return typeof score === 'number' && score >= 0 && score <= 1000000;
}

export const handler: Handler = async (event) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    // Check if Supabase is available
    if (!isSupabaseAvailable()) {
      return {
        statusCode: 503,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: 'Score submission is temporarily unavailable. Please try again later.'
        }),
      };
    }

    const supabase = getSupabase()!;
    const body = JSON.parse(event.body || '{}');
    const { score, email, gameToken } = body;

    // Validate game token (minimum 30 seconds of gameplay)
    if (!gameToken || !validateGameSession(gameToken, 30)) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: 'Invalid or expired game session. Please start a new game.'
        }),
      };
    }

    // Verify token and extract sessionId
    const tokenPayload = verifyGameToken(gameToken);
    if (!tokenPayload) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: 'Invalid game token. Please start a new game.'
        }),
      };
    }

    // Note: In serverless, we can't maintain in-memory state for used tokens
    // The JWT expiration and game duration validation provides basic protection
    // For production, consider using a database or Redis to track used tokens

    // Validate inputs
    if (!isValidScore(score)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Invalid score. Must be between 0 and 1,000,000' }),
      };
    }

    if (!email || !isValidEmail(email)) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Valid email address is required' }),
      };
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    const today = getTodayDateString();

    // Check if email has ANY score today (claimed or unclaimed)
    const { data: existingScores } = await supabase
      .from('game_scores')
      .select('*')
      .eq('email', normalizedEmail)
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59`);

    if (existingScores && existingScores.length > 0) {
      const hasUnclaimed = existingScores.some(s => !s.claimed_by);
      return {
        statusCode: 409,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: hasUnclaimed
            ? 'You have already submitted a score today. Please check your email to claim it.'
            : 'You have already submitted and claimed a score today. Come back tomorrow!'
        }),
      };
    }

    // Insert the unclaimed score
    const { data, error } = await supabase
      .from('game_scores')
      .insert({
        score,
        email: normalizedEmail
      })
      .select()
      .single();

    if (error) {
      console.error('Error inserting score:', error);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Failed to save score' }),
      };
    }

    // Send magic link with proper production URL
    const baseUrl = process.env.URL || 'https://stackjack.superfun.games';

    const { error: authError } = await supabase.auth.signInWithOtp({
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
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        message: 'Score saved! Check your email to claim it.',
        scoreId: data.id
      }),
    };
  } catch (error) {
    console.error('Error in submit score:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server error' }),
    };
  }
};
