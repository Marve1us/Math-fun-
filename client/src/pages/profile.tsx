import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AvatarSelector } from "@/components/avatar-selector";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { GRADES, type Grade, type UserProfile } from "@shared/schema";
import { User, Save, GraduationCap } from "lucide-react";

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [displayName, setDisplayName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<Grade>(1);
  const [selectedAvatar, setSelectedAvatar] = useState("astronaut-1");

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/profile"],
    enabled: isAuthenticated,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: { displayName: string; avatarId: string; grade: number }) => {
      const response = await apiRequest("PUT", "/api/profile", updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to view your profile",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
    }
  }, [authLoading, isAuthenticated, toast]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setSelectedGrade(profile.grade as Grade);
      setSelectedAvatar(profile.avatarId);
    } else if (user) {
      setDisplayName(user.firstName || user.email?.split("@")[0] || "");
    }
  }, [profile, user]);

  const handleSave = () => {
    updateProfileMutation.mutate({
      displayName,
      avatarId: selectedAvatar,
      grade: selectedGrade,
    });
  };

  const isLoading = authLoading || profileLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-24 pb-12">
          <div className="max-w-2xl mx-auto px-4">
            <Skeleton className="h-96 w-full" />
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-1 pt-24 pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-teal">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Your Profile</h1>
              <p className="text-sm text-muted-foreground">Customize your space explorer</p>
            </div>
          </div>

          <Card className="p-6 bg-card/80 backdrop-blur-sm neon-border mb-6 overflow-visible">
            <div className="space-y-6">
              <div>
                <Label htmlFor="displayName" className="text-foreground mb-2 block">
                  Display Name
                </Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name"
                  className="max-w-sm"
                  data-testid="input-display-name"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This is how other players will see you
                </p>
              </div>

              <div>
                <Label className="text-foreground mb-2 block">Choose Your Avatar</Label>
                <AvatarSelector
                  selectedAvatar={selectedAvatar}
                  onSelectAvatar={setSelectedAvatar}
                />
              </div>

              <div>
                <Label className="text-foreground mb-2 block flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Default Grade Level
                </Label>
                <div className="flex flex-wrap gap-2">
                  {GRADES.map((grade) => (
                    <Button
                      key={grade}
                      variant={selectedGrade === grade ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedGrade(grade)}
                      data-testid={`profile-grade-${grade}`}
                    >
                      Grade {grade}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  This sets your default grade for games
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card/80 backdrop-blur-sm overflow-visible">
            <h3 className="font-bold text-foreground mb-4">Account Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="text-foreground">{user.email || "Not provided"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Member Since</span>
                <span className="text-foreground">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recently"}
                </span>
              </div>
              {profile && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Level</span>
                    <span className="text-foreground">{profile.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total XP</span>
                    <span className="text-foreground">{profile.totalXp}</span>
                  </div>
                </>
              )}
            </div>
          </Card>

          <div className="mt-6 flex justify-end">
            <Button 
              onClick={handleSave} 
              disabled={updateProfileMutation.isPending} 
              data-testid="button-save-profile"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
