import { useState, useCallback, useEffect } from "react";
import type { Card, Hand, GameState } from "@shared/schema";
import { type GameAction } from "@/components/ActionButtons";
import {
  createDeck,
  createHand,
  dealCard,
  shouldDealerHit,
  canSplit,
  canDouble,
  canTakeInsurance,
  evaluateRound,
  revealHiddenCards
} from "@/lib/blackjackEngine";
import { useSound } from "./useSound";
import { saveGameState, loadGameState, clearGameState } from "@/lib/gameStorage";
import playerWinSoundFile from "@assets/player-win_1758263277262.mp3";
import player21SoundFile from "@assets/player-21_1758263277262.mp3";
import dealerWinSoundFile from "@assets/dealer-win_1758263277263.mp3";

// Random winning phrases
const getRandomWinPhrase = () => {
  const phrases = ["LFG!", "Bang bang!", "Jackson Dart!", "Let's go!", "Free couch!"];
  return phrases[Math.floor(Math.random() * phrases.length)];
};

interface ExtendedGameState extends GameState {
  deck: Card[];
  canDouble: boolean;
  canSplit: boolean;
  canInsurance: boolean;
  canTriple: boolean;
  userBlackjacks: number; // Tracks blackjacks per game session for escalating payouts
  resolvedHands: Array<{ handIndex: number; result: { won: boolean; payout: number; message: string } } | null>;
}

