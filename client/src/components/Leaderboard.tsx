import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Trophy, Medal, Award, Crown, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GameScore {
  id: string;
  score: number;
  player_name?: string;
  claimed_by?: string;
  created_at: string;
  claimed_at?: string;
  display_status?: string;
}

interface LeaderboardData {
  claimed: GameScore[];
  unclaimed: GameScore[];
  yesterdayTop: GameScore | null;
}

interface LeaderboardProps {
  className?: string;
}

export default function Leaderboard({ className }: LeaderboardProps) {
  const { data, isLoading } = useQuery<LeaderboardData>({
    queryKey: ["/api/scores/leaderboard"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Trophy className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return <Award className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getRankColors = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200";
      case 2:
        return "bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200";
      case 3:
        return "bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200";
      default:
        return "bg-card border-border";
    }
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Today's Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                  <div className="w-6 h-6 bg-muted-foreground/20 rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-muted-foreground/20 rounded w-24 mb-1" />
                    <div className="h-3 bg-muted-foreground/20 rounded w-16" />
                  </div>
                  <div className="h-4 bg-muted-foreground/20 rounded w-12" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const claimed = data?.claimed || [];
  const unclaimed = data?.unclaimed || [];
  const yesterdayTop = data?.yesterdayTop;
  const hasScores = claimed.length > 0 || unclaimed.length > 0;

  return (
    <Card className={className} data-testid="leaderboard">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Today's Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasScores ? (
          <div className="text-center py-8 text-muted-foreground">
            <Trophy className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No scores yet today!</p>
            <p className="text-sm">Be the first to submit a high score.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Yesterday's Top Score */}
            {yesterdayTop && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Yesterday's Champion
                </p>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200"
                  data-testid="yesterday-top-score"
                >
                  {/* Champion Icon */}
                  <div className="flex items-center justify-center w-8 h-8">
                    <Crown className="h-5 w-5 text-purple-600" />
                  </div>

                  {/* Player Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {yesterdayTop.player_name || "Anonymous"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Previous Day's Best
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="font-bold text-lg text-purple-600">
                      {yesterdayTop.score.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">chips</div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Claimed Scores */}
            {claimed.length > 0 && (
              <div className="space-y-2">
                {claimed.map((score, index) => {
                  const rank = index + 1;
                  return (
                    <motion.div
                      key={score.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${getRankColors(rank)}`}
                      data-testid={`leaderboard-entry-${rank}`}
                    >
                      {/* Rank */}
                      <div className="flex items-center justify-center w-8 h-8">
                        {rank <= 3 ? (
                          getRankIcon(rank)
                        ) : (
                          <span className="text-sm font-bold text-muted-foreground">
                            {rank}
                          </span>
                        )}
                      </div>

                      {/* Player Info */}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {score.player_name || "Anonymous"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Claimed{" "}
                          {new Date(score.claimed_at!).toLocaleTimeString()}
                        </div>
                      </div>

                      {/* Score */}
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {score.score.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          chips
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Unclaimed Scores Section */}
            {unclaimed.length > 0 && (
              <>
                {claimed.length > 0 && (
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Unclaimed Scores (check email to claim)
                    </p>
                  </div>
                )}
                <div className="space-y-2 opacity-60">
                  {unclaimed.map((score, index) => {
                    return (
                      <motion.div
                        key={score.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.3,
                          delay: (claimed.length + index) * 0.1,
                        }}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50"
                        data-testid={`unclaimed-entry-${index + 1}`}
                      >
                        {/* Status Badge */}
                        <Badge variant="outline" className="text-xs">
                          Unclaimed
                        </Badge>

                        {/* Placeholder for unclaimed */}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-muted-foreground">
                            Waiting to be claimed
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(score.created_at).toLocaleTimeString()}
                          </div>
                        </div>

                        {/* Score */}
                        <div className="text-right">
                          <div className="font-bold text-lg text-muted-foreground">
                            {score.score.toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            chips
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
