import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import ChipUnlockModal from "./ChipUnlockModal";
import { useSound } from "@/hooks/useSound";
import chip1Image from "@assets/chip-1_1758261821083.png";
import chip5Image from "@assets/chip-5_1758261821084.png";
import chip10Image from "@assets/chip-10_1758261821084.png";
import chip5LockedImage from "@assets/chip-5-locked_1758262336390.png";
import chip10LockedImage from "@assets/chip-10-locked_1758262336390.png";
import chipSoundFile from "@assets/chip_1758171050327.mp3";
import gameLogoImage from "@assets/file_00000000433861f8980a585f4e913c69_1758169567546.png";

// Icon components
const CoinStackIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="inline-block mr-1"
  >
    <path
      d="M8.00003 15.9004C5.78503 15.9004 3.91454 15.5383 2.38857 14.814C0.862596 14.0895 0.0996094 13.2071 0.0996094 12.1667V3.83333C0.0996094 2.8068 0.871484 1.92784 2.41523 1.19645C3.95912 0.465203 5.82072 0.0995789 8.00003 0.0995789C10.1716 0.0995789 12.0311 0.465203 13.5788 1.19645C15.1266 1.92784 15.9004 2.8068 15.9004 3.83333V12.1667C15.9004 13.2071 15.1266 14.0895 13.5788 14.814C12.0311 15.5383 10.1716 15.9004 8.00003 15.9004Z"
      fill="currentColor"
    />
  </svg>
);

const HandIcon = () => (
  <svg
    width="19"
    height="18"
    viewBox="0 0 19 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="inline-block mr-1"
  >
    <path
      d="M13.1667 15.5725V2.42749C13.7271 2.42749 14.2058 2.62409 14.6029 3.01728C14.9999 3.41034 15.1983 3.88707 15.1983 4.44749V13.5408C15.1983 14.0994 14.9994 14.5777 14.6017 14.9756C14.2038 15.3735 13.7254 15.5725 13.1667 15.5725ZM2.33333 17.6042C1.72597 17.6042 1.20611 17.3879 0.77375 16.9554C0.34125 16.5229 0.125 16.003 0.125 15.3958V2.60416C0.125 1.99694 0.34125 1.47708 0.77375 1.04458C1.20611 0.612083 1.72597 0.395833 2.33333 0.395833H10.8333C11.4407 0.395833 11.9605 0.612083 12.3929 1.04458C12.8254 1.47708 13.0417 1.99694 13.0417 2.60416V15.3958C13.0417 16.003 12.8254 16.5229 12.3929 16.9554C11.9605 17.3879 11.4407 17.6042 10.8333 17.6042H2.33333Z"
      fill="currentColor"
    />
  </svg>
);

