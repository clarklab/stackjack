import { motion } from "framer-motion";
import StatDisplay from "./StatDisplay";
import SpeechBubble from "./SpeechBubble";
import gameLogoImage from "@assets/logo-stackjack-gameboard_1758937835486.png";
import { useSound } from "@/hooks/useSound";

interface GameStatsProps {
  handsPlayed: number;
  chipStack: number;
  currentBet: number;
  wagerPower: number;
  gamePhase: "betting" | "dealing" | "playing" | "dealer" | "ended";
  message?: string;
  className?: string;
}

const VolumeOffIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="32px"
    viewBox="0 -960 960 960"
    width="32px"
    fill="currentColor"
  >
    <path d="m616-320-56-56 104-104-104-104 56-56 104 104 104-104 56 56-104 104 104 104-56 56-104-104-104 104Zm-496-40v-240h160l200-200v640L280-360H120Zm280-246-86 86H200v80h114l86 86v-252ZM300-480Z" />
  </svg>
);

const VolumeOnIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="32px"
    viewBox="0 -960 960 960"
    width="32px"
    fill="currentColor"
  >
    <path d="M640-440v-80h160v80H640Zm48 280-128-96 48-64 128 96-48 64Zm-80-480-48-64 128-96 48 64-128 96ZM120-360v-240h160l200-200v640L280-360H120Zm280-246-86 86H200v80h114l86 86v-252ZM300-480Z" />
  </svg>
);

export default function GameStats({
  handsPlayed,
  chipStack,
  currentBet,
  wagerPower,
  gamePhase,
  message,
  className = "",
}: GameStatsProps) {
  const handsUntilIncrease = (4 - (handsPlayed % 4)) % 4;
  const { isMuted, toggleMute } = useSound();

  return (
    <div className={`relative p-4 ${className}`}>
      {/* Top Left - Hands Played */}
      <div className="absolute top-4 left-4 flex flex-col gap-2">
        <StatDisplay
          value={handsPlayed}
          label="HANDS PLAYED"
          labelPosition="below"
          icon={
            <svg
              width="19"
              height="18"
              viewBox="0 0 19 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M13.1667 15.5725V2.42749C13.7271 2.42749 14.2058 2.62409 14.6029 3.01728C14.9999 3.41034 15.1983 3.88707 15.1983 4.44749V13.5408C15.1983 14.0994 14.9994 14.5777 14.6017 14.9756C14.2038 15.3735 13.7254 15.5725 13.1667 15.5725ZM2.33333 17.6042C1.72597 17.6042 1.20611 17.3879 0.77375 16.9554C0.34125 16.5229 0.125 16.003 0.125 15.3958V2.60416C0.125 1.99693 0.34125 1.47707 0.77375 1.04457C1.20611 0.612073 1.72597 0.395823 2.33333 0.395823H9.29167C9.89889 0.395823 10.4188 0.612073 10.8513 1.04457C11.2838 1.47707 11.5 1.99693 11.5 2.60416V15.3958C11.5 16.003 11.2838 16.5229 10.8513 16.9554C10.4188 17.3879 9.89889 17.6042 9.29167 17.6042H2.33333ZM16.865 13.5289V4.44749C17.2593 4.44749 17.5957 4.58867 17.8742 4.87103C18.1525 5.15325 18.2917 5.49152 18.2917 5.88582V12.1023C18.2917 12.4985 18.153 12.8354 17.8756 13.1129C17.5983 13.3903 17.2614 13.5289 16.865 13.5289ZM2.33333 15.4429H9.29167V2.60416H2.33333V15.4429Z"
                fill="currentColor"
              />
            </svg>
          }
          testId="hands-played"
        />

        {/* Mute Toggle Button */}
        <button
          onClick={toggleMute}
          className="opacity-50 hover:opacity-100 transition-opacity p-2 -ml-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label={isMuted ? "Unmute" : "Mute"}
          data-testid="button-mute-toggle"
        >
          {isMuted ? <VolumeOffIcon /> : <VolumeOnIcon />}
        </button>
      </div>

      {/* Center - Game Title (truly centered on page) */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex justify-center relative"
      >
        <div className="relative">
          <img
            src={gameLogoImage}
            alt="StackJack"
            className="h-24 w-auto"
            data-testid="game-title"
          />
          <SpeechBubble
            message={gamePhase === "betting" ? "Place your bets!" : message}
            isVisible={gamePhase === "betting" || !!message}
          />
        </div>
      </motion.div>
    </div>
  );
}
