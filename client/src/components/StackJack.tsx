import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import GameBoard from "./GameBoard";
import ActionButtons from "./ActionButtons";
import BettingInterface from "./BettingInterface";
import GameStats from "./GameStats";
import StatDisplay from "./StatDisplay";
import HighScoreDialog from "./HighScoreDialog";
import InsuranceModal from "./InsuranceModal";
import { useBlackjackGame } from "@/hooks/useBlackjackGame";
import { useGameToken } from "@/hooks/useGameToken";

export default function StackJack() {
  const {
    gameState,
    setBet,
    confirmBet,
    getAvailableActions,
    handleAction,
    startNewRound,
    resetGame,
    takeInsurance,
    declineInsurance,
  } = useBlackjackGame();

  const { token: gameToken } = useGameToken();

  const [showHighScoreDialog, setShowHighScoreDialog] = useState(false);
  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [currentBetAnimationTrigger, setCurrentBetAnimationTrigger] =
    useState(0);
  const [pendingScoreData, setPendingScoreData] = useState<{
    finalChipStack: number;
    handsPlayed: number;
    maxWagerPower: number;
  } | null>(null);

  const {
    handsPlayed,
    chipStack,
    currentBet,
    wagerPower,
    gamePhase,
    dealerHand,
    playerHands,
    activeHandIndex,
    message,
    canInsurance,
  } = gameState;

  const availableActions = getAvailableActions();
  const potentialMaxBet = wagerPower * 100; // Wager power potential
  const maxBet = Math.min(chipStack, potentialMaxBet); // Effective max bet

  // Show insurance modal automatically when insurance is available
  useEffect(() => {
    if (canInsurance && gamePhase === "playing") {
      setShowInsuranceModal(true);
    } else {
      setShowInsuranceModal(false);
    }
  }, [canInsurance, gamePhase]);

  // Insurance handlers
  const handleTakeInsurance = () => {
    takeInsurance();
  };

  const handleDeclineInsurance = () => {
    declineInsurance();
  };

  // Helper to get dealer up card display name
  const getDealerUpCardName = () => {
    if (dealerHand.cards.length > 0) {
      const card = dealerHand.cards[0];
      return `${card.rank} of ${card.suit.charAt(0).toUpperCase() + card.suit.slice(1)}`;
    }
    return "Ace";
  };

  // Cash out handler
  const handleCashOut = () => {
    setShowHighScoreDialog(true);
  };

  // Check for pending score data after login redirect
  useEffect(() => {
    // Check URL parameters for login success flag
    const urlParams = new URLSearchParams(window.location.search);
    const isLoginSuccess = urlParams.get("login_success") === "true";

    // Always check for saved score data, but prioritize if coming from login
    const savedScoreData = localStorage.getItem("stackjack_pending_score");
    if (savedScoreData) {
      try {
        const parsedData = JSON.parse(savedScoreData);
        // Only restore if it's recent (within 10 minutes) to avoid stale data
        if (
          parsedData.timestamp &&
          Date.now() - parsedData.timestamp < 10 * 60 * 1000
        ) {
          setPendingScoreData({
            finalChipStack: parsedData.finalChipStack,
            handsPlayed: parsedData.handsPlayed,
            maxWagerPower: parsedData.maxWagerPower,
          });
          setShowHighScoreDialog(true);
        }
        // Clean up localStorage
        localStorage.removeItem("stackjack_pending_score");
      } catch (error) {
        console.error("Error parsing saved score data:", error);
        localStorage.removeItem("stackjack_pending_score");
      }
    }

    // Clean up URL parameters if we came from login
    if (isLoginSuccess) {
      // Clean up the URL without affecting browser history
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  // Keyboard shortcut for testing high score submission (Shift+S)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.shiftKey && event.key === "S") {
        setShowHighScoreDialog(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-testid="stackjack-game"
    >
      {/* Game Stats Header */}
      <GameStats
        handsPlayed={handsPlayed}
        chipStack={chipStack}
        currentBet={currentBet}
        wagerPower={wagerPower}
        gamePhase={gamePhase}
        message={message}
        className="flex-shrink-0"
      />

      {/* Chip Stack Display - Bottom Left */}
      <div className="fixed bottom-4 left-4 z-10">
        <StatDisplay
          value={chipStack}
          label="YOUR STACK"
          labelPosition="above"
          icon={
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8.00003 15.9004C5.78503 15.9004 3.91454 15.5383 2.38857 14.814C0.862596 14.0895 0.0996094 13.2071 0.0996094 12.1667V3.83333C0.0996094 2.80681 0.871484 1.92785 2.41523 1.19646C3.95912 0.465207 5.82072 0.0995831 8.00003 0.0995831C10.1716 0.0995831 12.0311 0.465207 13.5788 1.19646C15.1266 1.92785 15.9004 2.80681 15.9004 3.83333V12.1667C15.9004 13.2071 15.1355 14.0895 13.6057 14.814C12.0757 15.5383 10.2071 15.9004 8.00003 15.9004ZM8.00003 5.50896C9.22822 5.50896 10.4595 5.33389 11.6938 4.98375C12.9281 4.63347 13.6334 4.25694 13.8098 3.85417C13.6334 3.45139 12.9277 3.0734 11.6925 2.72021C10.4572 2.36687 9.22642 2.19021 8.00003 2.19021C6.75975 2.19021 5.53586 2.36535 4.32836 2.71562C3.121 3.0659 2.40829 3.44542 2.19023 3.85417C2.40037 4.27083 3.10718 4.65083 4.31065 4.99417C5.51426 5.33736 6.74405 5.50896 8.00003 5.50896ZM8.00003 9.63125C8.55975 9.63125 9.10656 9.60153 9.64044 9.54208C10.1742 9.48264 10.6857 9.39889 11.1748 9.29083C11.664 9.18264 12.1312 9.04826 12.5765 8.88771C13.0219 8.72701 13.433 8.5416 13.8098 8.33146V6.34958C13.433 6.54403 13.0259 6.71569 12.5884 6.86458C12.1509 7.01347 11.6895 7.13806 11.2042 7.23833C10.7191 7.33847 10.2095 7.41438 9.67565 7.46604C9.1419 7.51771 8.58336 7.54354 8.00003 7.54354C7.43239 7.54354 6.87669 7.51771 6.33294 7.46604C5.78919 7.41438 5.27273 7.33646 4.78357 7.23229C4.2944 7.12813 3.83065 7.00167 3.39232 6.85292C2.95385 6.70403 2.55315 6.53625 2.19023 6.34958V8.33146C2.54537 8.53382 2.94211 8.71729 3.38044 8.88187C3.81892 9.04632 4.28662 9.18264 4.78357 9.29083C5.28051 9.39889 5.80086 9.48264 6.34461 9.54208C6.8885 9.60153 7.4403 9.63125 8.00003 9.63125ZM8.00003 13.8098C8.61531 13.8098 9.24496 13.7631 9.88899 13.6698C10.533 13.5765 11.1289 13.4519 11.6767 13.2963C12.2243 13.1404 12.6916 12.9618 13.0784 12.7604C13.4652 12.559 13.709 12.3542 13.8098 12.1458V10.4575C13.4408 10.6597 13.0375 10.8412 12.6 11.0019C12.1625 11.1624 11.6973 11.2948 11.2042 11.399C10.7111 11.5031 10.1977 11.583 9.66399 11.6385C9.1301 11.6941 8.57544 11.7219 8.00003 11.7219C7.43239 11.7219 6.87669 11.6941 6.33294 11.6385C5.78919 11.583 5.27079 11.4992 4.77773 11.3873C4.28468 11.2752 3.81892 11.1408 3.38044 10.9842C2.94211 10.8275 2.54537 10.648 2.19023 10.4456V12.1667C2.28329 12.3671 2.52169 12.5645 2.90544 12.759C3.28919 12.9534 3.75489 13.1285 4.30253 13.2844C4.8503 13.4402 5.44968 13.5667 6.10065 13.664C6.75162 13.7612 7.38475 13.8098 8.00003 13.8098Z"
                fill="currentColor"
              />
            </svg>
          }
          testId="chip-display-your stack"
          animated={true}
          useOdometer={true}
        />
      </div>

      {/* Current Bet Display - Top Right */}
      <div className="fixed top-4 right-4 z-10">
        <StatDisplay
          value={currentBet}
          label={gamePhase === "betting" ? "CURRENT BET" : "CURRENT POT"}
          labelPosition="below"
          icon={
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8.00003 15.9004C5.78503 15.9004 3.91454 15.5383 2.38857 14.814C0.862596 14.0895 0.0996094 13.2071 0.0996094 12.1667V3.83333C0.0996094 2.80681 0.871484 1.92785 2.41523 1.19646C3.95912 0.465207 5.82072 0.0995831 8.00003 0.0995831C10.1716 0.0995831 12.0311 0.465207 13.5788 1.19646C15.1266 1.92785 15.9004 2.80681 15.9004 3.83333V12.1667C15.9004 13.2071 15.1355 14.0895 13.6057 14.814C12.0757 15.5383 10.2071 15.9004 8.00003 15.9004ZM8.00003 5.50896C9.22822 5.50896 10.4595 5.33389 11.6938 4.98375C12.9281 4.63347 13.6334 4.25694 13.8098 3.85417C13.6334 3.45139 12.9277 3.0734 11.6925 2.72021C10.4572 2.36687 9.22642 2.19021 8.00003 2.19021C6.75975 2.19021 5.53586 2.36535 4.32836 2.71562C3.121 3.0659 2.40829 3.44542 2.19023 3.85417C2.40037 4.27083 3.10718 4.65083 4.31065 4.99417C5.51426 5.33736 6.74405 5.50896 8.00003 5.50896ZM8.00003 9.63125C8.55975 9.63125 9.10656 9.60153 9.64044 9.54208C10.1742 9.48264 10.6857 9.39889 11.1748 9.29083C11.664 9.18264 12.1312 9.04826 12.5765 8.88771C13.0219 8.72701 13.433 8.5416 13.8098 8.33146V6.34958C13.433 6.54403 13.0259 6.71569 12.5884 6.86458C12.1509 7.01347 11.6895 7.13806 11.2042 7.23833C10.7191 7.33847 10.2095 7.41438 9.67565 7.46604C9.1419 7.51771 8.58336 7.54354 8.00003 7.54354C7.43239 7.54354 6.87669 7.51771 6.33294 7.46604C5.78919 7.41438 5.27273 7.33646 4.78357 7.23229C4.2944 7.12813 3.83065 7.00167 3.39232 6.85292C2.95385 6.70403 2.55315 6.53625 2.19023 6.34958V8.33146C2.54537 8.53382 2.94211 8.71729 3.38044 8.88187C3.81892 9.04632 4.28662 9.18264 4.78357 9.29083C5.28051 9.39889 5.80086 9.48264 6.34461 9.54208C6.8885 9.60153 7.4403 9.63125 8.00003 9.63125ZM8.00003 13.8098C8.61531 13.8098 9.24496 13.7631 9.88899 13.6698C10.533 13.5765 11.1289 13.4519 11.6767 13.2963C12.2243 13.1404 12.6916 12.9618 13.0784 12.7604C13.4652 12.559 13.709 12.3542 13.8098 12.1458V10.4575C13.4408 10.6597 13.0375 10.8412 12.6 11.0019C12.1625 11.1624 11.6973 11.2948 11.2042 11.399C10.7111 11.5031 10.1977 11.583 9.66399 11.6385C9.1301 11.6941 8.57544 11.7219 8.00003 11.7219C7.43239 11.7219 6.87669 11.6941 6.33294 11.6385C5.78919 11.583 5.27079 11.4992 4.77773 11.3873C4.28468 11.2752 3.81892 11.1408 3.38044 10.9842C2.94211 10.8275 2.54537 10.648 2.19023 10.4456V12.1667C2.28329 12.3671 2.52169 12.5645 2.90544 12.759C3.28919 12.9534 3.75489 13.1285 4.30253 13.2844C4.8503 13.4402 5.44968 13.5667 6.10065 13.664C6.75162 13.7612 7.38475 13.8098 8.00003 13.8098Z"
                fill="currentColor"
              />
            </svg>
          }
          testId="current-bet-display"
          animated={false}
          onClick={gamePhase === "betting" && currentBet > 0 ? () => setBet(0) : undefined}
        />
      </div>

      {/* Main Game Area */}
      <div className="flex-1 flex flex-col justify-center px-4 pbdis-2">
        {/* Game Board */}
        {(gamePhase === "dealing" ||
          gamePhase === "playing" ||
          gamePhase === "dealer" ||
          gamePhase === "ended") && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="mb-6"
          >
            <GameBoard
              dealerHand={dealerHand}
              playerHands={playerHands}
              activeHandIndex={activeHandIndex}
              gamePhase={gamePhase}
              message={message}
            />
          </motion.div>
        )}

        {/* Betting Interface */}
        {gamePhase === "betting" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6"
          >
            <BettingInterface
              currentBet={currentBet}
              maxBet={maxBet}
              potentialMaxBet={potentialMaxBet}
              minBet={1}
              chipStack={chipStack}
              wagerPower={wagerPower}
              handsPlayed={handsPlayed}
              onBetChange={setBet}
              onConfirmBet={confirmBet}
              onCurrentBetUpdate={() =>
                setCurrentBetAnimationTrigger((prev) => prev + 1)
              }
              onCashOut={handleCashOut}
              disabled={chipStack === 0}
            />
          </motion.div>
        )}

        {/* Action Buttons */}
        {gamePhase === "playing" && availableActions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="mb-6"
          >
            <ActionButtons
              availableActions={availableActions}
              onAction={handleAction}
            />
          </motion.div>
        )}

        {/* Game Over / Continue */}
        {(gamePhase === "ended" ||
          (gamePhase === "dealer" &&
            !dealerHand.cards.some((card) => card.hidden))) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex gap-4 justify-center"
          >
            {chipStack > 0 ? (
              <Button
                variant="default"
                size="lg"
                onClick={() => {
                  console.log("New hand started");
                  startNewRound();
                }}
                className="h-14 px-8 font-bold text-lg rounded-full border-4 border-black shadow-lg"
                data-testid="button-new-hand"
              >
                NEW HAND
              </Button>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-2xl font-bold text-destructive">
                  Game Over!
                </div>
                <Button
                  variant="destructive"
                  size="lg"
                  onClick={resetGame}
                  className="h-14 px-8 font-bold text-lg rounded-full border-4 border-black shadow-lg"
                  data-testid="button-restart-game"
                >
                  PLAY AGAIN
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* High Score Dialog */}
      <HighScoreDialog
        open={showHighScoreDialog}
        onOpenChange={(open) => {
          setShowHighScoreDialog(open);
          if (!open) {
            // Clear pending score data when dialog closes
            setPendingScoreData(null);
          }
        }}
        finalChipStack={pendingScoreData?.finalChipStack ?? chipStack}
        handsPlayed={pendingScoreData?.handsPlayed ?? handsPlayed}
        maxWagerPower={pendingScoreData?.maxWagerPower ?? wagerPower}
        gameToken={gameToken}
        onResetGame={resetGame}
      />

      {/* Insurance Modal */}
      <InsuranceModal
        isOpen={showInsuranceModal}
        onClose={() => setShowInsuranceModal(false)}
        onTakeInsurance={handleTakeInsurance}
        onDeclineInsurance={handleDeclineInsurance}
        chipStack={chipStack}
        currentBet={currentBet}
        dealerUpCard={getDealerUpCardName()}
      />
    </div>
  );
}
