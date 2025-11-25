import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Award, TrendingUp, Star, MessageSquare, DollarSign, Eye, BarChart3, CheckCircle2, Circle } from "lucide-react";
import { Link } from "wouter";
import type { Script, UserStats, Review, User } from "@shared/schema";

interface ScriptWithStats extends Script {
  reviewCount: number;
  averageRating: number;
  recentReviews: (Review & { reviewer: User })[];
}

interface ReviewProgressData {
  pendingScript: Script | null;
  reviewsCompleted: number;
  reviewsNeeded: number;
  kudosDistributed: number;
  kudosRemaining: number;
  currentBatchReviews: {
    id: string;
    kudosGiven: number;
    createdAt: string;
    scriptTitle: string;
    scriptGenre: string;
  }[];
  canActivate: boolean;
}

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

  const { data: scriptsWithStats = [], isLoading: scriptsLoading } = useQuery<ScriptWithStats[]>({
    queryKey: ["/api/scripts/my-scripts/stats"],
    enabled: isAuthenticated,
  });

  const { data: reviewProgress, isLoading: progressLoading } = useQuery<ReviewProgressData>({
    queryKey: ["/api/user/review-progress"],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const needsToReview = userStats && userStats.kudosToDistribute > 0;
  const totalReviews = scriptsWithStats.reduce((sum, s) => sum + s.reviewCount, 0);
  const totalKudos = scriptsWithStats.reduce((sum, s) => sum + s.totalKudosReceived, 0);
  const activeScripts = scriptsWithStats.filter(s => s.status === "active");
  const pendingScripts = scriptsWithStats.filter(s => s.status === "pending_review");
  const availableBalance = (userStats?.totalKudosReceived || 0) - (userStats?.kudosCashedOut || 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-welcome">
            Welcome back, {user?.firstName || "Writer"}!
          </h1>
          <p className="text-lg text-muted-foreground">
            Track your screenplay performance and earnings
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card data-testid="card-scripts-count">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <FileText className="w-8 h-8 text-primary mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-scripts">
                  {scriptsLoading ? "..." : scriptsWithStats.length}
                </p>
                <p className="text-xs text-muted-foreground">Total Scripts</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-active-scripts">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Eye className="w-8 h-8 text-green-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-active-scripts">
                  {scriptsLoading ? "..." : activeScripts.length}
                </p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-reviews">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <MessageSquare className="w-8 h-8 text-blue-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-reviews">
                  {scriptsLoading ? "..." : totalReviews}
                </p>
                <p className="text-xs text-muted-foreground">Reviews Received</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-kudos">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Award className="w-8 h-8 text-yellow-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-kudos">
                  {scriptsLoading ? "..." : totalKudos}
                </p>
                <p className="text-xs text-muted-foreground">Total Kudos</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-available-balance">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <DollarSign className="w-8 h-8 text-green-600 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-available-balance">
                  ${availableBalance}
                </p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-cashed-out">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <TrendingUp className="w-8 h-8 text-purple-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-cashed-out">
                  ${userStats?.kudosCashedOut || 0}
                </p>
                <p className="text-xs text-muted-foreground">Cashed Out</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card data-testid="card-my-scripts">
              <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
                <div>
                  <CardTitle>My Scripts</CardTitle>
                  <CardDescription>Performance overview of your uploaded screenplays</CardDescription>
                </div>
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
                      <div key={i} className="h-32 bg-muted animate-pulse rounded-md" />
                    ))}
                  </div>
                ) : scriptsWithStats.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">No scripts uploaded yet</p>
                    <Link href="/upload">
                      <Button data-testid="button-upload-first">Upload Your First Script</Button>
                    </Link>
                  </div>
                ) : (
                  <Tabs defaultValue="all" className="w-full">
                    <TabsList className="mb-4">
                      <TabsTrigger value="all" data-testid="tab-all-scripts">
                        All ({scriptsWithStats.length})
                      </TabsTrigger>
                      <TabsTrigger value="active" data-testid="tab-active-scripts">
                        Active ({activeScripts.length})
                      </TabsTrigger>
                      <TabsTrigger value="pending" data-testid="tab-pending-scripts">
                        Pending ({pendingScripts.length})
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="all" className="space-y-4">
                      {scriptsWithStats.map((script) => (
                        <ScriptPerformanceCard key={script.id} script={script} />
                      ))}
                    </TabsContent>
                    
                    <TabsContent value="active" className="space-y-4">
                      {activeScripts.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No active scripts yet. Complete your reviews to activate!
                        </div>
                      ) : (
                        activeScripts.map((script) => (
                          <ScriptPerformanceCard key={script.id} script={script} />
                        ))
                      )}
                    </TabsContent>
                    
                    <TabsContent value="pending" className="space-y-4">
                      {pendingScripts.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          All your scripts are active!
                        </div>
                      ) : (
                        pendingScripts.map((script) => (
                          <ScriptPerformanceCard key={script.id} script={script} />
                        ))
                      )}
                    </TabsContent>
                  </Tabs>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {needsToReview && reviewProgress && (
              <Card data-testid="card-review-progress" className="border-primary">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Activation Progress
                  </CardTitle>
                  {reviewProgress.pendingScript && (
                    <CardDescription>
                      Activate: "{reviewProgress.pendingScript.title}"
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Reviews</span>
                      <span className="font-semibold" data-testid="text-review-count">
                        {reviewProgress.reviewsCompleted} / 5
                      </span>
                    </div>
                    <Progress 
                      value={(reviewProgress.reviewsCompleted / 5) * 100} 
                      className="h-2" 
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Reviews Completed:</p>
                    <div className="space-y-1">
                      {reviewProgress.currentBatchReviews.map((review) => (
                        <div 
                          key={review.id} 
                          className="flex items-center gap-2 text-sm p-2 bg-muted/50 rounded-md"
                          data-testid={`review-item-${review.id}`}
                        >
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="flex-1 truncate">{review.scriptTitle}</span>
                          <Badge variant="outline" className="text-xs">
                            +{review.kudosGiven}
                          </Badge>
                        </div>
                      ))}
                      {Array.from({ length: Math.max(0, 5 - reviewProgress.reviewsCompleted) }).map((_, i) => (
                        <div 
                          key={`pending-${i}`} 
                          className="flex items-center gap-2 text-sm p-2 text-muted-foreground"
                        >
                          <Circle className="w-4 h-4 flex-shrink-0" />
                          <span className="italic">Review {reviewProgress.reviewsCompleted + i + 1} of 5...</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Kudos Remaining</span>
                      <span className="font-semibold" data-testid="text-kudos-remaining">
                        {reviewProgress.kudosRemaining} / 50
                      </span>
                    </div>
                    <Progress 
                      value={((50 - reviewProgress.kudosRemaining) / 50) * 100} 
                      className="h-2" 
                    />
                  </div>

                  <Link href="/browse">
                    <Button className="w-full" data-testid="button-continue-reviewing">
                      {reviewProgress.reviewsNeeded > 0 
                        ? `Review ${reviewProgress.reviewsNeeded} More Script${reviewProgress.reviewsNeeded > 1 ? 's' : ''}`
                        : reviewProgress.kudosRemaining > 0 
                          ? `Distribute ${reviewProgress.kudosRemaining} More Kudos`
                          : 'Browse Scripts'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            <Card data-testid="card-quick-actions">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/browse">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-browse">
                    <Eye className="w-4 h-4 mr-2" />
                    Browse Scripts
                  </Button>
                </Link>
                <Link href="/wallet">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-wallet">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Wallet & Payouts
                  </Button>
                </Link>
                <Link href="/leaderboard">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-leaderboard">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Leaderboard
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="card-earnings-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Earnings Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Total Kudos Earned</span>
                  <span className="font-semibold flex items-center gap-1">
                    <Award className="w-4 h-4 text-yellow-500" />
                    {userStats?.totalKudosReceived || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Already Cashed Out</span>
                  <span className="font-medium">${userStats?.kudosCashedOut || 0}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm font-medium">Available to Withdraw</span>
                  <span className="text-lg font-bold text-green-600">${availableBalance}</span>
                </div>
                {availableBalance > 0 && (
                  <Link href="/wallet">
                    <Button size="sm" className="w-full mt-2" data-testid="button-cash-out">
                      Cash Out Now
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScriptPerformanceCard({ script }: { script: ScriptWithStats }) {
  const accessPrice = Math.max(5, Math.ceil((script.averageRating || 5) / 2));
  
  return (
    <Card className="hover-elevate" data-testid={`card-script-${script.id}`}>
      <CardContent className="p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <Link href={`/read/${script.id}`}>
                  <h3 className="text-lg font-semibold hover:text-primary cursor-pointer" data-testid={`text-script-title-${script.id}`}>
                    {script.title}
                  </h3>
                </Link>
                <Badge variant={script.status === "active" ? "default" : "secondary"} data-testid={`badge-script-status-${script.id}`}>
                  {script.status === "pending_review" ? "Pending Review" : "Active"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge variant="outline">{script.genre}</Badge>
                <span className="text-sm text-muted-foreground">
                  Uploaded {new Date(script.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {script.logline}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
                <Award className="w-4 h-4" />
                <span className="text-xl font-bold" data-testid={`text-script-kudos-${script.id}`}>
                  {script.totalKudosReceived}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Total Kudos</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                <MessageSquare className="w-4 h-4" />
                <span className="text-xl font-bold" data-testid={`text-script-reviews-${script.id}`}>
                  {script.reviewCount}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Reviews</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
                <Star className="w-4 h-4" />
                <span className="text-xl font-bold" data-testid={`text-script-avg-${script.id}`}>
                  {script.averageRating || "-"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Avg Rating</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-green-600 mb-1">
                <DollarSign className="w-4 h-4" />
                <span className="text-xl font-bold" data-testid={`text-script-value-${script.id}`}>
                  ${script.totalKudosReceived}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Earnings</p>
            </div>
          </div>

          {script.recentReviews.length > 0 && (
            <div className="pt-4 border-t">
              <p className="text-sm font-medium mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Recent Reviews
              </p>
              <div className="space-y-2">
                {script.recentReviews.map((review) => (
                  <div key={review.id} className="flex items-start gap-3 p-2 bg-muted/50 rounded-md">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">
                          {review.reviewer?.firstName || "Anonymous"}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          +{review.kudosGiven} kudos
                        </Badge>
                      </div>
                      {review.reviewText && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {review.reviewText}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
