import GameBoard from '../GameBoard';

export default function GameBoardExample() {
  const mockDealerHand = {
    cards: [
      { suit: "hearts" as const, rank: "K" as const, value: 10, hidden: false },
      { suit: "clubs" as const, rank: "7" as const, value: 7, hidden: true }
    ],
    value: 17,
    isSoft: false,
    isBlackjack: false,
    isBusted: false
  };

  const mockPlayerHands = [{
    cards: [
      { suit: "spades" as const, rank: "A" as const, value: 11, hidden: false },
      { suit: "diamonds" as const, rank: "9" as const, value: 9, hidden: false }
    ],
    value: 20,
    isSoft: true,
    isBlackjack: false,
    isBusted: false
  }];

  return (
    <div className="p-4">
      <GameBoard
        dealerHand={mockDealerHand}
        playerHands={mockPlayerHands}
        activeHandIndex={0}
        gamePhase="playing"
        message="Your turn!"
      />
    </div>
  );
}