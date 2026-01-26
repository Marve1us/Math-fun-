import { Rocket } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">MathVerse</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <span>Grades 1-7 Math Adventures</span>
            <span>|</span>
            <span>Free to Play</span>
          </div>
          
          <p className="text-sm text-muted-foreground">
            {new Date().getFullYear()} MathVerse. Learning made fun.
          </p>
        </div>
      </div>
    </footer>
  );
}
