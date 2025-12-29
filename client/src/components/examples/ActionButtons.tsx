import ActionButtons from '../ActionButtons';

export default function ActionButtonsExample() {
  const mockActions = [
    { action: "hit" as const, disabled: false },
    { action: "stand" as const, disabled: false },
    { action: "double" as const, disabled: false },
    { action: "split" as const, disabled: true },
  ];

  const handleAction = (action: string) => {
    console.log(`Action: ${action}`);
  };

  return (
    <div className="p-4">
      <ActionButtons 
        availableActions={mockActions}
        onAction={handleAction}
      />
    </div>
  );
}