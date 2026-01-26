import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, RotateCcw, Home, Sparkles } from "lucide-react";
import { Link } from "wouter";

interface GameResultProps {
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number;
  xpEarned: number;
  onPlayAgain: () => void;
  isGuest?: boolean;
}

export function GameResult({
  score,
  totalQuestions,
  correctAnswers,
  timeSpent,
  xpEarned,
  onPlayAgain,
  isGuest = false,
}: GameResultProps) {
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const avgTime = totalQuestions > 0 ? Math.round(timeSpent / totalQuestions) : 0;
  
  const getPerformanceMessage = () => {
    if (accuracy >= 90) return { message: "Outstanding!", icon: Trophy, color: "text-yellow-500" };
    if (accuracy >= 70) return { message: "Great Job!", icon: Star, color: "text-primary" };
    if (accuracy >= 50) return { message: "Good Effort!", icon: Sparkles, color: "text-accent" };
    return { message: "Keep Practicing!", icon: Star, color: "text-muted-foreground" };
  };

  const performance = getPerformanceMessage();
  const PerformanceIcon = performance.icon;

  return (
    <Card className="p-8 bg-card/80 backdrop-blur-sm neon-border max-w-lg mx-auto text-center">
      <div className="mb-6">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center animate-pulse-glow mb-4">
          <PerformanceIcon className="w-10 h-10 text-white" />
        </div>
        <h2 className={`text-3xl font-bold ${performance.color} mb-2`}>
          {performance.message}
        </h2>
        <p className="text-muted-foreground">You completed the challenge!</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-md bg-muted/50">
          <p className="text-3xl font-bold text-foreground">{score}</p>
          <p className="text-xs text-muted-foreground">Score</p>
        </div>
        <div className="p-4 rounded-md bg-muted/50">
          <p className="text-3xl font-bold text-foreground">{accuracy}%</p>
          <p className="text-xs text-muted-foreground">Accuracy</p>
        </div>
        <div className="p-4 rounded-md bg-muted/50">
          <p className="text-3xl font-bold text-foreground">{correctAnswers}/{totalQuestions}</p>
          <p className="text-xs text-muted-foreground">Correct</p>
        </div>
        <div className="p-4 rounded-md bg-muted/50">
          <p className="text-3xl font-bold text-foreground">{avgTime}s</p>
          <p className="text-xs text-muted-foreground">Avg Time</p>
        </div>
      </div>

      {!isGuest && (
        <div className="mb-6 p-4 rounded-md bg-primary/10 border border-primary/30">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-lg font-bold text-primary">+{xpEarned} XP Earned!</span>
          </div>
        </div>
      )}

      {isGuest && (
        <div className="mb-6 p-4 rounded-md bg-accent/10 border border-accent/30">
          <p className="text-sm text-accent mb-2">Sign up to save your progress and earn rewards!</p>
          <Button variant="outline" asChild size="sm" data-testid="button-signup-from-result">
            <a href="/api/login">Create Account</a>
          </Button>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" asChild className="flex-1" data-testid="button-go-home">
          <Link href="/games">
            <Home className="w-4 h-4 mr-2" />
            Games
          </Link>
        </Button>
        <Button onClick={onPlayAgain} className="flex-1" data-testid="button-play-again">
          <RotateCcw className="w-4 h-4 mr-2" />
          Play Again
        </Button>
      </div>
    </Card>
  );
}
