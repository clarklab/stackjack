import { useState } from 'react';
import BettingInterface from '../BettingInterface';

export default function BettingInterfaceExample() {
  const [currentBet, setCurrentBet] = useState(0);
  const [chipStack] = useState(150);
  
  const handleBetChange = (amount: number) => {
    setCurrentBet(amount);
  };
  
  const handleConfirmBet = () => {
    console.log('Bet confirmed:', currentBet);
  };
  
  return (
    <div className="p-4">
      <BettingInterface
        currentBet={currentBet}
        maxBet={100}
        minBet={1}
        chipStack={chipStack}
        onBetChange={handleBetChange}
        onConfirmBet={handleConfirmBet}
      />
    </div>
  );
}