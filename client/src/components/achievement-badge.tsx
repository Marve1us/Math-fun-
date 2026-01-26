import { Card } from "@/components/ui/card";
import { Trophy, Star, Zap, Target, Award, Medal, Crown, Gem } from "lucide-react";

interface AchievementBadgeProps {
  name: string;
  description: string;
  iconId: string;
  earned?: boolean;
  earnedAt?: Date;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  trophy: Trophy,
  star: Star,
  zap: Zap,
  target: Target,
  award: Award,
  medal: Medal,
  crown: Crown,
  gem: Gem,
};

export function AchievementBadge({ name, description, iconId, earned = false, earnedAt }: AchievementBadgeProps) {
  const IconComponent = iconMap[iconId] || Trophy;

  return (
    <Card
      className={`
        p-4 text-center transition-all duration-300 overflow-visible
        ${earned ? "neon-border bg-card/80" : "border-border/30 bg-card/30 opacity-60"}
      `}
    >
      <div
        className={`
          w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-3
          ${earned 
            ? "bg-gradient-to-br from-yellow-400 to-amber-500 animate-pulse-glow" 
            : "bg-muted"
          }
        `}
      >
        <IconComponent className={`w-7 h-7 ${earned ? "text-white" : "text-muted-foreground"}`} />
      </div>
      <h4 className="font-bold text-sm text-foreground mb-1">{name}</h4>
      <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
      {earned && earnedAt && (
        <p className="text-xs text-primary mt-2">
          Earned {new Date(earnedAt).toLocaleDateString()}
        </p>
      )}
    </Card>
  );
}
