import type { Card, Hand, GameState } from "@shared/schema";

interface ExtendedGameState {
  handsPlayed: number;
  chipStack: number;
  currentBet: number;
  wagerPower: number;
  gamePhase: "betting" | "dealing" | "playing" | "dealer" | "ended";
  dealerHand: Hand;
  playerHands: Hand[];
  activeHandIndex: number;
  deck: Card[];
  message: string;
  canDouble: boolean;
  canSplit: boolean;
  canInsurance: boolean;
  resolvedHands: Array<{ handIndex: number; result: { won: boolean; payout: number; message: string } } | null>;
}

interface StoredGameData {
  gameState: ExtendedGameState;
  timestamp: number;
  dailyPeriod: string; // Format: YYYY-MM-DD (in CST)
}

const STORAGE_KEY = 'stackjack_game_session';

// Get the current daily period (date in CST, reset at 10pm)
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

// Check if stored data is from the current daily period
function isDataCurrent(storedData: StoredGameData): boolean {
  const currentPeriod = getCurrentDailyPeriod();
  return storedData.dailyPeriod === currentPeriod;
}

// Save game state to localStorage
export function saveGameState(gameState: ExtendedGameState): void {
  try {
    const dataToStore: StoredGameData = {
      gameState,
      timestamp: Date.now(),
      dailyPeriod: getCurrentDailyPeriod()
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToStore));
  } catch (error) {
    console.warn('Failed to save game state to localStorage:', error);
  }
}

// Load game state from localStorage
export function loadGameState(): ExtendedGameState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return null;
    }
    
    const parsedData: StoredGameData = JSON.parse(stored);
    
    // Check if data is from current daily period
    if (!isDataCurrent(parsedData)) {
      // Data is outdated, clear it
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    
    return parsedData.gameState;
  } catch (error) {
    console.warn('Failed to load game state from localStorage:', error);
    // Clear corrupted data
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

// Clear stored game state
export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear game state from localStorage:', error);
  }
}

// Get stored game info without loading the full state
export function getStoredGameInfo(): { exists: boolean; isValid: boolean; chipStack?: number; handsPlayed?: number } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { exists: false, isValid: false };
    }
    
    const parsedData: StoredGameData = JSON.parse(stored);
    const isValid = isDataCurrent(parsedData);
    
    return {
      exists: true,
      isValid,
      chipStack: isValid ? parsedData.gameState.chipStack : undefined,
      handsPlayed: isValid ? parsedData.gameState.handsPlayed : undefined
    };
  } catch (error) {
    console.warn('Failed to get stored game info:', error);
    return { exists: false, isValid: false };
  }
}