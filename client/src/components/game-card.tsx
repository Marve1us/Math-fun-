import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, Play, Rocket, Bot, Timer, FlaskConical, Store, Shapes, Swords } from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  rocket: Rocket,
  bot: Bot,
  timer: Timer,
  "flask-conical": FlaskConical,
  store: Store,
  shapes: Shapes,
  swords: Swords,
};

interface GameCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  demoAvailable: boolean;
  isGuest: boolean;
  grade?: number;
}

export function GameCard({ id, name, description, icon, demoAvailable, isGuest, grade }: GameCardProps) {
  const IconComponent = iconMap[icon] || Rocket;
  const isLocked = isGuest && !demoAvailable;

  return (
    <Card className="group relative overflow-visible bg-card/80 backdrop-blur-sm neon-border hover-elevate transition-all duration-300">
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="w-14 h-14 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-teal">
            <IconComponent className="w-7 h-7 text-white" />
          </div>
          {demoAvailable && (
            <Badge variant="secondary" className="text-xs">
              Demo Available
            </Badge>
          )}
          {isLocked && (
            <Badge variant="outline" className="text-xs text-muted-foreground">
              <Lock className="w-3 h-3 mr-1" />
              Sign Up
            </Badge>
          )}
        </div>

        <h3 className="text-lg font-bold text-foreground mb-2">{name}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{description}</p>

        {isLocked ? (
          <Button variant="outline" className="w-full" asChild data-testid={`button-signup-${id}`}>
            <a href="/api/login">Sign Up to Play</a>
          </Button>
        ) : (
          <Button className="w-full" asChild data-testid={`button-play-${id}`}>
            <Link href={`/play/${id}${grade ? `?grade=${grade}` : ""}`}>
              <Play className="w-4 h-4 mr-2" />
              {isGuest ? "Play Demo" : "Play Now"}
            </Link>
          </Button>
        )}
      </div>
    </Card>
  );
}
