import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GRADES, TOPICS_BY_GRADE, type Grade } from "@shared/schema";

interface GradeSelectorProps {
  selectedGrade: Grade | null;
  onSelectGrade: (grade: Grade) => void;
}

const gradeColors: Record<Grade, string> = {
  1: "from-emerald-400 to-teal-500",
  2: "from-cyan-400 to-blue-500",
  3: "from-blue-400 to-indigo-500",
  4: "from-indigo-400 to-purple-500",
  5: "from-purple-400 to-pink-500",
  6: "from-pink-400 to-rose-500",
  7: "from-rose-400 to-orange-500",
};

export function GradeSelector({ selectedGrade, onSelectGrade }: GradeSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
      {GRADES.map((grade) => {
        const isSelected = selectedGrade === grade;
        const topics = TOPICS_BY_GRADE[grade];

        return (
          <Card
            key={grade}
            onClick={() => onSelectGrade(grade)}
            className={`
              cursor-pointer p-4 text-center transition-all duration-300 hover-elevate overflow-visible
              ${isSelected ? "ring-2 ring-primary neon-border" : "border-border/50"}
            `}
            data-testid={`grade-card-${grade}`}
          >
            <div
              className={`
                w-16 h-16 mx-auto rounded-md bg-gradient-to-br ${gradeColors[grade]}
                flex items-center justify-center mb-3
                ${isSelected ? "animate-pulse-glow" : ""}
              `}
            >
              <span className="text-2xl font-bold text-white">{grade}</span>
            </div>
            <h3 className="font-bold text-foreground mb-2">Grade {grade}</h3>
            <div className="flex flex-wrap gap-1 justify-center">
              {topics.slice(0, 2).map((topic) => (
                <Badge key={topic} variant="secondary" className="text-xs">
                  {topic}
                </Badge>
              ))}
              {topics.length > 2 && (
                <Badge variant="outline" className="text-xs">
                  +{topics.length - 2}
                </Badge>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
