import { useState, useEffect, useRef } from 'react';

interface GameTokenResponse {
  success: boolean;
  token: string;
  expiresIn: string;
}

/**
 * Hook to manage game session token
 * Fetches a new token when the game starts and keeps it in memory
 */
export function useGameToken() {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    // Only fetch once per component mount
    if (hasFetchedRef.current) {
      return;
    }

    const fetchToken = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/game/start');
        
        if (!response.ok) {
          throw new Error('Failed to start game session');
        }

        const data: GameTokenResponse = await response.json();
        setToken(data.token);
        setError(null);
        hasFetchedRef.current = true;
      } catch (err) {
        console.error('Error fetching game token:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchToken();
  }, []);

  /**
   * Refresh the token (e.g., when starting a new game)
   */
  const refreshToken = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/game/start');
      
      if (!response.ok) {
        throw new Error('Failed to refresh game session');
      }

      const data: GameTokenResponse = await response.json();
      setToken(data.token);
      setError(null);
    } catch (err) {
      console.error('Error refreshing game token:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    token,
    isLoading,
    error,
    refreshToken,
  };
}
