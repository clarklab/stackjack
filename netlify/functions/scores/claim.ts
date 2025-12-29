import type { Handler } from '@netlify/functions';
import { getSupabase, createUserClient, isSupabaseAvailable } from '../lib/supabase';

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
          error: 'Score claiming is temporarily unavailable. Please try again later.'
        }),
      };
    }

    const supabase = getSupabase()!;
    const body = JSON.parse(event.body || '{}');
    const { access_token, player_name } = body;

    if (!access_token) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Access token is required' }),
      };
    }

    if (!player_name || player_name.trim().length < 1 || player_name.trim().length > 50) {
      return {
        statusCode: 400,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Player name must be between 1 and 50 characters' }),
      };
    }

    // Create a client with the user's access token
    const userClient = createUserClient(access_token);

    // Verify the access token and get user
    const { data: { user }, error: authError } = await userClient.auth.getUser();

    if (authError || !user) {
      return {
        statusCode: 401,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Invalid or expired token' }),
      };
    }

    // Find the most recent unclaimed score for this email
    const { data: unclaimedScores, error: fetchError } = await supabase
      .from('game_scores')
      .select('*')
      .eq('email', user.email || '')
      .is('claimed_by', null)
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchError) {
      console.error('Error fetching unclaimed scores:', fetchError);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Failed to fetch scores' }),
      };
    }

    if (!unclaimedScores || unclaimedScores.length === 0) {
      return {
        statusCode: 404,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'No unclaimed scores found for this email' }),
      };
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
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Failed to claim score' }),
      };
    }

    if (!claimedScore) {
      return {
        statusCode: 409,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Score was already claimed or not found' }),
      };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: true,
        message: `Successfully claimed your score of ${claimedScore.score}!`,
        score: claimedScore
      }),
    };
  } catch (error) {
    console.error('Error in claim score:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server error' }),
    };
  }
};