export function useBlackjackGame() {
  const { playSound } = useSound();
  
  // Initialize state from localStorage or default values
  const getInitialState = (): ExtendedGameState => {
    const savedState = loadGameState();
    if (savedState) {
      console.log('Restored game state from localStorage:', savedState);
      // Use a timeout to show toast after component mounts
      setTimeout(() => {
        console.log('Session restored from previous game');
      }, 100);
      // Ensure backward compatibility with saved states that don't have new fields
      return {
        ...savedState,
        canTriple: (savedState as any).canTriple ?? false,
        userBlackjacks: (savedState as any).userBlackjacks ?? 0
      };
    }
    
    console.log('Starting new game session');
    return {
      handsPlayed: 0,
      chipStack: 10, // Start with 10 chips as specified
      currentBet: 0,
      wagerPower: 1, // Increases every 4 hands
      gamePhase: "betting",
      dealerHand: createHand([]),
      playerHands: [createHand([])],
      activeHandIndex: 0,
      deck: createDeck(),
      message: "Place your bet to start!",
      canDouble: false,
      canSplit: false,
      canInsurance: false,
      canTriple: false,
      userBlackjacks: 0,
      resolvedHands: []
    };
  };
  
  const [gameState, setGameState] = useState<ExtendedGameState>(getInitialState);
  
  // Save game state to localStorage whenever it changes
  useEffect(() => {
    // Don't save initial state or states with no meaningful progress
    if (gameState.handsPlayed > 0 || gameState.chipStack !== 10 || gameState.gamePhase !== "betting") {
      saveGameState(gameState);
    }
  }, [gameState]);
  
  // Reset blackjack counter when chip stack depletes (game over)
  useEffect(() => {
    if (gameState.chipStack <= 0 && gameState.userBlackjacks > 0) {
      setGameState(prev => ({
        ...prev,
        userBlackjacks: 0
      }));
    }
  }, [gameState.chipStack, gameState.userBlackjacks]);

  // Remove the local dealCard function since we're using the one from blackjackEngine

  const setBet = useCallback((amount: number) => {
    setGameState(prev => ({
      ...prev,
      currentBet: amount
    }));
  }, []);

  const playDealerHand = useCallback(() => {
    console.log('Playing dealer hand');
    setGameState(prev => {
      // Reveal dealer's hidden card
      const revealedDealerHand = revealHiddenCards(prev.dealerHand);
      let currentDealerHand = revealedDealerHand;
      let currentDeck = [...prev.deck];
      
      // Dealer hits according to rules
      while (shouldDealerHit(currentDealerHand)) {
        const { card, newDeck } = dealCard(currentDeck);
        currentDeck = newDeck;
        currentDealerHand = createHand([...currentDealerHand.cards, card]);
      }
      
      // Evaluate only unresolved player hands against dealer
      const results = prev.playerHands.map((playerHand, index) => {
        // Skip hands that are already resolved (e.g., auto-won with 21)
        const resolvedHand = prev.resolvedHands.find(rh => rh && rh.handIndex === index);
        if (resolvedHand) {
          return {
            playerWon: resolvedHand.result.won,
            dealerWon: !resolvedHand.result.won,
            push: false,
            playerBlackjack: false,
            dealerBlackjack: false,
            payout: 0, // Already paid out
            alreadyResolved: true
          };
        }
        const result = evaluateRound(playerHand, currentDealerHand);
        
        // Apply escalating blackjack payout: 3rd+ blackjacks pay 3:1 instead of 3:2
        if (result.playerBlackjack && result.playerWon && prev.userBlackjacks >= 2) {
          return {
            ...result,
            payout: 4 // 3:1 payout means 3x the bet + original bet back = 4x
          };
        }
        
        return result;
      });
      
      // Count new player blackjacks for tracking escalating payouts
      const newPlayerBlackjacks = results.filter(r => 
        !('alreadyResolved' in r) && r.playerBlackjack && r.playerWon
      ).length;
      
      // Calculate total payout (only from newly resolved hands)
      const totalPayout = results.reduce((sum, result) => {
        if ('alreadyResolved' in result && result.alreadyResolved) return sum;
        return sum + (result.payout * prev.currentBet);
      }, 0);
      const newChipStack = prev.chipStack + totalPayout;
      
      // Generate result message and play sound effects
      let message = "";
      let shouldEnableTriple = false;
      if (results.length === 1) {
        const result = results[0];
        if ('alreadyResolved' in result && result.alreadyResolved) {
          message = getRandomWinPhrase();
          // No sound here since this was already played when hitting 21
        } else if (result.push) {
          message = "Push!";
          // No sound for pushes (neutral outcome)
        } else if (result.playerWon) {
          message = result.playerBlackjack ? `Blackjack! ${getRandomWinPhrase()}` : getRandomWinPhrase();
          playSound(playerWinSoundFile, 0.6);
          // Enable triple for next hand if player won with blackjack
          shouldEnableTriple = result.playerBlackjack;
        } else {
          message = "Dealer wins!";
          playSound(dealerWinSoundFile, 0.6);
        }
      } else {
        // Multiple hands - show summary including resolved hands
        const wins = results.filter(r => r.playerWon).length;
        const pushes = results.filter(r => r.push).length;
        message = `Won ${wins}, Pushed ${pushes}`;
        
        // Play sound based on overall outcome for multiple hands
        if (wins > 0) {
          playSound(playerWinSoundFile, 0.6);
        } else if (wins === 0 && pushes < results.length) {
          // No wins and not all pushes = dealer won some hands
          playSound(dealerWinSoundFile, 0.6);
        }
        // No sound if all pushes
        // Enable triple if any hand won with blackjack
        shouldEnableTriple = results.some(r => !('alreadyResolved' in r) && r.playerBlackjack && r.playerWon);
      }
      
      return {
        ...prev,
        dealerHand: currentDealerHand,
        deck: currentDeck,
        chipStack: newChipStack,
        gamePhase: "ended",
        message,
        canTriple: shouldEnableTriple,
        userBlackjacks: newChipStack <= 0 ? 0 : prev.userBlackjacks + newPlayerBlackjacks
      };
    });
  }, []);

  const startNewHand = useCallback(() => {
    console.log('Starting new hand');
    setGameState(prev => {
      let newDeck = [...prev.deck];
      if (newDeck.length < 20) {
        newDeck = createDeck(); // Reshuffle if deck is low
      }
      
      // Deal initial cards
      const { card: playerCard1, newDeck: deck1 } = dealCard(newDeck);
      const { card: dealerCard1, newDeck: deck2 } = dealCard(deck1);
      const { card: playerCard2, newDeck: deck3 } = dealCard(deck2);
      const { card: dealerCard2, newDeck: finalDeck } = dealCard(deck3, true); // Dealer's second card is hidden
      
      const dealerHand = createHand([dealerCard1, dealerCard2]);
      const playerHand = createHand([playerCard1, playerCard2]);
      
      const newHandsPlayed = prev.handsPlayed + 1;
      const newWagerPower = Math.floor(newHandsPlayed / 4) + 1;
      
      // Check for immediate blackjack resolution
      const hasPlayerBlackjack = playerHand.isBlackjack;
      const dealerUpCard = dealerCard1;
      const mustDealerPeek = dealerUpCard.rank === "A" || dealerUpCard.value === 10;
      
      let initialMessage = "Your turn!";
      let initialPhase: GameState["gamePhase"] = "dealing";
      let immediateResolution = false;
      
      if (hasPlayerBlackjack) {
        if (mustDealerPeek) {
          // Dealer peeks for blackjack
          const revealedDealerHand = revealHiddenCards(dealerHand);
          const hasDealerBlackjack = revealedDealerHand.isBlackjack;
          
          if (hasDealerBlackjack) {
            initialMessage = "Both have blackjack - Push!";
          } else {
            initialMessage = "Blackjack! You win!";
          }
          immediateResolution = true;
          initialPhase = "ended";
        } else {
          // Dealer can't have blackjack, player wins immediately
          initialMessage = "Blackjack! You win!";
          immediateResolution = true;
          initialPhase = "ended";
        }
      } else if (mustDealerPeek) {
        // Check if dealer has blackjack when player doesn't
        const revealedDealerHand = revealHiddenCards(dealerHand);
        if (revealedDealerHand.isBlackjack) {
          initialMessage = "Dealer blackjack!";
          immediateResolution = true;
          initialPhase = "ended";
        }
      }
      
      // Check if triple is actually available (need previous blackjack win AND enough chips AND valid hand)
      const tripleAvailable = prev.canTriple && canDouble(playerHand) && prev.chipStack >= (prev.currentBet * 2);
      
      let newState = {
        ...prev,
        handsPlayed: newHandsPlayed,
        wagerPower: newWagerPower,
        gamePhase: initialPhase,
        dealerHand,
        playerHands: [playerHand],
        activeHandIndex: 0,
        deck: finalDeck,
        message: initialMessage,
        canDouble: !tripleAvailable && canDouble(playerHand) && prev.chipStack >= prev.currentBet,
        canSplit: canSplit(playerHand) && prev.chipStack >= prev.currentBet,
        canInsurance: canTakeInsurance(dealerCard1) && prev.chipStack >= Math.floor(prev.currentBet / 2) && !immediateResolution,
        canTriple: tripleAvailable,
        resolvedHands: []
      };
      
      // Handle immediate resolution (blackjacks)
      if (immediateResolution) {
        const finalDealerHand = revealHiddenCards(dealerHand);
        let result = evaluateRound(playerHand, finalDealerHand);
        
        // Apply escalating blackjack payout: 3rd+ blackjacks pay 3:1 instead of 3:2
        if (result.playerBlackjack && result.playerWon && prev.userBlackjacks >= 2) {
          result = {
            ...result,
            payout: 4 // 3:1 payout means 3x the bet + original bet back = 4x
          };
        }
        
        const payout = result.payout * prev.currentBet;
        const newBlackjackCount = (result.playerBlackjack && result.playerWon) ? 1 : 0;
        const newChipStack = prev.chipStack + payout;
        
        newState = {
          ...newState,
          dealerHand: finalDealerHand,
          chipStack: newChipStack,
          canDouble: false,
          canSplit: false,
          canInsurance: false,
          canTriple: result.playerBlackjack && result.playerWon,
          userBlackjacks: newChipStack <= 0 ? 0 : prev.userBlackjacks + newBlackjackCount
        };
      }
      
      return newState;
    });
    
    // Transition to playing phase after a short delay (unless blackjack)
    setTimeout(() => {
      setGameState(prev => {
        if (prev.gamePhase === "dealing") {
          return {
            ...prev,
            gamePhase: "playing"
          };
        }
        return prev;
      });
    }, 1000);
  }, []);

  const moveToNextHandOrDealer = useCallback((state: ExtendedGameState): ExtendedGameState => {
    // Check if there are more hands to play
    const nextHandIndex = state.activeHandIndex + 1;
    
    if (nextHandIndex < state.playerHands.length) {
      // Move to next hand (after split)
      const nextHand = state.playerHands[nextHandIndex];
      // Triple doesn't carry over to split hands - it's only for the new hand after blackjack
      return {
        ...state,
        activeHandIndex: nextHandIndex,
        message: `Playing hand ${nextHandIndex + 1}`,
        canDouble: canDouble(nextHand) && state.chipStack >= state.currentBet,
        canSplit: canSplit(nextHand) && state.chipStack >= state.currentBet,
        canTriple: false,
        canInsurance: false
      };
    } else {
      // All hands completed - check if all remaining players are busted
      const allPlayersBusted = state.playerHands.every((hand, index) => {
        // Check if hand is already resolved (e.g., auto-won with 21)
        const resolvedHand = state.resolvedHands.find(rh => rh && rh.handIndex === index);
        if (resolvedHand) {
          return false; // Resolved hands are not considered busted for this check
        }
        return hand.isBusted;
      });

      if (allPlayersBusted) {
        // All players busted - dealer wins automatically, no need to hit
        setTimeout(() => {
          setGameState(prev => {
            return {
              ...prev,
              gamePhase: "ended",
              message: prev.playerHands.length === 1 ? "Busted! Dealer wins!" : "All hands busted! Dealer wins!"
            };
          });
        }, 1500);
        
        return {
          ...state,
          gamePhase: "dealer",
          message: "All players busted - Dealer wins!",
          canDouble: false,
          canSplit: false,
          canTriple: false,
          canInsurance: false
        };
      } else {
        // At least one player hand is still alive - dealer must play
        setTimeout(() => {
          playDealerHand();
        }, 1500);
        
        return {
          ...state,
          gamePhase: "dealer",
          message: "All hands complete - Dealer's turn",
          canDouble: false,
          canSplit: false,
          canTriple: false,
          canInsurance: false
        };
      }
    }
  }, [playDealerHand]);

  const hit = useCallback(() => {
    console.log('Player hits');
    setGameState(prev => {
      const { card, newDeck } = dealCard(prev.deck);
      const newPlayerHands = [...prev.playerHands];
      const currentHand = { ...newPlayerHands[prev.activeHandIndex] };
      currentHand.cards = [...currentHand.cards, card];
      
      const newHand = createHand(currentHand.cards);
      newPlayerHands[prev.activeHandIndex] = newHand;
      
      // Check if hand is busted and handle progression
      if (newHand.isBusted) {
        return moveToNextHandOrDealer({
          ...prev,
          playerHands: newPlayerHands,
          deck: newDeck,
          message: "Busted!",
          canDouble: false,
          canSplit: false,
          canTriple: false
        });
      }
      
      // Check if hand has exactly 21 and auto-win (house rule - instant win)
      if (newHand.value === 21) {
        console.log('Player hits 21 - auto-win!');
        
        // Play 21 sound effect
        playSound(player21SoundFile, 0.6);
        
        // Immediate payout for hitting 21 (1:1 ratio + original bet back = 2x)
        const payout = prev.currentBet * 2;
        const newChipStack = prev.chipStack + payout;
        
        // Mark this hand as resolved so it doesn't get evaluated against dealer
        const newResolvedHands = [...prev.resolvedHands];
        newResolvedHands[prev.activeHandIndex] = {
          handIndex: prev.activeHandIndex,
          result: { won: true, payout: 2, message: "21! Winner!" }
        };
        
        // Show instant win message first, then delay before moving to next phase
        const newState = {
          ...prev,
          playerHands: newPlayerHands,
          deck: newDeck,
          chipStack: newChipStack,
          resolvedHands: newResolvedHands,
          message: "21! Winner!",
          canDouble: false,
          canSplit: false,
          canTriple: false
        };
        
        // Delay before moving to next hand/dealer to show win message
        setTimeout(() => {
          setGameState(currentState => 
            moveToNextHandOrDealer(currentState)
          );
        }, 1000);
        
        return newState;
      }
      
      return {
        ...prev,
        playerHands: newPlayerHands,
        deck: newDeck,
        message: "Your turn!",
        canDouble: false,
        canSplit: false,
        canTriple: false,
        canInsurance: false
      };
    });
  }, [moveToNextHandOrDealer]);

  const stand = useCallback(() => {
    console.log('Player stands');
    setGameState(prev => {
      return moveToNextHandOrDealer({
        ...prev,
        message: "Standing"
      });
    });
  }, [moveToNextHandOrDealer]);

  const double = useCallback(() => {
    console.log('Player doubles down');
    setGameState(prev => {
      const { card, newDeck } = dealCard(prev.deck);
      const newPlayerHands = [...prev.playerHands];
      const currentHand = { ...newPlayerHands[prev.activeHandIndex] };
      currentHand.cards = [...currentHand.cards, card];
      
      const newHand = createHand(currentHand.cards);
      newPlayerHands[prev.activeHandIndex] = newHand;
      
      // Deduct additional bet amount from chip stack (prevent negative)
      const newChipStack = Math.max(0, prev.chipStack - prev.currentBet);
      
      const newState = {
        ...prev,
        currentBet: prev.currentBet * 2,
        chipStack: newChipStack,
        playerHands: newPlayerHands,
        deck: newDeck,
        message: newHand.isBusted ? "Busted!" : "Standing"
      };

      return newState;
    });
    
    // After double down, move to next hand or dealer using the same logic
    setTimeout(() => {
      setGameState(currentState => 
        moveToNextHandOrDealer(currentState)
      );
    }, 1500);
  }, [moveToNextHandOrDealer]);

  const triple = useCallback(() => {
    console.log('Player triples down');
    setGameState(prev => {
      const { card, newDeck } = dealCard(prev.deck);
      const newPlayerHands = [...prev.playerHands];
      const currentHand = { ...newPlayerHands[prev.activeHandIndex] };
      currentHand.cards = [...currentHand.cards, card];
      
      const newHand = createHand(currentHand.cards);
      newPlayerHands[prev.activeHandIndex] = newHand;
      
      // Deduct 2x additional bet amount from chip stack (triple = original + 2x more)
      const newChipStack = Math.max(0, prev.chipStack - (prev.currentBet * 2));
      
      const newState = {
        ...prev,
        currentBet: prev.currentBet * 3,
        chipStack: newChipStack,
        playerHands: newPlayerHands,
        deck: newDeck,
        message: newHand.isBusted ? "Busted!" : "Standing"
      };

      return newState;
    });
    
    // After triple down, move to next hand or dealer using the same logic
    setTimeout(() => {
      setGameState(currentState => 
        moveToNextHandOrDealer(currentState)
      );
    }, 1500);
  }, [moveToNextHandOrDealer]);

  const getAvailableActions = useCallback((): GameAction[] => {
    const actions: GameAction[] = [];
    
    if (gameState.gamePhase === "playing") {
      actions.push({ action: "hit", disabled: false });
      actions.push({ action: "stand", disabled: false });
      
      if (gameState.canTriple) {
        actions.push({ action: "triple", disabled: false });
      } else if (gameState.canDouble) {
        actions.push({ action: "double", disabled: false });
      }
      
      if (gameState.canSplit) {
        actions.push({ action: "split", disabled: false });
      }
      
      
    }
    
    return actions;
  }, [gameState]);

  const takeInsurance = useCallback(() => {
    console.log('Taking insurance');
    setGameState(prev => {
      const insuranceCost = Math.floor(prev.currentBet / 2);
      
      if (prev.chipStack < insuranceCost) {
        return {
          ...prev,
          message: "Insufficient chips for insurance!"
        };
      }
      
      return {
        ...prev,
        chipStack: prev.chipStack - insuranceCost,
        message: "Insurance taken...",
        canInsurance: false
      };
    });
    
    // Countdown 3... 2... 1...
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "3..." }));
    }, 500);
    
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "2..." }));
    }, 1200);
    
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "1..." }));
    }, 1900);
    
    // Check dealer hand after countdown (peek at hidden card, don't reveal unless blackjack)
    setTimeout(() => {
      setGameState(prev => {
        const revealedDealerHand = revealHiddenCards(prev.dealerHand);
        const insuranceCost = Math.floor(prev.currentBet / 2);
        
        if (revealedDealerHand.isBlackjack) {
          const insurancePayout = insuranceCost * 3;
          
          return {
            ...prev,
            dealerHand: revealedDealerHand, // Reveal only if blackjack
            chipStack: prev.chipStack + insurancePayout,
            gamePhase: "ended",
            message: "Dealer blackjack! Insurance pays 2:1",
            canDouble: false,
            canSplit: false,
            canTriple: false
          };
        } else {
          // No blackjack - keep hole card hidden and continue play
          return {
            ...prev,
            message: "No dealer blackjack - insurance lost. Your turn!"
          };
        }
      });
    }, 2600);
  }, []);

  const declineInsurance = useCallback(() => {
    console.log('Player declines insurance');
    setGameState(prev => ({
      ...prev,
      canInsurance: false,
      message: "Insurance declined..."
    }));
    
    // Countdown 3... 2... 1...
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "3..." }));
    }, 500);
    
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "2..." }));
    }, 1200);
    
    setTimeout(() => {
      setGameState(prev => ({ ...prev, message: "1..." }));
    }, 1900);
    
    // Check dealer hand after countdown (peek at hidden card, don't reveal unless blackjack)
    setTimeout(() => {
      setGameState(prev => {
        const revealedDealerHand = revealHiddenCards(prev.dealerHand);
        
        if (revealedDealerHand.isBlackjack) {
          return {
            ...prev,
            dealerHand: revealedDealerHand, // Reveal only if blackjack
            gamePhase: "ended",
            message: "Dealer blackjack!",
            canDouble: false,
            canSplit: false,
            canTriple: false
          };
        } else {
          // No blackjack - keep hole card hidden and continue play
          return {
            ...prev,
            message: "No blackjack - your turn!"
          };
        }
      });
    }, 2600);
  }, []);

  const split = useCallback(() => {
    console.log('Player splits hand');
    setGameState(prev => {
      const currentHand = prev.playerHands[prev.activeHandIndex];
      
      if (prev.chipStack < prev.currentBet) {
        return {
          ...prev,
          message: "Insufficient chips to split!"
        };
      }
      
      const card1 = currentHand.cards[0];
      const card2 = currentHand.cards[1];
      
      let currentDeck = [...prev.deck];
      const { card: newCard1, newDeck: deck1 } = dealCard(currentDeck);
      const { card: newCard2, newDeck: finalDeck } = dealCard(deck1);
      
      const hand1 = createHand([card1, newCard1]);
      const hand2 = createHand([card2, newCard2]);
      
      const newPlayerHands = [...prev.playerHands];
      newPlayerHands[prev.activeHandIndex] = hand1;
      newPlayerHands.splice(prev.activeHandIndex + 1, 0, hand2);
      
      return {
        ...prev,
        playerHands: newPlayerHands,
        deck: finalDeck,
        chipStack: Math.max(0, prev.chipStack - prev.currentBet),
        message: "Split! Playing first hand",
        canSplit: false,
        canDouble: canDouble(hand1) && prev.chipStack >= prev.currentBet,
        canTriple: false,
        canInsurance: false
      };
    });
  }, []);

  const handleAction = useCallback((action: string) => {
    switch (action) {
      case "hit":
        hit();
        break;
      case "stand":
        stand();
        break;
      case "double":
        double();
        break;
      case "triple":
        triple();
        break;
      case "split":
        split();
        break;
    }
  }, [hit, stand, double, triple, takeInsurance, split]);
  
  const confirmBet = useCallback(() => {
    // Allow betting 1 chip if player has >= 0.5 chips to prevent stuck states
    const canAffordBet = gameState.chipStack >= gameState.currentBet || 
                        (gameState.chipStack >= 0.5 && gameState.currentBet === 1);
    
    if (gameState.currentBet > 0 && canAffordBet) {
      setGameState(prev => ({
        ...prev,
        chipStack: Math.max(0, prev.chipStack - prev.currentBet)
      }));
      startNewHand();
    }
  }, [gameState.currentBet, gameState.chipStack, startNewHand]);

  const startNewRound = useCallback(() => {
    console.log('Starting new round');
    setGameState(prev => ({
      ...prev,
      currentBet: 0,
      gamePhase: "betting",
      dealerHand: createHand([]),
      playerHands: [createHand([])],
      activeHandIndex: 0,
      message: "Place your bet to start!",
      canDouble: false,
      canSplit: false,
      canTriple: prev.canTriple, // Preserve triple bonus from previous blackjack win
      canInsurance: false,
      resolvedHands: []
    }));
  }, []);
  
  const resetGame = useCallback(() => {
    console.log('Resetting game');
    clearGameState(); // Clear localStorage
    setGameState({
      handsPlayed: 0,
      chipStack: 10,
      currentBet: 0,
      wagerPower: 1,
      gamePhase: "betting",
      dealerHand: createHand([]),
      playerHands: [createHand([])],
      activeHandIndex: 0,
      deck: createDeck(),
      message: "Place your bet to start!",
      canDouble: false,
      canSplit: false,
      canTriple: false,
      canInsurance: false,
      userBlackjacks: 0,
      resolvedHands: []
    });
  }, []);

  return {
    gameState,
    setBet,
    confirmBet,
    getAvailableActions,
    handleAction,
    startNewRound,
    resetGame,
    takeInsurance,
    declineInsurance
  };
}