import ChipDisplay from '../ChipDisplay';

export default function ChipDisplayExample() {
  return (
    <div className="flex gap-6 p-4">
      <ChipDisplay amount={150} label="STACK" size="lg" />
      <ChipDisplay amount={25} label="BET" size="md" />
      <ChipDisplay amount={2500} label="HIGH" size="sm" />
    </div>
  );
}