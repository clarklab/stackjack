import type { Handler } from '@netlify/functions';
import { getSupabase, isSupabaseAvailable } from '../lib/supabase';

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

export const handler: Handler = async (event) => {
  // Only allow GET requests
  if (event.httpMethod !== 'GET') {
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
          error: 'Leaderboard is temporarily unavailable. Please try again later.',
          claimed: [],
          unclaimed: [],
          yesterdayTop: null
        }),
      };
    }

    const supabase = getSupabase()!;
    const today = getCurrentDailyPeriod();
    const yesterday = getYesterdayDailyPeriod();

    // Get today's scores only, excluding email for privacy
    const { data: scores, error } = await supabase
      .from('game_scores')
      .select('id, score, player_name, claimed_by, created_at, claimed_at')
      .gte('created_at', `${today}T00:00:00`)
      .lt('created_at', `${today}T23:59:59`)
      .order('score', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Error fetching leaderboard:', error);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Failed to fetch leaderboard' }),
      };
    }

    // Get yesterday's top score (only if claimed)
    const { data: yesterdayScores } = await supabase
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
      display_status: 'Unclaimed'
    })) || [];

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claimed, unclaimed, yesterdayTop }),
    };
  } catch (error) {
    console.error('Error in leaderboard:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server error' }),
    };
  }
};
