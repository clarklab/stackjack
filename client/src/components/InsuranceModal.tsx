import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface InsuranceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTakeInsurance: () => void;
  onDeclineInsurance: () => void;
  chipStack: number;
  currentBet: number;
  dealerUpCard: string; // For display purposes (e.g., "Ace of Hearts")
}

export default function InsuranceModal({
  isOpen,
  onClose,
  onTakeInsurance,
  onDeclineInsurance,
  chipStack,
  currentBet,
  dealerUpCard
}: InsuranceModalProps) {
  const insuranceCost = Math.floor(currentBet / 2);
  const canAffordInsurance = chipStack >= insuranceCost;

  const handleTakeInsurance = () => {
    onTakeInsurance();
    onClose();
  };

  const handleDeclineInsurance = () => {
    onDeclineInsurance();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto bg-card border-4 border-black rounded-xl shadow-2xl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold text-foreground">
            Insurance?
          </DialogTitle>
          <DialogDescription className="text-lg text-muted-foreground">
            Dealer shows {dealerUpCard}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 p-4">
          <div className="text-center">
            <p className="text-base text-foreground mb-2">
              Protect against dealer blackjack?
            </p>
            <p className="text-sm text-muted-foreground">
              Cost: <span className="font-bold text-primary">{insuranceCost} chips</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Pays 2:1 if dealer has blackjack
            </p>
          </div>

          <div className="flex gap-3 justify-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                variant="outline"
                size="lg"
                onClick={handleDeclineInsurance}
                className="h-12 px-6 font-bold text-lg rounded-full border-4 border-black shadow-lg"
                data-testid="button-decline-insurance"
              >
                NO
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Button
                variant="default"
                size="lg"
                disabled={!canAffordInsurance}
                onClick={handleTakeInsurance}
                className="h-12 px-6 font-bold text-lg rounded-full border-4 border-black shadow-lg"
                data-testid="button-take-insurance"
              >
                YES
              </Button>
            </motion.div>
          </div>

          {!canAffordInsurance && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-destructive text-center"
            >
              Insufficient chips for insurance
            </motion.p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}