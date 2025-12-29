-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for fresh start)
DROP TABLE IF EXISTS game_scores CASCADE;

-- Create game_scores table
CREATE TABLE game_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 1000000),
  email TEXT NOT NULL,
  player_name TEXT CHECK (length(player_name) <= 50), -- NULL until claimed
  claimed_by UUID REFERENCES auth.users(id), -- NULL until claimed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  claimed_at TIMESTAMP WITH TIME ZONE -- NULL until claimed
);

-- Create indexes for better performance
CREATE INDEX idx_game_scores_email ON game_scores(email);
CREATE INDEX idx_game_scores_claimed_by ON game_scores(claimed_by);
CREATE INDEX idx_game_scores_created_at ON game_scores(created_at DESC);
CREATE INDEX idx_game_scores_score ON game_scores(score DESC);

-- Create unique index for one score per email per day
CREATE UNIQUE INDEX unique_email_per_day ON game_scores(email, DATE(created_at));

-- Enable Row Level Security (RLS)
ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view all scores (for leaderboard)
CREATE POLICY "Public can view all scores" ON game_scores
  FOR SELECT
  USING (true);

-- Policy: Anyone can insert unclaimed scores
CREATE POLICY "Anyone can insert unclaimed scores" ON game_scores
  FOR INSERT
  WITH CHECK (claimed_by IS NULL AND player_name IS NULL);

-- Policy: Users can update their own unclaimed scores to claim them
CREATE POLICY "Users can claim their own scores" ON game_scores
  FOR UPDATE
  USING (
    -- Score belongs to user's email and is unclaimed
    email = auth.jwt() ->> 'email' 
    AND claimed_by IS NULL
  )
  WITH CHECK (
    -- Can only set claimed_by to their own user id
    claimed_by = auth.uid()
    AND player_name IS NOT NULL
  );