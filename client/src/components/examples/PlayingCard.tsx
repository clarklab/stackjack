import PlayingCard from '../PlayingCard';

export default function PlayingCardExample() {
  return (
    <div className="flex gap-4 p-4">
      <PlayingCard 
        card={{ suit: "hearts", rank: "A", value: 11, hidden: false }}
      />
      <PlayingCard 
        card={{ suit: "spades", rank: "K", value: 10, hidden: false }}
      />
      <PlayingCard 
        card={{ suit: "clubs", rank: "7", value: 7, hidden: true }}
      />
    </div>
  );
}