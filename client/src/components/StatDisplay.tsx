import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import Odometer from "react-odometerjs";
import "odometer/themes/odometer-theme-default.css";

interface StatDisplayProps {
  value: number;
  label: string;
  icon: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  labelPosition?: "above" | "below";
  formatValue?: (value: number) => string;
  testId?: string;
  onClick?: () => void;
  useOdometer?: boolean;
}

const sizeClasses = {
  sm: "text-lg px-3 py-1",
  md: "text-lg px-3 py-1", 
  lg: "text-2xl px-6 py-3",
};

export default function StatDisplay({ 
  value, 
  label,
  icon,
  className = "", 
  size = "md",
  animated = true,
  labelPosition = "above",
  formatValue,
  testId,
  onClick,
  useOdometer = false
}: StatDisplayProps) {
  const defaultFormatValue = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const formatter = formatValue || defaultFormatValue;

  const badge = (
    <Badge 
      variant="default"
      className={`whitespace-nowrap inline-flex items-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover-elevate px-3 py-1 font-black rounded-full border-4 border-black shadow-lg bg-primary text-primary-foreground hover:scale-105 transition-transform duration-200 text-[22px] ${onClick ? 'cursor-pointer active-elevate-2' : ''}`}
      data-testid={testId}
      onClick={onClick}
    >
      <div className="flex items-center gap-2 pl-[10px] pr-[10px] pt-[2px] pb-[2px]">
        {icon}
        {useOdometer ? (
          <Odometer value={value} format="(,ddd)" duration={500} />
        ) : (
          <span>{formatter(value)}</span>
        )}
      </div>
    </Badge>
  );

  const labelDiv = (
    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide text-center w-full mx-auto whitespace-nowrap">
      {label}
    </div>
  );

  const content = (
    <div className={`flex flex-col items-center gap-1 w-24 ${className}`}>
      <div className="flex justify-center items-center w-full">
        {labelPosition === "above" ? labelDiv : <div className="mx-auto ml-[0px] mr-[0px]">{badge}</div>}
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