import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import type { Card, Hand } from "@shared/schema";
import PlayingCard from "./PlayingCard";
import { Badge } from "@/components/ui/badge";

interface GameBoardProps {
  dealerHand: Hand;
  playerHands: Hand[];
  activeHandIndex: number;
  gamePhase: "betting" | "dealing" | "playing" | "dealer" | "ended";
  message?: string;
  className?: string;
}

export default function GameBoard({
  dealerHand,
  playerHands,
  activeHandIndex,
  gamePhase,
  message,
  className = "",
}: GameBoardProps) {
  const [showPlayerBustStyling, setShowPlayerBustStyling] = useState(false);
  const [showDealerBustStyling, setShowDealerBustStyling] = useState(false);

  // Calculate when all player cards finish animating and show bust styling
  useEffect(() => {
    // Reset bust styling on new hands or when game phase changes
    setShowPlayerBustStyling(false);

    // Only show bust styling if there are busted player hands and we're not in dealing phase
    const hasBustedPlayerHands = playerHands.some((hand) => hand.isBusted);
    if (!hasBustedPlayerHands || gamePhase === "dealing") return;

    // If we're in ended/dealer phase, the cards have already finished animating
    // so we only need a delay during the dealing and playing phases
    if (gamePhase === "ended" || gamePhase === "dealer") {
      // For ended games, show bust styling after a short delay to let any final animations finish
      const timer = setTimeout(() => {
        setShowPlayerBustStyling(true);
      }, 1000); // 1 second delay for ended phase

      return () => clearTimeout(timer);
    }

    // For playing phase, calculate when the last dealt card finishes animating
    // Each card animates for ~0.8s after its delay
    const maxPlayerCards = Math.max(
      ...playerHands.map((hand) => hand.cards.length),
    );
    const lastPlayerCardDelay =
      (maxPlayerCards - 1 + dealerHand.cards.length) * 0.2;
    const animationDuration = 0.8;
    const totalDelay = (lastPlayerCardDelay + animationDuration) * 1000;

    const timer = setTimeout(() => {
      setShowPlayerBustStyling(true);
    }, totalDelay);

    return () => clearTimeout(timer);
  }, [playerHands, dealerHand.cards.length, gamePhase]);

  // Calculate when all dealer cards finish animating and show bust styling
  useEffect(() => {
    // Reset dealer bust styling on new hands or when game phase changes
    setShowDealerBustStyling(false);

    // Only show bust styling if dealer is busted and we're not in dealing phase
    if (!dealerHand.isBusted || gamePhase === "dealing") return;

    // If we're in ended phase, the cards have already finished animating
    if (gamePhase === "ended") {
      // For ended games, show bust styling after a short delay to let any final animations finish
      const timer = setTimeout(() => {
        setShowDealerBustStyling(true);
      }, 1000); // 1 second delay for ended phase

      return () => clearTimeout(timer);
    }

    // For dealer phase, calculate when the last dealer card finishes animating
    // Each card animates for ~0.8s after its delay
    const lastDealerCardDelay = (dealerHand.cards.length - 1) * 0.2;
    const animationDuration = 0.8;
    const totalDelay = (lastDealerCardDelay + animationDuration) * 1000;

    const timer = setTimeout(() => {
      setShowDealerBustStyling(true);
    }, totalDelay);

    return () => clearTimeout(timer);
  }, [dealerHand.isBusted, dealerHand.cards.length, gamePhase]);

  const getHandStatus = (hand: Hand, isActive: boolean) => {
    if (hand.isBusted) return "BUSTED";
    if (hand.isBlackjack) return "BLACKJACK!";
    if (isActive && gamePhase === "playing") return "ACTIVE";
    return null;
  };

  const getHandValue = (hand: Hand) => {
    if (hand.isSoft && hand.value <= 21) {
      return `${hand.value - 10}/${hand.value}`;
    }
    return hand.value.toString();
  };

  return (
    <div
      className={`flex flex-col items-center space-y-6 pb-4 relative ${className}`}
    >
      {/* Dealer Hand */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-4">
          <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wide transform -rotate-90 origin-center whitespace-nowrap">
            DEALER
          </div>
          <div className={`flex justify-center items-center ${
            dealerHand.cards.length <= 3 ? "gap-2" : ""
          }`}>
            {dealerHand.cards.map((card, index) => (
              <PlayingCard
                key={`dealer-${index}`}
                card={card}
                delay={index * 0.2}
                className={`drop-shadow-lg ${
                  index > 0 && dealerHand.cards.length > 3 ? (
                    dealerHand.cards.length > 5 ? "-ml-10" : 
                    "-ml-6"
                  ) : ""
                }`}
                style={{ zIndex: index }}
                isBusted={dealerHand.isBusted}
                showBustStyling={dealerHand.isBusted && showDealerBustStyling}
              />
            ))}
          </div>
        </div>

        {!dealerHand.cards.some((card) => card.hidden) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: 0.3,
              delay: (dealerHand.cards.length - 1) * 0.2 + 0.6,
            }}
          >
            <Badge
              variant="outline"
              className={`
                text-sm font-bold px-2 py-1 rounded-full border-2 border-black
                ${dealerHand.isBusted ? "bg-destructive text-destructive-foreground" : ""}
                ${dealerHand.isBlackjack ? "bg-primary text-primary-foreground" : ""}
              `}
              data-testid="dealer-value"
            >
              {getHandValue(dealerHand)}
            </Badge>
          </motion.div>
        )}
      </div>

      {/* Player Hands */}
      <div className="space-y-4 w-full relative">
        {playerHands.map((hand, handIndex) => {
          const isActive = handIndex === activeHandIndex;
          const status = getHandStatus(hand, isActive);

          return (
            <motion.div
              key={`hand-${handIndex}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: handIndex * 0.1 }}
              className={`
                text-center space-y-2 p-3 rounded-xl border-2 relative
                ${
                  isActive && gamePhase === "playing"
                    ? "border-primary bg-primary/10"
                    : "border-transparent"
                }
              `}
            >
              <div className="flex items-center justify-center gap-4">
                <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wide transform -rotate-90 origin-center whitespace-nowrap">
                  {playerHands.length > 1 ? `HAND ${handIndex + 1}` : "PLAYER"}
                </div>
                <div className={`flex justify-center items-center ${
                  hand.cards.length <= 3 ? "gap-2" : ""
                }`}>
                  {hand.cards.map((card, cardIndex) => (
                    <PlayingCard
                      key={`player-${handIndex}-${cardIndex}`}
                      card={card}
                      delay={(cardIndex + dealerHand.cards.length) * 0.2}
                      className={`drop-shadow-lg ${
                        cardIndex > 0 && hand.cards.length > 3 ? (
                          hand.cards.length > 5 ? "-ml-10" : 
                          "-ml-6"
                        ) : ""
                      }`}
                      style={{ zIndex: cardIndex }}
                      isBusted={hand.isBusted}
                      showBustStyling={hand.isBusted && showPlayerBustStyling}
                    />
                  ))}
                </div>
              </div>

              {/* Wait for card animations to complete before showing values */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.3,
                  delay:
                    (hand.cards.length + dealerHand.cards.length - 1) * 0.2 +
                    0.6,
                }}
                className="flex gap-2 justify-center items-center"
              >
                <Badge
                  variant={isActive ? "default" : "outline"}
                  className={`
                    text-sm font-bold px-2 py-1 rounded-full border-2 border-black
                    ${hand.isBusted ? "bg-destructive text-destructive-foreground" : ""}
                    ${hand.isBlackjack ? "bg-primary text-primary-foreground" : ""}
                  `}
                  data-testid={`player-value-${handIndex}`}
                >
                  {getHandValue(hand)}
                </Badge>

                {status && (
                  <Badge
                    variant={hand.isBusted ? "destructive" : "default"}
                    className="text-xs font-bold px-2 py-1 rounded-full border-2 border-black"
                    data-testid={`hand-status-${handIndex}`}
                  >
                    {status}
                  </Badge>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
