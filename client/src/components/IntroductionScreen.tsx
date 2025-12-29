import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";

// All game images for preloading  
import logoImage from "@assets/logo-stackjack-bb-full_1758937634924.png";
import cardBackImage from "@assets/card-bg_1758525546650.webp";
import chip1Image from "@assets/chip-1_1758261821083.png";
import chip5Image from "@assets/chip-5_1758261821084.png";
import chip10Image from "@assets/chip-10_1758261821084.png";
import chip5LockedImage from "@assets/chip-5-locked_1758262336390.png";
import chip10LockedImage from "@assets/chip-10-locked_1758262336390.png";
import gameLogoImage from "@assets/file_00000000433861f8980a585f4e913c69_1758169567546.png";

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

const allGameImages = [
  logoImage,
  cardBackImage,
  chip1Image,
  chip5Image,
  chip10Image,
  chip5LockedImage,
  chip10LockedImage,
  gameLogoImage,
  jackClubsImage,
  jackSpadesImage,
  jackHeartsImage,
  jackDiamondsImage,
  queenClubsImage,
  queenSpadesImage,
  queenHeartsImage,
  queenDiamondsImage,
  kingClubsImage,
  kingSpadesImage,
  kingHeartsImage,
  kingDiamondsImage,
];

export default function IntroductionScreen() {
  const [, setLocation] = useLocation();
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const startGame = () => {
    setLocation("/game");
  };

  // Preload all game images
  useEffect(() => {
    const loadImages = async () => {
      const imagePromises = allGameImages.map((src, index) => {
        return new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            setLoadingProgress((prev) => {
              const newProgress = Math.min(
                ((index + 1) / allGameImages.length) * 100,
                100,
              );
              return newProgress;
            });
            resolve();
          };
          img.onerror = () => {
            console.warn(`Failed to load image: ${src}`);
            setLoadingProgress((prev) => {
              const newProgress = Math.min(
                ((index + 1) / allGameImages.length) * 100,
                100,
              );
              return newProgress;
            });
            resolve(); // Continue even if some images fail
          };
          img.src = src;
        });
      });

      try {
        await Promise.all(imagePromises);
        // Small delay to ensure smooth transition
        setTimeout(() => {
          setImagesLoaded(true);
        }, 200);
      } catch (error) {
        console.error("Error preloading images:", error);
        setImagesLoaded(true); // Still allow the game to start
      }
    };

    loadImages();
  }, []);

  const gameRules = [
    {
      title: "Build Your Stack",
      description:
        "It's blackjack. 21. You start with only 10 chips. How high can you grow your stack?",
    },
    {
      title: "Manage Your Bets",
      description:
        "You can wager 3 chips per hand. The longer you survive, the more you can bet.",
    },
    {
      title: "Can you beat The Boys?",
      description:
        '"Cash Out" when you\'ve had enough. Log only one high score per day. High stack wins.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex flex-col items-center justify-center p-6">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-8"
      >
        <img
          src={logoImage}
          alt="StackJack Logo"
          className="w-80 h-auto max-w-full"
          data-testid="intro-logo"
        />
      </motion.div>
      {/* Game Rules */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="w-full max-w-md space-y-4 mt-[-16px] mb-[-16px]"
      >
        {gameRules.map((rule, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
            className="bg-white rounded-2xl border-4 border-black p-4 shadow-lg"
            data-testid={`rule-${index}`}
          >
            <div className="flex items-start gap-3">
              <Badge
                variant="default"
                className="text-lg font-black rounded-full border-3 border-black w-12 h-12 flex items-center justify-center flex-shrink-0"
              >
                {index === 0 ? (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M8.00003 15.9004C5.78503 15.9004 3.91454 15.5383 2.38857 14.814C0.862596 14.0895 0.0996094 13.2071 0.0996094 12.1667V3.83333C0.0996094 2.80681 0.871484 1.92785 2.41523 1.19646C3.95912 0.465207 5.82072 0.0995831 8.00003 0.0995831C10.1716 0.0995831 12.0311 0.465207 13.5788 1.19646C15.1266 1.92785 15.9004 2.80681 15.9004 3.83333V12.1667C15.9004 13.2071 15.1355 14.0895 13.6057 14.814C12.0757 15.5383 10.2071 15.9004 8.00003 15.9004ZM8.00003 5.50896C9.22822 5.50896 10.4595 5.33389 11.6938 4.98375C12.9281 4.63347 13.6334 4.25694 13.8098 3.85417C13.6334 3.45139 12.9277 3.0734 11.6925 2.72021C10.4572 2.36687 9.22642 2.19021 8.00003 2.19021C6.75975 2.19021 5.53586 2.36535 4.32836 2.71562C3.121 3.0659 2.40829 3.44542 2.19023 3.85417C2.40037 4.27083 3.10718 4.65083 4.31065 4.99417C5.51426 5.33736 6.74405 5.50896 8.00003 5.50896ZM8.00003 9.63125C8.55975 9.63125 9.10656 9.60153 9.64044 9.54208C10.1742 9.48264 10.6857 9.39889 11.1748 9.29083C11.664 9.18264 12.1312 9.04826 12.5765 8.88771C13.0219 8.72701 13.433 8.5416 13.8098 8.33146V6.34958C13.433 6.54403 13.0259 6.71569 12.5884 6.86458C12.1509 7.01347 11.6895 7.13806 11.2042 7.23833C10.7191 7.33847 10.2095 7.41438 9.67565 7.46604C9.1419 7.51771 8.58336 7.54354 8.00003 7.54354C7.43239 7.54354 6.87669 7.51771 6.33294 7.46604C5.78919 7.41438 5.27273 7.33646 4.78357 7.23229C4.2944 7.12813 3.83065 7.00167 3.39232 6.85292C2.95385 6.70403 2.55315 6.53625 2.19023 6.34958V8.33146C2.54537 8.53382 2.94211 8.71729 3.38044 8.88187C3.81892 9.04632 4.28662 9.18264 4.78357 9.29083C5.28051 9.39889 5.80086 9.48264 6.34461 9.54208C6.8885 9.60153 7.4403 9.63125 8.00003 9.63125ZM8.00003 13.8098C8.61531 13.8098 9.24496 13.7631 9.88899 13.6698C10.533 13.5765 11.1289 13.4519 11.6767 13.2963C12.2243 13.1404 12.6916 12.9618 13.0784 12.7604C13.4652 12.559 13.709 12.3542 13.8098 12.1458V10.4575C13.4408 10.6597 13.0375 10.8412 12.6 11.0019C12.1625 11.1624 11.6973 11.2948 11.2042 11.399C10.7111 11.5031 10.1977 11.583 9.66399 11.6385C9.1301 11.6941 8.57544 11.7219 8.00003 11.7219C7.43239 11.7219 6.87669 11.6941 6.33294 11.6385C5.78919 11.583 5.27079 11.4992 4.77773 11.3873C4.28468 11.2752 3.81892 11.1408 3.38044 10.9842C2.94211 10.8275 2.54537 10.648 2.19023 10.4456V12.1667C2.28329 12.3671 2.52169 12.5645 2.90544 12.759C3.28919 12.9534 3.75489 13.1285 4.30253 13.2844C4.8503 13.4402 5.44968 13.5667 6.10065 13.664C6.75162 13.7612 7.38475 13.8098 8.00003 13.8098Z"
                      fill="white"
                    />
                  </svg>
                ) : index === 1 ? (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 19 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M13.1667 15.5725V2.42749C13.7271 2.42749 14.2058 2.62409 14.6029 3.01728C14.9999 3.41034 15.1983 3.88707 15.1983 4.44749V13.5408C15.1983 14.0994 14.9994 14.5777 14.6017 14.9756C14.2038 15.3735 13.7254 15.5725 13.1667 15.5725ZM2.33333 17.6042C1.72597 17.6042 1.20611 17.3879 0.77375 16.9554C0.34125 16.5229 0.125 16.003 0.125 15.3958V2.60416C0.125 1.99693 0.34125 1.47707 0.77375 1.04457C1.20611 0.612073 1.72597 0.395823 2.33333 0.395823H9.29167C9.89889 0.395823 10.4188 0.612073 10.8513 1.04457C11.2838 1.47707 11.5 1.99693 11.5 2.60416V15.3958C11.5 16.003 11.2838 16.5229 10.8513 16.9554C10.4188 17.3879 9.89889 17.6042 9.29167 17.6042H2.33333ZM16.865 13.5289V4.44749C17.2593 4.44749 17.5957 4.58867 17.8742 4.87103C18.1525 5.15325 18.2917 5.49152 18.2917 5.88582V12.1023C18.2917 12.4985 18.153 12.8354 17.8756 13.1129C17.5983 13.3903 17.2614 13.5289 16.865 13.5289ZM2.33333 15.4429H9.29167V2.60416H2.33333V15.4429Z"
                      fill="white"
                    />
                  </svg>
                ) : index === 2 ? (
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 20 21"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9.79902 20.1287L0.799024 11.2287L5.79902 5.12868H13.799L18.799 11.2287L9.79902 20.1287ZM2.37402 5.12868L0.249023 3.00368L1.67402 1.60369L3.79902 3.72869L2.37402 5.12868ZM8.79902 3.12868V0.128685H10.799V3.12868H8.79902ZM17.174 5.12868L15.749 3.70369L17.874 1.57869L19.299 3.00368L17.174 5.12868ZM9.79902 17.3287L15.049 12.1287H4.54902L9.79902 17.3287ZM6.74902 7.12868L4.27402 10.1287H15.324L12.849 7.12868H6.74902Z"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </Badge>
              <div>
                <h3 className="font-bold text-lg text-gray-900 mb-1">
                  {rule.title}
                </h3>
                <p className="text-sm text-gray-600">{rule.description}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
      {/* Start Game Button or Loading */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: 0.6,
          delay: 0.8,
          type: "spring",
          stiffness: 200,
        }}
      >
        {!imagesLoaded ? (
          <div className="mt-[32px] mb-[32px] text-center">
            <div className="bg-white rounded-full border-6 border-black p-6 shadow-2xl min-w-64 h-16 flex items-center justify-center">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-3 border-black border-t-transparent rounded-full animate-spin"></div>
                <span className="text-black font-black text-lg">
                  Loading... {Math.round(loadingProgress)}%
                </span>
              </div>
            </div>
            <div className="mt-4 w-64 bg-gray-200 rounded-full h-2 border-2 border-black">
              <motion.div
                className="bg-gradient-to-r from-orange-400 to-red-500 h-full rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: `${loadingProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        ) : (
          <Button
            onClick={startGame}
            size="lg"
            className="
              mt-[32px] mb-[32px]
              px-12 py-6 text-2xl font-black 
              rounded-full border-6 border-black
              bg-gradient-to-r from-orange-400 to-red-500
              hover:from-orange-500 hover:to-red-600
              text-white shadow-2xl
              transform transition-all duration-200
              hover:scale-105 active:scale-95
              min-w-64 h-16
            "
            data-testid="button-start-game"
          >
            START GAME
          </Button>
        )}
      </motion.div>
      {/* Subtitle */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.2 }}
        className="mt-6 text-center"
      >
        <p className="text-sm text-gray-600 font-semibold">
          StackJack, daily blackjack from wims.vc
        </p>
      </motion.div>
    </div>
  );
}
