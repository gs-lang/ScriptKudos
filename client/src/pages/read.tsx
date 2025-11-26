import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Award, FileText, Send, Download, ExternalLink, Lock, Coins, Heart, Loader2 } from "lucide-react";
import { useLocation, Link } from "wouter";
import type { Script, User, UserStats, Review } from "@shared/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Star } from "lucide-react";
import starIcon from "@assets/generated_images/retro_california_star_icon.png";

type ScriptWithUser = Script & { user: User };
type ReviewWithUser = Review & { reviewer: User };
type AccessInfo = {
  hasAccess: boolean;
  isOwner?: boolean;
  isWriter?: boolean;
  canReview?: boolean;
  hasReviewed?: boolean;
  price: number;
};
type KudosBalance = {
  availableKudos: number;
  purchasedKudos: number;
  spentKudos: number;
};

export default function ReadPage({ params }: { params: { id: string } }) {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [kudosValue, setKudosValue] = useState([5]);
  const [reviewText, setReviewText] = useState("");
  const [tipAmount, setTipAmount] = useState([5]);
  const [showTipPanel, setShowTipPanel] = useState(false);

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

  const { data: script, isLoading: scriptLoading } = useQuery<ScriptWithUser>({
    queryKey: ["/api/scripts", params.id],
    enabled: isAuthenticated && !!params.id,
  });

  const { data: accessInfo, isLoading: accessLoading, refetch: refetchAccess } = useQuery<AccessInfo>({
    queryKey: ["/api/scripts", params.id, "access"],
    enabled: isAuthenticated && !!params.id,
  });

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/user/stats"],
    enabled: isAuthenticated,
  });

  const { data: kudosBalance, refetch: refetchBalance } = useQuery<KudosBalance>({
    queryKey: ["/api/kudos/balance"],
    enabled: isAuthenticated,
  });

  const { data: reviews } = useQuery<ReviewWithUser[]>({
    queryKey: ["/api/scripts", params.id, "reviews"],
    enabled: isAuthenticated && !!params.id && accessInfo?.hasAccess,
  });

  const purchaseAccessMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/scripts/${params.id}/purchase-access`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scripts", params.id, "access"] });
      queryClient.invalidateQueries({ queryKey: ["/api/kudos/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Access granted!",
        description: "You can now read this screenplay.",
      });
      refetchAccess();
      refetchBalance();
    },
    onError: (error: Error) => {
      toast({
        title: "Purchase failed",
        description: error.message || "Failed to purchase access",
        variant: "destructive",
      });
    },
  });

  const tipMutation = useMutation({
    mutationFn: async (kudosAmount: number) => {
      return await apiRequest("POST", `/api/scripts/${params.id}/tip`, { kudosAmount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kudos/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return typeof key === "string" && key.startsWith("/api/scripts");
        },
      });
      toast({
        title: "Tip sent!",
        description: `You tipped ${tipAmount[0]} kudos to the writer.`,
      });
      setShowTipPanel(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Tip failed",
        description: error.message || "Failed to send tip",
        variant: "destructive",
      });
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data: { scriptId: string; kudosGiven: number; reviewText?: string }) => {
      return await apiRequest("POST", "/api/reviews", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey[0];
          return typeof key === "string" && key.startsWith("/api/scripts");
        },
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      toast({
        title: "Review submitted!",
        description: `You distributed ${kudosValue[0]} kudos to this script.`,
      });
      setLocation("/browse");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Review failed",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const handleSubmitReview = () => {
    if (!script) return;
    if (!userStats || userStats.kudosToDistribute < kudosValue[0]) {
      toast({
        title: "Insufficient kudos",
        description: "You don't have enough kudos to distribute",
        variant: "destructive",
      });
      return;
    }

    submitReviewMutation.mutate({
      scriptId: script.id,
      kudosGiven: kudosValue[0],
      reviewText: reviewText.trim() || undefined,
    });
  };

  const handleTip = () => {
    tipMutation.mutate(tipAmount[0]);
  };

  if (authLoading || !isAuthenticated) {
    return null;
  }

  if (scriptLoading || accessLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-muted rounded w-1/3" />
            <div className="h-96 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!script) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-8 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg mb-4">Script not found</p>
            <Button onClick={() => setLocation("/browse")}>Browse Scripts</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canDistribute = userStats && userStats.kudosToDistribute >= kudosValue[0];
  const remainingKudos = userStats ? userStats.kudosToDistribute - kudosValue[0] : 0;
  const isWriter = accessInfo?.isWriter;
  const canReview = accessInfo?.canReview;
  const hasAccess = accessInfo?.hasAccess;
  const isOwner = accessInfo?.isOwner;
  const price = accessInfo?.price || 0;
  const canAffordAccess = (kudosBalance?.availableKudos || 0) >= price;
  const canTip = (kudosBalance?.availableKudos || 0) >= tipAmount[0];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/browse")}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2" data-testid="text-script-title">
                {script.title}
              </h1>
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="outline">{script.genre}</Badge>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  <span className="font-semibold" data-testid="text-total-kudos">
                    {script.totalKudosReceived} kudos
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground mb-4">{script.logline}</p>
              <div className="flex items-center gap-2">
                {script.user.profileImageUrl ? (
                  <img
                    src={script.user.profileImageUrl}
                    alt={script.user.firstName || "User"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {(script.user.firstName?.[0] || script.user.email?.[0] || "?").toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-medium">
                    {script.user.firstName && script.user.lastName
                      ? `${script.user.firstName} ${script.user.lastName}`
                      : script.user.firstName || script.user.email?.split("@")[0] || "Anonymous"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Uploaded {new Date(script.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Paywall - Show if user doesn't have access */}
        {!hasAccess && (
          <Card className="max-w-2xl mx-auto" data-testid="card-paywall">
            <CardHeader className="text-center">
              <Lock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <CardTitle className="text-2xl">Unlock This Screenplay</CardTitle>
              <CardDescription className="text-base">
                Pay with kudos to read this script and support the writer
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-primary/10 rounded-lg p-6 text-center">
                <p className="text-sm text-muted-foreground mb-2">Access Price</p>
                <div className="flex items-center justify-center gap-2">
                  <Coins className="w-8 h-8 text-primary" />
                  <span className="text-4xl font-bold text-primary" data-testid="text-access-price">{price}</span>
                  <span className="text-lg text-muted-foreground">kudos</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  (50% of average rating)
                </p>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Your Kudos Balance</span>
                <span className="font-bold text-lg" data-testid="text-user-kudos-balance">
                  {kudosBalance?.availableKudos || 0} kudos
                </span>
              </div>

              {canAffordAccess ? (
                <Button
                  onClick={() => purchaseAccessMutation.mutate()}
                  disabled={purchaseAccessMutation.isPending}
                  className="w-full"
                  size="lg"
                  data-testid="button-purchase-access"
                >
                  {purchaseAccessMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Unlocking...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Unlock for {price} Kudos
                    </>
                  )}
                </Button>
              ) : (
                <div className="space-y-4">
                  <p className="text-center text-destructive">
                    You need {price - (kudosBalance?.availableKudos || 0)} more kudos
                  </p>
                  <Button
                    asChild
                    className="w-full"
                    size="lg"
                    data-testid="button-buy-kudos"
                  >
                    <Link href="/wallet">
                      <Coins className="w-4 h-4 mr-2" />
                      Buy Kudos
                    </Link>
                  </Button>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Kudos go directly to the writer. You can tip more after reading.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Main Content - Show if user has access */}
        {hasAccess && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Script Content */}
            <div className="lg:col-span-2">
              <Card data-testid="card-script-content">
                <CardHeader className="flex flex-row items-center justify-between gap-4">
                  <CardTitle>Script Reader</CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(script.filePath, '_blank')}
                      data-testid="button-open-script"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      data-testid="button-download-script"
                    >
                      <a href={script.filePath} download>
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </a>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted/30 rounded-lg border">
                    <iframe
                      src={script.filePath}
                      className="w-full h-[600px] rounded-lg"
                      title={`Script: ${script.title}`}
                      data-testid="iframe-script-viewer"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-4 text-center">
                    If the script doesn't display properly, use the Open or Download buttons above.
                  </p>
                </CardContent>
              </Card>

              {/* Reviews Section */}
              <Card className="mt-6" data-testid="card-reviews">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Reviews ({reviews?.length || 0})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {reviews && reviews.length > 0 ? (
                    <div className="space-y-6">
                      {reviews.map((review) => (
                        <div key={review.id} data-testid={`review-item-${review.id}`}>
                          <div className="flex items-start gap-4">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={review.reviewer.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                {(review.reviewer.firstName?.[0] || review.reviewer.email?.[0] || "?").toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-medium">
                                    {review.reviewer.firstName && review.reviewer.lastName
                                      ? `${review.reviewer.firstName} ${review.reviewer.lastName}`
                                      : review.reviewer.firstName || review.reviewer.email?.split("@")[0] || "Anonymous"}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
                                  <img src={starIcon} alt="Kudos" className="w-8 h-8" />
                                  <span className="font-semibold text-primary">{review.kudosGiven}</span>
                                </div>
                              </div>
                              {review.reviewText && (
                                <p className="text-sm leading-relaxed">{review.reviewText}</p>
                              )}
                            </div>
                          </div>
                          <Separator className="mt-6" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No reviews yet. Be the first to review this script!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Side Panel */}
            <div className="lg:col-span-1 space-y-6">
              {/* Review Panel - For writers with kudos to distribute */}
              {isWriter && canReview && (
                <Card className="lg:sticky lg:top-8" data-testid="card-review-panel">
                  <CardHeader>
                    <CardTitle>Review & Distribute Kudos</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Kudos Available */}
                    <div className="p-4 bg-primary/10 rounded-md">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Kudos Available</span>
                        <span className="text-2xl font-bold" data-testid="text-kudos-available">
                          {userStats?.kudosToDistribute || 0}
                        </span>
                      </div>
                    </div>

                    {/* Kudos Slider */}
                    <div className="space-y-3">
                      <Label className="text-base">Distribute Kudos (2-10)</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={kudosValue}
                          onValueChange={setKudosValue}
                          min={2}
                          max={10}
                          step={1}
                          className="flex-1"
                          data-testid="slider-kudos"
                        />
                        <div className="w-12 text-center">
                          <span className="text-2xl font-bold text-primary" data-testid="text-kudos-value">
                            {kudosValue[0]}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Remaining after: <span className="font-semibold" data-testid="text-remaining-kudos">{remainingKudos}</span>
                      </p>
                    </div>

                    {/* Review Text (Optional) */}
                    <div className="space-y-2">
                      <Label htmlFor="review-text">Review (Optional)</Label>
                      <Textarea
                        id="review-text"
                        placeholder="Share your thoughts on this screenplay..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        className="resize-none min-h-32"
                        data-testid="input-review-text"
                      />
                    </div>

                    {/* Submit Button */}
                    <Button
                      onClick={handleSubmitReview}
                      disabled={!canDistribute || submitReviewMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-review"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {submitReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                    </Button>

                    {!canDistribute && (
                      <p className="text-sm text-destructive text-center">
                        Not enough kudos available
                      </p>
                    )}

                    {/* Progress Info */}
                    {userStats && userStats.kudosToDistribute > 0 && (
                      <div className="pt-4 border-t text-center">
                        <p className="text-sm text-muted-foreground mb-2">
                          Kudos Remaining
                        </p>
                        <p className="text-2xl font-bold">
                          {userStats.kudosToDistribute}/50
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Distribute all to activate your script
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Tip Panel - For readers who purchased access (not writers reviewing, not owners) */}
              {!isOwner && !canReview && (
                <Card data-testid="card-tip-panel">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="w-5 h-5 text-primary" />
                      Enjoyed this screenplay?
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Show your appreciation by tipping the writer with kudos.
                    </p>
                    
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">Your Kudos Balance</span>
                        <span className="font-bold">{kudosBalance?.availableKudos || 0}</span>
                      </div>
                    </div>

                    {!showTipPanel ? (
                      <Button
                        onClick={() => setShowTipPanel(true)}
                        variant="outline"
                        className="w-full"
                        data-testid="button-show-tip"
                      >
                        <Heart className="w-4 h-4 mr-2" />
                        Leave a Tip
                      </Button>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <Label className="text-base">Tip Amount (1-100 kudos)</Label>
                          <div className="flex items-center gap-4">
                            <Slider
                              value={tipAmount}
                              onValueChange={setTipAmount}
                              min={1}
                              max={Math.min(100, kudosBalance?.availableKudos || 0)}
                              step={1}
                              className="flex-1"
                              data-testid="slider-tip"
                            />
                            <div className="w-16 text-center">
                              <span className="text-2xl font-bold text-primary" data-testid="text-tip-value">
                                {tipAmount[0]}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => setShowTipPanel(false)}
                            variant="outline"
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleTip}
                            disabled={!canTip || tipMutation.isPending}
                            className="flex-1"
                            data-testid="button-send-tip"
                          >
                            {tipMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <Heart className="w-4 h-4 mr-2" />
                                Send Tip
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Owner Badge */}
              {isOwner && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <Award className="w-12 h-12 mx-auto mb-4 text-primary" />
                      <p className="font-semibold">This is your screenplay</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        You've received {script.totalKudosReceived} kudos so far.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
