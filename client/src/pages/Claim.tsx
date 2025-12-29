import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Trophy, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Claim() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [playerName, setPlayerName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [claimedScore, setClaimedScore] = useState<number | null>(null);

  useEffect(() => {
    // Extract access token from URL hash
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      if (token) {
        setAccessToken(token);
        setIsLoading(false);
      } else {
        setError("No access token found. Please check your email for a valid link.");
        setIsLoading(false);
      }
    } else {
      setError("Invalid claim link. Please check your email for the correct link.");
      setIsLoading(false);
    }
  }, [location]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!playerName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name to claim your score",
        variant: "destructive",
      });
      return;
    }

    if (!accessToken) {
      toast({
        title: "Invalid Token",
        description: "Please use the link from your email",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/scores/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: accessToken,
          player_name: playerName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to claim score");
      }

      setSuccess(true);
      setClaimedScore(data.score.score);
      toast({
        title: "Score Claimed!",
        description: `Successfully claimed your score of ${data.score.score} chips!`,
      });

      // Redirect to game after 3 seconds
      setTimeout(() => {
        setLocation("/game");
      }, 3000);
    } catch (error: any) {
      toast({
        title: "Claim Failed",
        description: error.message || "Failed to claim score",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">
          <Trophy className="h-12 w-12 mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-2 border-black">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Invalid Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={() => setLocation("/game")} className="w-full">
              Back to Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
        >
          <Card className="w-full max-w-md border-2 border-black">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-6 w-6" />
                Score Claimed!
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <Trophy className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
              <p className="text-2xl font-bold mb-2">{claimedScore} chips</p>
              <p className="text-sm text-muted-foreground mb-4">
                Your score has been added to the leaderboard as {playerName}!
              </p>
              <p className="text-xs text-muted-foreground">
                Redirecting to game...
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className="w-full max-w-md"
      >
        <Card className="border-2 border-black">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              Claim Your Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Enter Your Name
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your display name"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  disabled={isSubmitting}
                  className="border-2 border-black"
                  data-testid="input-player-name"
                  autoFocus
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This name will appear on the leaderboard
                </p>
              </div>
              <Button
                type="submit"
                disabled={isSubmitting || !playerName.trim()}
                className="w-full rounded-full border-2 border-black font-bold"
                data-testid="button-claim-score"
              >
                {isSubmitting ? "Claiming..." : "Claim Score"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}