import GameStats from '../GameStats';

export default function GameStatsExample() {
  return (
    <div className="p-4">
      <GameStats
        handsPlayed={7}
        chipStack={150}
        currentBet={25}
        wagerPower={2}
        gamePhase="playing"
      />
    </div>
  );
}