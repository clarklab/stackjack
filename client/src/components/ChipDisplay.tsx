import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

interface ChipDisplayProps {
  amount: number;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  labelPosition?: "above" | "below";
}

const sizeClasses = {
  sm: "text-lg px-3 py-1",
  md: "text-xl px-4 py-2", 
  lg: "text-2xl px-6 py-3",
};

export default function ChipDisplay({ 
  amount, 
  label = "CHIPS", 
  className = "", 
  size = "md",
  animated = true,
  labelPosition = "above"
}: ChipDisplayProps) {
  const formatAmount = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const badge = (
    <Badge 
      variant="default"
      className={`
        ${sizeClasses[size]} 
        font-black 
        rounded-full 
        border-4 
        border-black 
        shadow-lg 
        bg-primary 
        text-primary-foreground
        ${animated ? 'hover:scale-105 transition-transform duration-200' : ''}
      `}
      data-testid={`chip-display-${label.toLowerCase()}`}
    >
      <div className="flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
          <path d="M480-120q-151 0-255.5-46.5T120-280v-400q0-66 105.5-113T480-840q149 0 254.5 47T840-680v400q0 67-104.5 113.5T480-120Zm0-479q89 0 179-25.5T760-679q-11-29-100.5-55T480-760q-91 0-178.5 25.5T200-679q14 30 101.5 55T480-599Zm0 199q42 0 81-4t74.5-11.5q35.5-7.5 67-18.5t57.5-25v-120q-26 14-57.5 25t-67 18.5Q600-528 561-524t-81 4q-42 0-82-4t-75.5-11.5Q287-543 256-554t-56-25v120q25 14 56 25t66.5 18.5Q358-408 398-404t82 4Zm0 200q46 0 93.5-7t87.5-18.5q40-11.5 67-26t32-29.5v-98q-26 14-57.5 25t-67 18.5Q600-328 561-324t-81 4q-42 0-82-4t-75.5-11.5Q287-343 256-354t-56-25v99q5 15 31.5 29t66.5 25.5q40 11.5 88 18.5t94 7Z"/>
        </svg>
        {formatAmount(amount)}
      </div>
    </Badge>
  );

  const labelDiv = (
    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-center w-full mx-auto">
      {label}
    </div>
  );

  const content = (
    <div className={`flex flex-col items-center gap-1 w-24 ${className}`}>
      <div className="flex justify-center items-center w-full">
        {labelPosition === "above" ? labelDiv : <div className="mx-auto">{badge}</div>}
      </div>
      <div className="flex justify-center items-center w-full">
        {labelPosition === "above" ? <div className="mx-auto">{badge}</div> : labelDiv}
      </div>
    </div>
  );

  return animated ? (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {content}
    </motion.div>
  ) : content;
}