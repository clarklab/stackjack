import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import chip5Image from "@assets/chip-5_1758261821084.png";
import chip10Image from "@assets/chip-10_1758261821084.png";

interface ChipUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  handsNeeded: number;
  chipValue: number;
}

export default function ChipUnlockModal({
  isOpen,
  onClose,
  handsNeeded,
  chipValue,
}: ChipUnlockModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="border-4 border-black rounded-xl bg-card shadow-2xl max-w-md [&>button]:hidden">
        <DialogHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <img
              src={chipValue === 5 ? chip5Image : chip10Image}
              alt={`${chipValue} chip`}
              className="w-24 mt-2"
            />
          </div>
          <DialogTitle className="text-2xl font-bold text-foreground text-center">
            Chip Locked!
          </DialogTitle>
          <DialogDescription className="text-lg font-semibold text-muted-foreground text-center">
            Play <span className="text-primary font-bold">{handsNeeded}</span>{" "}
            more hands to unlock the{" "}
            <span className="text-primary font-bold">{chipValue}-value</span>{" "}
            chip. You can only wager up to{" "}
            <span className="text-primary font-bold">THREE</span> chips total
            per hand.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center items-center mt-1">
          <Button
            onClick={onClose}
            className="rounded-full border-4 border-black font-bold text-lg px-8 py-2 shadow-lg mb-2"
            size="lg"
            data-testid="button-close-chip-unlock-modal"
          >
            GOT IT!
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
