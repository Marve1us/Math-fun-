import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { GameCard } from "@/components/game-card";
import { GradeSelector } from "@/components/grade-selector";
import { useAuth } from "@/hooks/use-auth";
import { GAMES, GRADES, type Grade } from "@shared/schema";
import { Gamepad2, GraduationCap } from "lucide-react";

export default function GamesPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1] || "");
    const gradeParam = params.get("grade");
    if (gradeParam) {
      const grade = parseInt(gradeParam) as Grade;
      if (GRADES.includes(grade)) {
        setSelectedGrade(grade);
      }
    }
  }, [location]);

  const isGuest = !isLoading && !isAuthenticated;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-teal">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Select Your Grade</h2>
                <p className="text-sm text-muted-foreground">Choose a grade to see relevant math games</p>
              </div>
            </div>
            
            <GradeSelector 
              selectedGrade={selectedGrade} 
              onSelectGrade={setSelectedGrade}
            />
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-md bg-gradient-to-br from-accent to-blue-500 flex items-center justify-center glow-accent">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Math Games</h2>
                <p className="text-sm text-muted-foreground">
                  {isGuest 
                    ? "Try 4 demo games as a guest, or sign up to unlock all games!" 
                    : "Choose a game to start practicing math skills"
                  }
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {GAMES.map((game) => (
                <GameCard
                  key={game.id}
                  id={game.id}
                  name={game.name}
                  description={game.description}
                  icon={game.icon}
                  demoAvailable={game.demoAvailable}
                  isGuest={isGuest}
                  grade={selectedGrade || undefined}
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
