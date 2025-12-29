import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export interface GameAction {
  action: "hit" | "stand" | "double" | "triple" | "split";
  disabled?: boolean;
}

interface ActionButtonsProps {
  availableActions: GameAction[];
  onAction: (action: string) => void;
  className?: string;
}

const actionLabels = {
  hit: "HIT",
  stand: "STAND",
  double: "DOUBLE",
  triple: "TRIPLE",
  split: "SPLIT",
};

const actionIcons = {
  hit: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="32px"
      viewBox="0 -960 960 960"
      width="32px"
      fill="currentColor"
    >
      <path d="M440-240v-368L296-464l-56-56 240-240 240 240-56 56-144-144v368h-80Z" />
    </svg>
  ),
  stand: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="32px"
      viewBox="0 -960 960 960"
      width="32px"
      fill="currentColor"
    >
      <path d="M330-120 120-330v-300l210-210h300l210 210v300L630-120H330Zm36-190 114-114 114 114 56-56-114-114 114-114-56-56-114 114-114-114-56 56 114 114-114 114 56 56Z" />
    </svg>
  ),
  double: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="32px"
      viewBox="0 -960 960 960"
      width="32px"
      fill="currentColor"
    >
      <path d="M200-280v-160q0-33 23.5-56.5T280-520h80v-80H200v-80h160q33 0 56.5 23.5T440-600v80q0 33-23.5 56.5T360-440h-80v80h160v80H200Zm280 0 120-200-120-200h80l80 133 80-133h80L680-480l120 200h-80l-80-133-80 133h-80Z" />
    </svg>
  ),
  triple: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="32px"
      viewBox="0 -960 960 960"
      width="32px"
      fill="currentColor"
    >
      <path d="M120-280v-80h160v-80H120v-80h160v-80H120v-80h160q33 0 56.5 23.5T360-600v40q0 26-17 43t-43 17q26 0 43 17t17 43v40q0 33-23.5 56.5T280-320H120Zm280 0 120-200-120-200h80l80 133 80-133h80L600-480l120 200h-80l-80-133-80 133h-80Zm360 0v-80h80v-80h-80v-80h80v-80h-80v-80h80q33 0 56.5 23.5T920-600v40q0 26-17 43t-43 17q26 0 43 17t17 43v40q0 33-23.5 56.5T840-320h-80Z" />
    </svg>
  ),
  split: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="32px"
      viewBox="0 -960 960 960"
      width="32px"
      fill="currentColor"
    >
      <path d="M760-40v-80h-80v-80h80v-80h80v80h80v80h-80v80h-80Zm-560-80q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h160q33 0 56.5 23.5T440-760v560q0 33-23.5 56.5T360-120H200Zm404 0q-35 0-59.5-23T520-200v-560q0-33 23.5-56.5T600-840h160q33 0 56.5 23.5T840-760v404q-10-2-20-3t-20-1q-84 0-142.5 59.5T600-157q0 10 1 19t3 18Z" />
    </svg>
  ),
};

export default function ActionButtons({
  availableActions,
  onAction,
  className = "",
}: ActionButtonsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex flex-wrap gap-3 justify-center ${className}`}
    >
      {availableActions.map((gameAction, index) => (
        <motion.div
          key={gameAction.action}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, delay: index * 0.1 }}
        >
          <Button
            variant={gameAction.action === "hit" ? "default" : "secondary"}
            size="lg"
            disabled={gameAction.disabled}
            onClick={() => {
              console.log(`${gameAction.action} triggered`);
              onAction(gameAction.action);
            }}
            className="h-14 px-4 font-bold text-lg rounded-full border-4 border-black shadow-lg hover:shadow-xl transition-all duration-200"
            data-testid={`button-${gameAction.action}`}
          >
            <span className="mr-1">{actionIcons[gameAction.action]}</span>
            {actionLabels[gameAction.action]}
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