const DealIcon = () => (
  <svg
    width="134"
    height="134"
    viewBox="0 0 134 134"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-2"
  >
    <path
      d="M114.063 40.432C114 40.3539 113.943 40.2601 113.865 40.1872C113.787 40.1091 113.698 40.0518 113.615 39.9841C110.141 36.5466 106.188 33.5986 101.865 31.2393C99.5055 26.9163 96.5575 22.9633 93.12 19.4893C93.0471 19.4007 92.995 19.3174 92.9169 19.2393C92.8388 19.1611 92.7503 19.1039 92.6669 19.0362C83.2555 9.73402 70.3283 3.97882 56.0789 3.97882C41.8296 3.97882 28.9016 9.73402 19.4909 19.0362C19.4024 19.1091 19.319 19.1612 19.2409 19.2393C19.1628 19.3174 19.1055 19.4059 19.0378 19.4893C9.73567 28.9007 3.98047 41.8279 3.98047 56.0773C3.98047 70.3266 9.73567 83.2546 19.0378 92.6706C19.1107 92.7487 19.1628 92.8373 19.2409 92.9154C19.319 92.9935 19.4076 93.0508 19.4857 93.1185C22.9597 96.556 26.9232 99.504 31.2409 101.863C33.6002 106.191 36.5586 110.145 39.9961 113.619C40.0586 113.697 40.1159 113.785 40.194 113.863C40.2669 113.936 40.3503 113.988 40.4284 114.061C49.8503 123.363 62.7724 129.119 77.0324 129.119C91.2831 129.119 104.21 123.369 113.62 114.061C113.709 113.999 113.792 113.941 113.87 113.863C113.949 113.785 114.006 113.697 114.068 113.613C123.376 104.202 129.126 91.2746 129.126 77.0253C129.12 62.7746 123.375 49.8426 114.063 40.432ZM110.948 48.6402C116.604 55.3955 120.282 63.8376 121.099 73.1043H110.032C109.657 69.896 108.818 66.8282 107.584 63.9688C107.974 61.3958 108.177 58.7605 108.177 56.0781C108.177 54.5729 108.115 53.0833 107.98 51.6093L110.948 48.6402ZM65.0216 99.4109C63.3809 99.7495 61.7038 99.9995 60.0008 100.151V89.088C66.2352 88.3484 71.9434 85.8797 76.6368 82.1765L84.4545 89.9942C78.9493 94.6088 72.3129 97.9109 65.0216 99.4109ZM82.1829 76.6349C85.886 71.9422 88.3548 66.2338 89.0944 59.9989H95.8652C97.2454 61.5197 98.4381 63.2072 99.4173 65.0197C97.9173 72.3114 94.6152 78.9464 90.0058 84.457L82.1829 76.6349ZM82.1829 35.5202L84.3236 33.3796L90.011 27.7025C92.386 30.541 94.4173 33.6869 96.037 37.0774C97.787 40.7337 99.0422 44.6608 99.7245 48.7857C99.912 49.9003 100.053 51.0201 100.157 52.1606H89.0995C88.8234 49.8637 88.3234 47.645 87.5995 45.52C86.3703 41.8585 84.5162 38.4838 82.1829 35.5202ZM60.0002 12.0096C69.2606 12.8273 77.7082 16.5044 84.4536 22.1502L81.49 25.1242L76.6358 29.9784C74.3598 28.1815 71.8441 26.6762 69.1462 25.5253C66.2817 24.2857 63.2192 23.4472 60.0004 23.0722L60.0002 12.0096ZM56.0784 30.6762C60.4169 30.6762 64.5002 31.7648 68.0784 33.697C69.8961 34.671 71.5836 35.8689 73.1044 37.2492C77.2762 41.02 80.2033 46.1658 81.146 51.9625C81.3647 53.3062 81.4845 54.6761 81.4845 56.0822C81.4845 70.0929 70.0886 81.4889 56.0778 81.4889C54.6716 81.4889 53.3018 81.3691 51.9581 81.1504C46.1612 80.2077 41.0154 77.2858 37.2448 73.1088C35.8645 71.588 34.6666 69.9005 33.6926 68.0828C31.7656 64.5046 30.6718 60.4213 30.6718 56.0828C30.6718 54.9994 30.7448 53.9265 30.875 52.8745C32.3176 41.4214 41.4166 32.3278 52.8643 30.8852C53.9216 30.7445 54.995 30.6762 56.0784 30.6762ZM52.1565 12.0096V23.0669C45.9221 23.8065 40.2138 26.2752 35.5205 29.9784L27.7028 22.1502C34.4476 16.4992 42.8965 12.8221 52.1565 12.0096ZM22.1512 27.7029L29.9793 35.5206C26.2762 40.2133 23.8074 45.9217 23.0678 52.1566H12.0105C12.823 42.8962 16.5001 34.4483 22.1512 27.7029ZM22.1564 84.4522C16.5001 77.7074 12.823 69.2589 12.0053 59.9989H23.0626C23.4376 63.2125 24.2762 66.2801 25.5157 69.1448C26.6667 71.8426 28.172 74.3584 29.9688 76.6344L25.1146 81.4885L22.1564 84.4522ZM27.7033 89.9992L35.521 82.1814C38.4846 84.52 41.8596 86.3689 45.5106 87.5929C47.6357 88.3169 49.8544 88.8169 52.1513 89.0929V100.15C51.0159 100.046 49.8909 99.9055 48.7764 99.718C44.6513 99.0357 40.7138 97.7753 37.0576 96.0253C33.6878 94.416 30.5418 92.3845 27.7033 89.9992ZM73.1046 121.098C63.8442 120.28 55.3966 116.603 48.6406 110.947L51.6042 107.983C53.0782 108.119 54.5678 108.181 56.073 108.181C58.7553 108.181 61.3908 107.978 63.9637 107.587C66.8282 108.817 69.8908 109.66 73.0992 110.035L73.1046 121.098ZM92.678 93.1192C92.7561 93.0463 92.8446 92.9942 92.9228 92.9161C93.0009 92.8379 93.0582 92.7494 93.1259 92.6713C96.7404 89.015 99.8237 84.8223 102.23 80.2234C100.787 91.6765 91.6831 100.781 80.23 102.223C84.8237 99.8171 89.0218 96.7389 92.678 93.1192ZM80.9488 121.098V110.03C87.1832 109.291 92.8862 106.832 97.5848 103.129L105.402 110.947C98.6577 116.603 90.2141 120.28 80.9488 121.098ZM110.949 105.405L103.131 97.5868C106.834 92.8889 109.298 87.1857 110.032 80.9508H121.1C120.282 90.2112 116.605 98.6538 110.949 105.405Z"
      fill="currentColor"
    />
  </svg>
);

