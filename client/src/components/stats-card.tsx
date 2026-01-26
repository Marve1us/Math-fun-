import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Target, Clock, Zap, Star, TrendingUp } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: "trophy" | "target" | "clock" | "zap" | "star" | "trending";
  progress?: number;
  color?: "primary" | "accent" | "chart-3" | "chart-4" | "chart-5";
}

const iconMap = {
  trophy: Trophy,
  target: Target,
  clock: Clock,
  zap: Zap,
  star: Star,
  trending: TrendingUp,
};

const colorMap = {
  primary: "from-primary to-accent",
  accent: "from-accent to-blue-500",
  "chart-3": "from-purple-500 to-pink-500",
  "chart-4": "from-yellow-500 to-orange-500",
  "chart-5": "from-pink-500 to-rose-500",
};

export function StatsCard({ title, value, subtitle, icon, progress, color = "primary" }: StatCardProps) {
  const IconComponent = iconMap[icon];

  return (
    <Card className="p-4 bg-card/80 backdrop-blur-sm neon-border overflow-visible">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className={`w-10 h-10 rounded-md bg-gradient-to-br ${colorMap[color]} flex items-center justify-center`}>
          <IconComponent className="w-5 h-5 text-white" />
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{title}</p>
        </div>
      </div>
      {progress !== undefined && (
        <div className="space-y-1">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-muted-foreground text-right">{progress}%</p>
        </div>
      )}
      {subtitle && (
        <p className="text-sm text-muted-foreground mt-2">{subtitle}</p>
      )}
    </Card>
  );
}
