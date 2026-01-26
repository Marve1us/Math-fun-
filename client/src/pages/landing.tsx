import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import heroSpaceImage from "@assets/images/hero-space.png";
import { 
  Rocket, 
  Gamepad2, 
  Trophy, 
  Users,
  Star,
  Zap,
  Brain,
  Target,
  ChevronRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-16">
        <section className="relative overflow-hidden min-h-[90vh] flex items-center">
          <div className="absolute inset-0 space-gradient stars opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-sm text-primary font-medium">Free Math Adventures for Kids</span>
                </div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                  Blast Off Into
                  <span className="block bg-gradient-to-r from-primary via-accent to-chart-3 bg-clip-text text-transparent">
                    Math Mastery!
                  </span>
                </h1>
                
                <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                  Join thousands of kids on an intergalactic adventure through math! 
                  Play exciting games, earn badges, and become a math champion — Grades 1-7.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Button size="lg" asChild className="text-lg px-8" data-testid="button-start-playing">
                    <Link href="/games">
                      <Rocket className="w-5 h-5 mr-2" />
                      Start Playing Free
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="text-lg px-8" data-testid="button-sign-in">
                    <a href="/api/login">
                      Sign In
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </a>
                  </Button>
                </div>
                
                <div className="flex items-center gap-6 mt-8 justify-center lg:justify-start text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>Free Forever</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span>No Credit Card</span>
                  </div>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-chart-3/20 rounded-2xl blur-3xl opacity-50" />
                <div className="relative rounded-xl overflow-hidden ring-1 ring-white/10 transition-transform duration-500 hover:scale-[1.02]">
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent z-10" />
                  <img 
                    src={heroSpaceImage} 
                    alt="Math learning adventure in space"
                    className="w-full h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-card/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Why Kids Love MathVerse
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We make learning math feel like playing your favorite video game
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 bg-card/80 backdrop-blur-sm hover-elevate transition-all duration-300 overflow-visible">
                <div className="w-12 h-12 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 glow-teal">
                  <Gamepad2 className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">7+ Fun Games</h3>
                <p className="text-sm text-muted-foreground">
                  From space adventures to robot building, every game teaches math skills
                </p>
              </Card>

              <Card className="p-6 bg-card/80 backdrop-blur-sm hover-elevate transition-all duration-300 overflow-visible">
                <div className="w-12 h-12 rounded-md bg-gradient-to-br from-accent to-blue-500 flex items-center justify-center mb-4 glow-accent">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Grades 1-7</h3>
                <p className="text-sm text-muted-foreground">
                  Age-appropriate content from counting to algebra and beyond
                </p>
              </Card>

              <Card className="p-6 bg-card/80 backdrop-blur-sm hover-elevate transition-all duration-300 overflow-visible">
                <div className="w-12 h-12 rounded-md bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Earn Rewards</h3>
                <p className="text-sm text-muted-foreground">
                  Collect badges, level up, and customize your space explorer avatar
                </p>
              </Card>

              <Card className="p-6 bg-card/80 backdrop-blur-sm hover-elevate transition-all duration-300 overflow-visible">
                <div className="w-12 h-12 rounded-md bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">Track Progress</h3>
                <p className="text-sm text-muted-foreground">
                  Parents and teachers can monitor learning progress in real-time
                </p>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Choose Your Grade
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Select a grade level to explore topics and start your math adventure
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 max-w-4xl mx-auto">
              {[1, 2, 3, 4, 5, 6, 7].map((grade) => (
                <Link key={grade} href={`/games?grade=${grade}`}>
                  <Card 
                    className="p-4 text-center cursor-pointer hover-elevate transition-all duration-300 overflow-visible"
                    data-testid={`landing-grade-${grade}`}
                  >
                    <div className="w-14 h-14 mx-auto rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-2 glow-teal">
                      <span className="text-2xl font-bold text-white">{grade}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">Grade {grade}</p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-6 animate-pulse-glow">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Ready to Become a Math Champion?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join MathVerse today and start your adventure. Play games, solve puzzles, 
              and watch your math skills soar!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="text-lg px-8" data-testid="button-cta-play">
                <Link href="/games">
                  <Gamepad2 className="w-5 h-5 mr-2" />
                  Play Games Now
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-lg px-8" data-testid="button-cta-signup">
                <a href="/api/login">
                  Create Free Account
                </a>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
