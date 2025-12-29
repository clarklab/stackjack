import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Trophy, X, Mail, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import Leaderboard from "./Leaderboard";
import ChipIcon from "./ChipIcon";
import HandsPlayedIcon from "./HandsPlayedIcon";
import Odometer from "react-odometerjs";
import "odometer/themes/odometer-theme-default.css";

interface HighScoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalChipStack: number;
  handsPlayed: number;
  maxWagerPower: number;
  gameToken: string | null;
  onResetGame?: () => void;
}

export default function HighScoreDialog({
  open,
  onOpenChange,
  finalChipStack,
  handsPlayed,
  maxWagerPower,
  gameToken,
  onResetGame,
}: HighScoreDialogProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);

  // Submit high score mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!gameToken) {
        throw new Error("Game session expired. Please refresh the page.");
      }

      const response = await fetch("/api/scores/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: finalChipStack,
          email: email.toLowerCase().trim(),
          gameToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit score");
      }

      return data;
    },
    onSuccess: (data) => {
      setHasSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/scores/leaderboard"] });
      toast({
        title: "Score Saved!",
        description:
          "Check your email to claim your spot. Don't forget to check SPAM or search for 'StackJack'.",
      });
    },
    onError: (error: any) => {
      if (error.message.includes("already submitted")) {
        toast({
          title: "Daily Score Already Submitted",
          description:
            "Check your email to claim your existing score. Check SPAM or search for 'StackJack'.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Submission Failed",
          description: error.message || "Failed to submit high score",
          variant: "destructive",
        });
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="m-0 h-[100svh] w-[100vw] rounded-none p-0 bg-card text-foreground flex flex-col overflow-scroll sm:h-auto sm:w-auto sm:max-w-md sm:rounded-xl sm:p-6 [&>button]:hidden"
        data-testid="dialog-highscore"
      >
        <motion.div
          className="flex flex-col h-[calc(100vh-1.5rem)]"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 420,
            damping: 28,
            mass: 0.8,
          }}
        >
          <DialogHeader className="px-4 pt-3 sm:border-b-0 sm:px-0 sm:py-0 relative">
            <DialogTitle className="flex items-center gap-2 text-2xl font-black">
              <Trophy className="h-6 w-6 text-yellow-500" />
              The Cashier's Cage
            </DialogTitle>
            <DialogClose className="absolute right-4 top-3 sm:right-0 sm:top-0 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none">
              <X className="h-5 w-5" strokeWidth={3} />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 sm:p-0 space-y-2 mt-2">
            {/* Score Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-lg p-4 border border-gray-200"
            >
              <div className="grid grid-cols-2 gap-8 text-center">
                <div>
                  <div className="flex items-center justify-center mb-1">
                    <ChipIcon className="h-4 w-4 text-primary mr-1" />
                    <div className="text-2xl font-bold text-primary">
                      <Odometer value={finalChipStack} format="(,ddd)" duration={500} />
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Final Chips
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-center mb-1">
                    <HandsPlayedIcon className="h-4 w-4 text-blue-500 mr-1" />
                    <div className="text-2xl font-bold text-blue-500">
                      {handsPlayed}
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Hands Played
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Daily Leaderboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-h-80 overflow-y-scroll"
            >
              <Leaderboard />
            </motion.div>

            {/* Email Submission Form */}
            {hasSubmitted ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-3"
              >
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                <p className="text-sm font-semibold text-green-600">
                  Score Saved Successfully!
                </p>
                <p className="text-xs text-muted-foreground">
                  Check your email to claim your spot on the leaderboard.
                </p>
                <p className="text-xs text-muted-foreground italic">
                  Make sure to check your SPAM folder, or search for
                  "StackJack".
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <p className="text-sm text-center text-muted-foreground">
                  Enter your email to save your score
                </p>
                <form onSubmit={handleSubmit} className="flex space-x-3">
                  <div className="relative w-full">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 py-6 rounded-full border-2 border-black text-lg"
                      disabled={submitMutation.isPending}
                      data-testid="input-email"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending || !email}
                    className="py-3 rounded-full border-2 border-black font-bold text-lg !mt-0"
                    data-testid="button-submit-score"
                  >
                    {submitMutation.isPending ? "Saving..." : "Save Score"}
                  </Button>
                </form>
                <p className="text-xs text-center text-muted-foreground">
                  One score per email per day • Click the link in your email to
                  claim
                </p>
              </motion.div>
            )}

            {/* Reset Game Link */}
            {onResetGame && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-center pt-4 border-t border-gray-200"
              >
                <button
                  onClick={() => setShowResetConfirmation(true)}
                  className="text-destructive hover:underline text-sm font-semibold"
                  data-testid="button-reset-game"
                >
                  RESET GAME
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      </DialogContent>

      {/* Reset Confirmation Dialog */}
      <Dialog
        open={showResetConfirmation}
        onOpenChange={setShowResetConfirmation}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Reset Game?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              This will clear your chip stack, hands played, and start a
              completely fresh game. This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowResetConfirmation(false)}
                className="rounded-full border-2 border-black font-bold"
                data-testid="button-cancel-reset"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setShowResetConfirmation(false);
                  onOpenChange(false);
                  onResetGame?.();
                }}
                className="rounded-full border-2 border-black font-bold"
                data-testid="button-confirm-reset"
              >
                Reset Game
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
