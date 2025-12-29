import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// JWT secret from environment - must be set for consistent token validation across function invocations
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(64).toString('hex');

// Token expiration time (1 hour)
const TOKEN_EXPIRATION = '1h';

interface GameTokenPayload {
  sessionId: string;
  startTime: number;
  gameSeed: string;
}

/**
 * Generate a game session token
 * @returns Signed JWT token for a new game session
 */
export function generateGameToken(): string {
  const payload: GameTokenPayload = {
    sessionId: crypto.randomUUID(),
    startTime: Date.now(),
    gameSeed: crypto.randomBytes(16).toString('hex'),
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: TOKEN_EXPIRATION,
    issuer: 'stackjack-game',
  });
}

/**
 * Verify and decode a game session token
 * @param token JWT token to verify
 * @returns Decoded payload if valid, null if invalid
 */
export function verifyGameToken(token: string): GameTokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'stackjack-game',
    }) as GameTokenPayload;

    // Additional validation: token must be less than 2 hours old
    const tokenAge = Date.now() - decoded.startTime;
    const maxAge = 2 * 60 * 60 * 1000; // 2 hours in milliseconds

    if (tokenAge > maxAge) {
      console.log('Token expired: age exceeds 2 hours');
      return null;
    }

    return decoded;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      console.log('Invalid token:', error.message);
    } else if (error instanceof jwt.TokenExpiredError) {
      console.log('Token expired:', error.message);
    } else {
      console.error('Token verification error:', error);
    }
    return null;
  }
}

/**
 * Validate that a game token is legitimate for score submission
 * @param token JWT token from client
 * @param minGameDuration Minimum game duration in seconds (default: 30)
 * @returns True if token is valid and game duration is sufficient
 */
export function validateGameSession(token: string, minGameDuration: number = 30): boolean {
  const payload = verifyGameToken(token);

  if (!payload) {
    return false;
  }

  // Check if game was played for minimum duration
  const gameDuration = (Date.now() - payload.startTime) / 1000; // in seconds

  if (gameDuration < minGameDuration) {
    console.log(`Game duration too short: ${gameDuration}s (minimum: ${minGameDuration}s)`);
    return false;
  }

  return true;
}
