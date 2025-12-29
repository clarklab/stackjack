import { motion, AnimatePresence } from "framer-motion";

interface SpeechBubbleProps {
  message?: string;
  isVisible: boolean;
}

export default function SpeechBubble({
  message,
  isVisible,
}: SpeechBubbleProps) {
  if (!message || !isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -10 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="absolute top-full left-0 right-0 flex justify-center -mt-10 z-50"
        data-testid="speech-bubble"
      >
        <div className="relative -top-[2px]">
          {/* Speech bubble triangle pointer */}
          <div className="absolute -top-[7px] left-1/2 transform -translate-x-1/2">
            {/* Black border triangle (outer) */}
            <div className="w-0 h-0 border-l-[11px] border-r-[11px] border-b-[9px] border-l-transparent border-r-transparent border-b-black"></div>
            {/* White fill triangle (inner) */}
            <div className="absolute top-[4px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[7px] border-r-[7px] border-b-[7px] border-l-transparent border-r-transparent border-b-white"></div>
          </div>

          {/* Speech bubble content */}
          <div className="bg-white border-4 border-black rounded-full px-6 py-3 shadow-lg">
            <span className="text-base font-bold text-black whitespace-nowrap">
              {message}
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
