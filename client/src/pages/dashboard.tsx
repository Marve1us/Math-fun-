import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { StatsCard } from "@/components/stats-card";
import { AchievementBadge } from "@/components/achievement-badge";
import { GameCard } from "@/components/game-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { GAMES, AVATARS } from "@shared/schema";
import type { UserProfile, Achievement, UserAchievement } from "@shared/schema";
import { 
  Rocket, 
  Gamepad2,
  Award,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: isAuthenticated,
  });

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalXp: number;
    gamesPlayed: number;
    accuracy: number;
    totalTime: number;
  }>({
    queryKey: ["/api/stats"],
    enabled: isAuthenticated,
  });

  const { data: allAchievements } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: userAchievementsList } = useQuery<(UserAchievement & { achievement: Achievement })[]>({
    queryKey: ["/api/achievements/user"],
    enabled: isAuthenticated,
  });

  const checkAchievementsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/achievements/check");
      return response.json();
    },
    onSuccess: (data) => {
      if (data.newAchievements?.length > 0) {
        toast({
          title: "New Achievement!",
          description: `You earned: ${data.newAchievements.map((a: Achievement) => a.name).join(", ")}`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/achievements/user"] });
        queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      }
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to view your dashboard",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
    }
  }, [authLoading, isAuthenticated, toast]);

  useEffect(() => {
    if (isAuthenticated && stats) {
      checkAchievementsMutation.mutate();
    }
  }, [isAuthenticated, stats?.gamesPlayed]);

  const isLoading = authLoading || profileLoading || statsLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-6">
              <Skeleton className="h-32 w-full" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-28" />
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const displayName = profile?.displayName || user.firstName || user.email?.split("@")[0] || "Explorer";
  const avatar = AVATARS.find(a => a.id === profile?.avatarId) || AVATARS[0];
  const totalXp = stats?.totalXp || profile?.totalXp || 0;
  const level = profile?.level || Math.floor(totalXp / 100) + 1;
  const xpProgress = (totalXp % 100);

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  };

  const earnedAchievementIds = new Set(userAchievementsList?.map(ua => ua.achievementId) || []);
  const displayAchievements = allAchievements?.slice(0, 4).map(achievement => ({
    ...achievement,
    earned: earnedAchievementIds.has(achievement.id),
    earnedAt: userAchievementsList?.find(ua => ua.achievementId === achievement.id)?.earnedAt,
  })) || [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-6 mb-8 bg-gradient-to-r from-primary/10 via-accent/10 to-chart-3/10 neon-border overflow-visible">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center ring-4 ring-primary/30"
                style={{ backgroundColor: avatar.color + "30" }}
              >
                <Rocket className="w-10 h-10" style={{ color: avatar.color }} />
              </div>
              <div className="text-center sm:text-left flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-1">
                  Welcome back, {displayName}!
                </h1>
                <p className="text-muted-foreground mb-3">
                  Ready for your next math adventure?
                </p>
                <div className="flex items-center gap-4 justify-center sm:justify-start">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-sm text-foreground">Level {level}</span>
                  </div>
                  <div className="flex-1 max-w-[200px]">
                    <Progress value={xpProgress} className="h-2" />
                  </div>
                  <span className="text-xs text-muted-foreground">{xpProgress}% to Level {level + 1}</span>
                </div>
              </div>
              <Button asChild data-testid="button-continue-learning">
                <Link href="/games">
                  Continue Learning
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatsCard
              title="Total XP"
              value={totalXp.toString()}
              icon="zap"
              color="primary"
              subtitle="Keep playing to earn more!"
            />
            <StatsCard
              title="Games Played"
              value={(stats?.gamesPlayed || 0).toString()}
              icon="target"
              color="accent"
            />
            <StatsCard
              title="Accuracy"
              value={`${stats?.accuracy || 0}%`}
              icon="trophy"
              color="chart-3"
              progress={stats?.accuracy || 0}
            />
            <StatsCard
              title="Time Learning"
              value={formatTime(stats?.totalTime || 0)}
              icon="clock"
              color="chart-4"
            />
          </div>

          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center">
                  <Award className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Achievements</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {displayAchievements.map((achievement) => (
                <AchievementBadge
                  key={achievement.id}
                  name={achievement.name}
                  description={achievement.description}
                  iconId={achievement.iconId}
                  earned={achievement.earned}
                  earnedAt={achievement.earnedAt ? new Date(achievement.earnedAt) : undefined}
                />
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Gamepad2 className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Continue Playing</h2>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/games">
                  All Games
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {GAMES.slice(0, 3).map((game) => (
                <GameCard
                  key={game.id}
                  id={game.id}
                  name={game.name}
                  description={game.description}
                  icon={game.icon}
                  demoAvailable={game.demoAvailable}
                  isGuest={false}
                  grade={profile?.grade}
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
