import { useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GRADES, TOPICS_BY_GRADE, type Grade } from "@shared/schema";
import { GraduationCap, ChevronRight, BookOpen } from "lucide-react";

const gradeColors: Record<Grade, string> = {
  1: "from-emerald-400 to-teal-500",
  2: "from-cyan-400 to-blue-500",
  3: "from-blue-400 to-indigo-500",
  4: "from-indigo-400 to-purple-500",
  5: "from-purple-400 to-pink-500",
  6: "from-pink-400 to-rose-500",
  7: "from-rose-400 to-orange-500",
};

const gradeDescriptions: Record<Grade, string> = {
  1: "Start your math journey! Learn counting, simple addition and subtraction, and recognize shapes.",
  2: "Build on basics! Understand place value, solve word problems, and learn about time and money.",
  3: "Multiply your skills! Master multiplication, division, and explore fractions.",
  4: "Go multi-digit! Work with larger numbers, decimals, and explore geometry concepts.",
  5: "Advance with fractions! Combine fractions and decimals, calculate volume, and read graphs.",
  6: "Think proportionally! Learn ratios, work with integers, and start algebra basics.",
  7: "Prepare for algebra! Master expressions, solve equations, and understand probability.",
};

export default function GradesPage() {
  const [expandedGrade, setExpandedGrade] = useState<Grade | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="w-16 h-16 mx-auto rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 glow-teal">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Choose Your Grade Level
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Each grade has specially designed math content. Select your grade to see topics and start learning!
            </p>
          </div>

          <div className="space-y-4">
            {GRADES.map((grade) => {
              const topics = TOPICS_BY_GRADE[grade];
              const isExpanded = expandedGrade === grade;

              return (
                <Card
                  key={grade}
                  className={`
                    overflow-visible transition-all duration-300
                    ${isExpanded ? "neon-border" : "border-border/50"}
                  `}
                >
                  <div
                    className="p-4 flex items-center gap-4 cursor-pointer"
                    onClick={() => setExpandedGrade(isExpanded ? null : grade)}
                    data-testid={`grade-expand-${grade}`}
                  >
                    <div
                      className={`
                        w-14 h-14 rounded-md bg-gradient-to-br ${gradeColors[grade]}
                        flex items-center justify-center flex-shrink-0
                      `}
                    >
                      <span className="text-2xl font-bold text-white">{grade}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-foreground">Grade {grade}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {gradeDescriptions[grade]}
                      </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2">
                      {topics.slice(0, 3).map((topic) => (
                        <Badge key={topic} variant="secondary" className="text-xs">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 text-muted-foreground transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                    />
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-border/50">
                      <p className="text-sm text-muted-foreground mb-4">
                        {gradeDescriptions[grade]}
                      </p>
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          Topics Covered:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {topics.map((topic) => (
                            <Badge key={topic} variant="outline">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button asChild data-testid={`button-play-grade-${grade}`}>
                        <Link href={`/games?grade=${grade}`}>
                          Play Grade {grade} Games
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
