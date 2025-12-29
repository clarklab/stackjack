import type { Card, Hand } from "@shared/schema";

export type GameResult = {
  playerWon: boolean;
  dealerWon: boolean;
  push: boolean;
  playerBlackjack: boolean;
  dealerBlackjack: boolean;
  payout: number; // Multiplier for the bet
};

const suits: Card["suit"][] = ["hearts", "diamonds", "clubs", "spades"];
const ranks: Card["rank"][] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  suits.forEach(suit => {
    ranks.forEach(rank => {
      let value = 0;
      if (rank === "A") value = 11;
      else if (["K", "Q", "J"].includes(rank)) value = 10;
      else value = parseInt(rank);
      
      deck.push({ suit, rank, value, hidden: false });
    });
  });
  
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  
  return deck;
}

export function calculateHandValue(cards: Card[]): { value: number; isSoft: boolean } {
  let value = 0;
  let aces = 0;
  
  // Only count visible cards
  const visibleCards = cards.filter(card => !card.hidden);
  
  visibleCards.forEach(card => {
    if (card.rank === "A") {
      aces++;
      value += 11;
    } else {
      value += card.value;
    }
  });
  
  // Adjust for aces (make them 1 instead of 11 if needed)
  while (value > 21 && aces > 0) {
    value -= 10;
    aces--;
  }
  
  const isSoft = aces > 0 && value <= 21;
  return { value, isSoft };
}

export function createHand(cards: Card[]): Hand {
  const { value, isSoft } = calculateHandValue(cards);
  const visibleCards = cards.filter(card => !card.hidden);
  const isBlackjack = visibleCards.length === 2 && value === 21;
  const isBusted = value > 21;
  
  return {
    cards,
    value,
    isSoft,
    isBlackjack,
    isBusted
  };
}

export function shouldDealerHit(dealerHand: Hand): boolean {
  // Dealer must hit on 16 and below, stand on 17 and above
  // Dealer hits on soft 17 (A-6)
  if (dealerHand.value < 17) return true;
  if (dealerHand.value === 17 && dealerHand.isSoft) return true;
  return false;
}

export function canSplit(playerHand: Hand): boolean {
  if (playerHand.cards.length !== 2) return false;
  const [card1, card2] = playerHand.cards;
  
  // Can split if both cards have same rank OR both are 10-value cards (10, J, Q, K)
  return card1.rank === card2.rank || (card1.value === 10 && card2.value === 10);
}

export function canDouble(playerHand: Hand): boolean {
  // Can only double on first two cards
  return playerHand.cards.length === 2;
}

export function canTakeInsurance(dealerUpCard: Card): boolean {
  return dealerUpCard.rank === "A";
}

export function shouldDealerPeek(dealerUpCard: Card): boolean {
  // Dealer peeks when upcard is Ace or 10-value
  return dealerUpCard.rank === "A" || dealerUpCard.value === 10;
}

export function canPlayerAct(playerHand: Hand, dealerHand: Hand): boolean {
  // Player can't act if they have blackjack or if dealer has blackjack
  if (playerHand.isBlackjack) return false;
  if (dealerHand.isBlackjack) return false;
  return true;
}

export function evaluateRound(playerHand: Hand, dealerHand: Hand): GameResult {
  const playerBlackjack = playerHand.isBlackjack;
  const dealerBlackjack = dealerHand.isBlackjack;
  
  // Both have blackjack - push
  if (playerBlackjack && dealerBlackjack) {
    return {
      playerWon: false,
      dealerWon: false,
      push: true,
      playerBlackjack,
      dealerBlackjack,
      payout: 1 // Return original bet
    };
  }
  
  // Player blackjack, dealer doesn't - player wins 3:2
  if (playerBlackjack && !dealerBlackjack) {
    return {
      playerWon: true,
      dealerWon: false,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 2.5 // 3:2 payout means 1.5x the bet + original bet back = 2.5x
    };
  }
  
  // Dealer blackjack, player doesn't - dealer wins
  if (dealerBlackjack && !playerBlackjack) {
    return {
      playerWon: false,
      dealerWon: true,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 0 // Lose bet
    };
  }
  
  // Player busted - dealer wins
  if (playerHand.isBusted) {
    return {
      playerWon: false,
      dealerWon: true,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 0
    };
  }
  
  // Dealer busted - player wins
  if (dealerHand.isBusted) {
    return {
      playerWon: true,
      dealerWon: false,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 2 // 1:1 payout + original bet back
    };
  }
  
  // Compare values
  if (playerHand.value > dealerHand.value) {
    return {
      playerWon: true,
      dealerWon: false,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 2 // 1:1 payout + original bet back
    };
  } else if (dealerHand.value > playerHand.value) {
    return {
      playerWon: false,
      dealerWon: true,
      push: false,
      playerBlackjack,
      dealerBlackjack,
      payout: 0
    };
  } else {
    // Same value - push
    return {
      playerWon: false,
      dealerWon: false,
      push: true,
      playerBlackjack,
      dealerBlackjack,
      payout: 1 // Return original bet
    };
  }
}

export function dealCard(deck: Card[], hidden = false): { card: Card; newDeck: Card[] } {
  const newDeck = [...deck];
  const card = newDeck.pop()!;
  card.hidden = hidden;
  return { card, newDeck };
}

export function revealHiddenCards(hand: Hand): Hand {
  const revealedCards = hand.cards.map(card => ({ ...card, hidden: false }));
  return createHand(revealedCards);
}