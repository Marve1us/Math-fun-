import { Card } from "@/components/ui/card";
import { AVATARS } from "@shared/schema";
import { User, Rocket, Bot, Sparkles } from "lucide-react";

interface AvatarSelectorProps {
  selectedAvatar: string;
  onSelectAvatar: (avatarId: string) => void;
}

const avatarIcons: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  "astronaut-1": Rocket,
  "astronaut-2": Sparkles,
  "robot-1": Bot,
  "robot-2": Bot,
  "alien-1": User,
  "alien-2": User,
};

export function AvatarSelector({ selectedAvatar, onSelectAvatar }: AvatarSelectorProps) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {AVATARS.map((avatar) => {
        const isSelected = selectedAvatar === avatar.id;
        const IconComponent = avatarIcons[avatar.id] || User;

        return (
          <Card
            key={avatar.id}
            onClick={() => onSelectAvatar(avatar.id)}
            className={`
              cursor-pointer p-3 text-center transition-all duration-300 hover-elevate overflow-visible
              ${isSelected ? "ring-2 ring-primary" : "border-border/50"}
            `}
            data-testid={`avatar-${avatar.id}`}
          >
            <div
              className="w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2"
              style={{ backgroundColor: avatar.color + "30", borderColor: avatar.color, borderWidth: 2 }}
            >
              <IconComponent className="w-6 h-6" style={{ color: avatar.color }} />
            </div>
            <p className="text-xs text-muted-foreground truncate">{avatar.name}</p>
          </Card>
        );
      })}
    </div>
  );
}
