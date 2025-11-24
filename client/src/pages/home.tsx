import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, FileText, Award, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import type { Script, UserStats } from "@shared/schema";

export default function Home() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/user/stats"],
    enabled: isAuthenticated,
  });

  const { data: userScripts = [], isLoading: scriptsLoading } = useQuery<Script[]>({
    queryKey: ["/api/scripts/my-scripts"],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const reviewProgress = userStats ? (userStats.reviewsCompleted / 5) * 100 : 0;
  const needsToReview = userStats && userStats.kudosToDistribute > 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-welcome">
            Welcome back, {user?.firstName || "Writer"}!
          </h1>
          <p className="text-lg text-muted-foreground">
            Your screenplay journey continues here
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card data-testid="card-kudos-balance">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Kudos to Distribute</p>
                  <p className="text-3xl font-bold" data-testid="text-kudos-balance">
                    {statsLoading ? "..." : userStats?.kudosToDistribute || 0}
                  </p>
                </div>
                <Award className="w-10 h-10 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-reviews-completed">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Reviews Completed</p>
                  <p className="text-3xl font-bold" data-testid="text-reviews-completed">
                    {statsLoading ? "..." : `${userStats?.reviewsCompleted || 0}/5`}
                  </p>
                </div>
                <FileText className="w-10 h-10 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-scripts-uploaded">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Scripts Uploaded</p>
                  <p className="text-3xl font-bold" data-testid="text-scripts-uploaded">
                    {statsLoading ? "..." : userStats?.scriptsUploaded || 0}
                  </p>
                </div>
                <Upload className="w-10 h-10 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-kudos-received">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Kudos Received</p>
                  <p className="text-3xl font-bold" data-testid="text-kudos-received">
                    {statsLoading ? "..." : userStats?.totalKudosReceived || 0}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* My Scripts */}
          <div className="lg:col-span-2">
            <Card data-testid="card-my-scripts">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
                <CardTitle>My Scripts</CardTitle>
                <Link href="/upload">
                  <Button size="sm" data-testid="button-upload-new">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload New
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {scriptsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-24 bg-muted animate-pulse rounded-md" />
                    ))}
                  </div>
                ) : userScripts.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No scripts uploaded yet</p>
                    <Link href="/upload">
                      <Button data-testid="button-upload-first">Upload Your First Script</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userScripts.map((script) => (
                      <Card key={script.id} className="hover-elevate" data-testid={`card-script-${script.id}`}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-semibold truncate" data-testid={`text-script-title-${script.id}`}>
                                  {script.title}
                                </h3>
                                <Badge variant={script.status === "active" ? "default" : "secondary"} data-testid={`badge-script-status-${script.id}`}>
                                  {script.status === "pending_review" ? "Pending Review" : "Active"}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                <Badge variant="outline" className="mr-2">{script.genre}</Badge>
                                {new Date(script.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {script.logline}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div className="flex items-center gap-2">
                                <Award className="w-5 h-5 text-primary" />
                                <span className="text-xl font-bold" data-testid={`text-script-kudos-${script.id}`}>
                                  {script.totalKudosReceived}
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Review Progress */}
          <div className="lg:col-span-1">
            <Card data-testid="card-review-progress">
              <CardHeader>
                <CardTitle>Review Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {needsToReview ? (
                  <>
                    <div className="text-center py-6">
                      <div className="relative w-32 h-32 mx-auto mb-4">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="none"
                            className="text-muted"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 56}`}
                            strokeDashoffset={`${2 * Math.PI * 56 * (1 - reviewProgress / 100)}`}
                            className="text-primary transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <p className="text-3xl font-bold" data-testid="text-review-progress">
                              {userStats?.reviewsCompleted || 0}
                            </p>
                            <p className="text-sm text-muted-foreground">/5</p>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">
                        Reviews Completed
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Kudos Remaining</span>
                        <span className="font-semibold" data-testid="text-kudos-remaining">
                          {userStats?.kudosToDistribute || 0}
                        </span>
                      </div>
                      <Progress value={((50 - (userStats?.kudosToDistribute || 0)) / 50) * 100} className="h-2" />
                    </div>

                    <Link href="/browse">
                      <Button className="w-full" data-testid="button-continue-reviewing">
                        Continue Reviewing
                      </Button>
                    </Link>

                    <p className="text-xs text-center text-muted-foreground">
                      Complete 5 reviews to activate your script
                    </p>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">
                      No active review tasks
                    </p>
                    <Link href="/browse">
                      <Button variant="outline" data-testid="button-browse-scripts">
                        Browse Scripts
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