interface BettingInterfaceProps {
  currentBet: number;
  maxBet: number;
  potentialMaxBet: number;
  minBet: number;
  chipStack: number;
  wagerPower: number;
  handsPlayed: number;
  onBetChange: (amount: number) => void;
  onConfirmBet: () => void;
  onCurrentBetUpdate?: () => void;
  onCashOut?: () => void;
  disabled?: boolean;
}

const chipValues = [10, 5, 1];

const getChipImage = (value: number, isUnlocked: boolean) => {
  if (value === 1) return chip1Image;
  if (value === 5) return isUnlocked ? chip5Image : chip5LockedImage;
  if (value === 10) return isUnlocked ? chip10Image : chip10LockedImage;
  return chip1Image;
};

interface GhostChip {
  id: string;
  value: number;
  isUnlocked: boolean;
  startTime: number;
  chipIndex: number;
}

export default function BettingInterface({
  currentBet,
  maxBet,
  potentialMaxBet,
  minBet,
  chipStack,
  wagerPower,
  handsPlayed,
  onBetChange,
  onConfirmBet,
  onCurrentBetUpdate,
  onCashOut,
  disabled = false,
}: BettingInterfaceProps) {
  const [chipCount, setChipCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedChipValue, setSelectedChipValue] = useState(0);
  const [ghostChips, setGhostChips] = useState<GhostChip[]>([]);
  const [shouldBounceLabel, setShouldBounceLabel] = useState(false);
  const { playSound } = useSound();

  // Preload all chip images on component mount to ensure fast loading
  useEffect(() => {
    const imagesToPreload = [
      chip1Image,
      chip5Image,
      chip10Image,
      chip5LockedImage,
      chip10LockedImage,
    ];

    imagesToPreload.forEach((src) => {
      const img = new Image();
      img.src = src;
      // Force load by setting to cache
      img.onload = () => {
        // Image is now cached by the browser
      };
    });
  }, []); // Empty dependency array - only run once on mount

  // Reset chip count when bet is cleared
  useEffect(() => {
    if (currentBet === 0) {
      setChipCount(0);
    }
  }, [currentBet]);

  // Handle bouncing label animation timing
  useEffect(() => {
    let bounceTimer: NodeJS.Timeout;

    // Reset bounce state when bet is cleared (new hand)
    if (currentBet === 0) {
      setShouldBounceLabel(false);

      // Start bounce timer after 2 seconds if no bet placed
      bounceTimer = setTimeout(() => {
        if (currentBet === 0) {
          setShouldBounceLabel(true);
        }
      }, 2000);
    } else {
      // Stop bouncing once user places a bet
      setShouldBounceLabel(false);
    }

    return () => {
      if (bounceTimer) {
        clearTimeout(bounceTimer);
      }
    };
  }, [currentBet]);

  const getHandsNeededForChip = (chipValue: number) => {
    // Calculate hands needed based on chip unlock requirements
    if (chipValue === 5) {
      // 5-value chips unlock at wagerPower 2 (need 4 hands total)
      const targetHands = 4;
      return Math.max(0, targetHands - handsPlayed);
    } else if (chipValue === 10) {
      // 10-value chips unlock at wagerPower 3 (need 8 hands total)
      const targetHands = 8;
      return Math.max(0, targetHands - handsPlayed);
    }
    return 0;
  };

  const handleChipClick = (chipValue: number) => {
    const isUnlocked =
      chipValue === 1 ||
      (chipValue === 5 && wagerPower >= 2) ||
      (chipValue === 10 && wagerPower >= 3);

    if (!isUnlocked) {
      // Show modal for locked chips
      setSelectedChipValue(chipValue);
      setModalOpen(true);
      return;
    }

    // For unlocked chips, proceed with normal betting logic
    addToBet(chipValue);
  };

  const addToBet = (chipValue: number) => {
    // Allow betting 1 chip if player has >= 0.5 chips to prevent stuck states
    const effectiveChipStack = chipStack >= 0.5 ? Math.max(chipStack, 1) : chipStack;
    
    // Calculate new bet - allow betting full chipStack (all-in)
    const newBet = Math.min(
      currentBet + chipValue,
      effectiveChipStack, // Prioritize chipStack to allow all-in betting
    );

    // Only proceed if the bet actually increases
    if (newBet === currentBet) return;
    
    // Block if we already have 3 chips (physical limit)
    if (chipCount >= 3) return;

    console.log(`Adding chip value ${chipValue} to bet, new total: ${newBet}`);
    onBetChange(newBet);
    setChipCount((prev) => prev + 1);

    // Trigger Current Bet animation
    if (onCurrentBetUpdate) {
      onCurrentBetUpdate();
    }

    // Create ghost chip animation
    const isUnlocked =
      chipValue === 1 ||
      (chipValue === 5 && wagerPower >= 2) ||
      (chipValue === 10 && wagerPower >= 3);
    const chipIndex = chipValues.indexOf(chipValue);
    const ghostId = `ghost-${Date.now()}-${Math.random()}`;
    const newGhost: GhostChip = {
      id: ghostId,
      value: chipValue,
      isUnlocked,
      startTime: Date.now(),
      chipIndex,
    };

    setGhostChips((prev) => [...prev, newGhost]);

    // Remove ghost chip after animation completes
    setTimeout(() => {
      setGhostChips((prev) => prev.filter((ghost) => ghost.id !== ghostId));
    }, 800); // Match animation duration

    // Play chip sound when successfully adding to bet
    playSound(chipSoundFile, 0.6);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative w-full h-full"
      data-testid="betting-interface"
    >
      {/* Deal Button - Dead Center */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-2/3">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Button
            variant="default"
            size="lg"
            disabled={disabled || currentBet < minBet}
            onClick={() => {
              console.log(`Confirming bet: ${currentBet}`);
              onConfirmBet();
            }}
            className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-full border-4 border-black font-bold text-xl shadow-xl h-auto [&_svg]:!size-[48px]"
            data-testid="button-confirm-bet"
          >
            <DealIcon />
            {currentBet >= minBet ? "DEAL HAND" : "Place your bets!"}
          </Button>
        </motion.div>

        {/* Cash Out Link */}
        {onCashOut && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="mt-4"
          >
            <div className="text-center text-muted-foreground text-xs mb-1">
              or
            </div>
            <button
              onClick={onCashOut}
              className="text-black hover:text-gray-700 font-semibold flex items-center gap-1 justify-center text-lg transition-colors duration-200 w-full mt-2"
              data-testid="button-cash-out"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 -960 960 960"
                width="24px"
                fill="currentColor"
                className="mr-1"
              >
                <path d="M560-440q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35ZM280-320q-33 0-56.5-23.5T200-400v-320q0-33 23.5-56.5T280-800h560q33 0 56.5 23.5T920-720v320q0 33-23.5 56.5T840-320H280Zm80-80h400q0-33 23.5-56.5T840-480v-160q-33 0-56.5-23.5T760-720H360q0 33-23.5 56.5T280-640v160q33 0 56.5 23.5T360-400Zm440 240H120q-33 0-56.5-23.5T40-240v-440h80v440h680v80ZM280-400v-320 320Z" />
              </svg>
              <span>CASH OUT</span>
            </button>
            <div className="text-center text-sm opacity-50 mt-1">
              (View or Submit High Score)
            </div>
          </motion.div>
        )}
      </div>

      {/* Ghost Chips for Animation */}
      <AnimatePresence>
        {ghostChips.map((ghost) => {
          // Calculate exact position based on chip index
          // Chips are in a flex gap-3 (12px gap), each chip is w-16 (64px)
          // Position: 10 chip (index 0) at leftmost (152px), 1 chip (index 2) at rightmost (0px)
          const chipOffset =
            (chipValues.length - 1 - ghost.chipIndex) * (64 + 12); // 64px chip width + 12px gap

          return (
            <motion.div
              key={ghost.id}
              initial={{
                opacity: 0.8,
                y: 0,
                x: 0,
              }}
              animate={{
                opacity: 0,
                y: "-50vh",
                x: 0,
              }}
              transition={{
                duration: 0.8,
                ease: "easeOut",
                opacity: { duration: 0.6, ease: "easeOut" },
                y: { duration: 0.8, ease: "easeOut" },
              }}
              className="fixed w-16 h-16 pointer-events-none z-20"
              style={{
                // Position at exact chip location: bottom-4 right-4 + chip offset + label height (20px)
                bottom: "16px", // bottom-4
                right: `${16 + chipOffset}px`, // right-4 + chip offset
                transform: "translateY(20px)", // Account for label height
              }}
            >
              <img
                src={getChipImage(ghost.value, ghost.isUnlocked)}
                alt={`${ghost.value} chip ghost`}
                className="w-full h-full object-contain drop-shadow-lg"
                draggable={false}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Betting Chips - Bottom Right Corner */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="fixed bottom-4 right-4 flex flex-col items-center gap-2 z-10"
      >
        <motion.div
          className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          animate={
            shouldBounceLabel
              ? {
                  y: [0, -8, 0],
                }
              : {
                  y: 0,
                }
          }
          transition={{
            duration: 0.6,
            ease: "easeInOut",
            repeat: shouldBounceLabel ? Infinity : 0,
            repeatType: "loop",
          }}
        >
          BETTING CHIPS
        </motion.div>
        <div className="flex gap-3">
          {chipValues.map((value) => {
            const wouldExceedMaxChips = chipCount >= 3;
            const wouldExceedStack =
              currentBet + value > Math.min(maxBet, chipStack);
            const isUnlocked =
              value === 1 ||
              (value === 5 && wagerPower >= 2) ||
              (value === 10 && wagerPower >= 3);

            const isDisabled =
              disabled ||
              (wouldExceedMaxChips && isUnlocked) ||
              (wouldExceedStack && isUnlocked);
            const canInteract = !isDisabled;

            return (
              <motion.button
                key={value}
                disabled={isDisabled}
                onClick={() => handleChipClick(value)}
                className={`
                  w-16 h-16 
                  rounded-full 
                  transition-all duration-200
                  ${isDisabled ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
                  ${!isUnlocked && canInteract ? "opacity-60" : ""}
                  ${canInteract ? "hover-elevate" : ""}
                `}
                data-testid={`chip-${value}`}
                whileHover={
                  canInteract
                    ? {
                        scale: 1.1,
                        rotate: 4,
                        transition: { duration: 0.2 },
                      }
                    : {}
                }
                whileTap={
                  canInteract
                    ? {
                        scale: 0.95,
                        rotate: -4,
                        transition: { duration: 0.1 },
                      }
                    : {}
                }
                animate={{ rotate: 0 }}
                transition={{
                  rotate: { duration: 0.3, ease: "easeOut" },
                  scale: { duration: 0.2 },
                }}
              >
                <img
                  src={getChipImage(value, isUnlocked)}
                  alt={`${value} chip${!isUnlocked ? " (locked)" : ""}`}
                  className="w-full h-full object-contain drop-shadow-lg"
                  draggable={false}
                />
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      <ChipUnlockModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        handsNeeded={getHandsNeededForChip(selectedChipValue)}
        chipValue={selectedChipValue}
      />
    </motion.div>
  );
}
