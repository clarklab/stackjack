import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { Card } from "@shared/schema";
import { useSound } from "@/hooks/useSound";
import cardBackImage from "@assets/card-bg_1758525546650.webp";
import cardSoundFile from "@assets/card_1758171055775.mp3";

// Face card images
import jackClubsImage from "@assets/jack-clubs_1758524351308.webp";
import jackSpadesImage from "@assets/jack-spades_1758524351310.webp";
import jackHeartsImage from "@assets/jack-hearts_1758524351310.webp";
import jackDiamondsImage from "@assets/jack-diamonds_1758524351311.webp";
import queenClubsImage from "@assets/queen-clubs_1758524351309.webp";
import queenSpadesImage from "@assets/queen-spades_1758524351309.webp";
import queenHeartsImage from "@assets/queen-hearts_1758524351309.webp";
import queenDiamondsImage from "@assets/queen-diamonds_1758524351309.webp";
import kingClubsImage from "@assets/king-clubs_1758524351310.webp";
import kingSpadesImage from "@assets/king-spades_1758524351309.webp";
import kingHeartsImage from "@assets/king-hearts_1758524351310.webp";
import kingDiamondsImage from "@assets/king-diamonds_1758524351310.webp";

interface PlayingCardProps {
  card: Card;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
  isBusted?: boolean;
  showBustStyling?: boolean;
}

const suitSymbols = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

const suitColors = {
  hearts: "text-red-500",
  diamonds: "text-red-500",
  clubs: "text-gray-900",
  spades: "text-gray-900",
};

const faceCardImages = {
  J: {
    clubs: jackClubsImage,
    spades: jackSpadesImage,
    hearts: jackHeartsImage,
    diamonds: jackDiamondsImage,
  },
  Q: {
    clubs: queenClubsImage,
    spades: queenSpadesImage,
    hearts: queenHeartsImage,
    diamonds: queenDiamondsImage,
  },
  K: {
    clubs: kingClubsImage,
    spades: kingSpadesImage,
    hearts: kingHeartsImage,
    diamonds: kingDiamondsImage,
  },
};

const isFaceCard = (rank: string): rank is keyof typeof faceCardImages => {
  return rank === 'J' || rank === 'Q' || rank === 'K';
};

export default function PlayingCard({ card, delay = 0, className = "", style, isBusted = false, showBustStyling = false }: PlayingCardProps) {
  const { playSound } = useSound();
  const hasPlayedSoundRef = useRef(false);

  // Play card sound when animation starts, respecting the delay
  useEffect(() => {
    // Prevent duplicate sounds on re-renders or React StrictMode
    if (hasPlayedSoundRef.current) return;
    
    const timer = setTimeout(() => {
      // Only play sound for visible cards during dealing (not for hidden cards or initial renders)
      if (!card.hidden) {
        playSound(cardSoundFile, 0.4);
        hasPlayedSoundRef.current = true;
      }
    }, delay * 1000); // Convert delay to milliseconds

    return () => clearTimeout(timer);
  }, [card, delay, playSound]);
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 100, y: -16, scale: 0.9, rotate: 15 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      transition={{ delay, type: "spring", stiffness: 200, damping: 22, mass: 0.9 }}
      className={`relative w-20 h-[120px] sm:w-[100px] sm:h-[140px] ${className}`}
      style={style}
      data-testid={`card-${card.rank}-${card.suit}`}
    >
      {card.hidden ? (
        <div className={`w-full h-full rounded-lg border-4 ${showBustStyling ? 'border-destructive' : 'border-black'} bg-white shadow-lg p-1.5`}>
          <div className="w-full h-full rounded-md overflow-hidden">
            <img 
              src={cardBackImage} 
              alt="Card back" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      ) : isFaceCard(card.rank) ? (
        <div className={`w-full h-full rounded-lg border-4 ${showBustStyling ? 'border-destructive' : 'border-black'} overflow-hidden shadow-lg`}>
          <img 
            src={faceCardImages[card.rank][card.suit]} 
            alt={`${card.rank} of ${card.suit}`} 
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className={`w-full h-full bg-white rounded-lg border-4 ${showBustStyling ? 'border-destructive' : 'border-black'} p-1 shadow-lg flex flex-col`}>
          <div className={`text-2xl font-semibold ${suitColors[card.suit]} self-start`} style={{ fontFamily: 'Fredoka, sans-serif' }}>
            {card.rank}
          </div>
          <div className={`flex-1 flex items-center justify-center text-3xl font-bold ${suitColors[card.suit]}`}>
            {suitSymbols[card.suit]}
          </div>
          <div className={`text-2xl font-semibold ${suitColors[card.suit]} self-end rotate-180`} style={{ fontFamily: 'Fredoka, sans-serif' }}>
            {card.rank}
          </div>
        </div>
      )}
    </motion.div>
  );
}