import type { Handler } from '@netlify/functions';
import { createUserClient, isSupabaseAvailable } from '../lib/supabase';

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
          error: 'Score history is temporarily unavailable. Please try again later.',
          scores: []
        }),
      };
    }

    const authHeader = event.headers.authorization;
    if (!authHeader) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'No authorization header' }),
      };
    }

    const token = authHeader.replace('Bearer ', '');
    const userClient = createUserClient(token);

    const { data: { user }, error: authError } = await userClient.auth.getUser();

    if (authError || !user) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Invalid or expired token' }),
      };
    }

    const { data: scores, error } = await userClient
      .from('game_scores')
      .select('id, score, player_name, created_at, claimed_at')
      .eq('claimed_by', user.id)
      .order('score', { ascending: false });

    if (error) {
      console.error('Error fetching user scores:', error);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Failed to fetch scores' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scores }),
    };
  } catch (error) {
    console.error('Error in my scores:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server error' }),
    };
  }
};
