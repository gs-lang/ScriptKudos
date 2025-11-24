import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Award, FileText, Send } from "lucide-react";
import { useLocation } from "wouter";
import type { Script, User, UserStats } from "@shared/schema";

type ScriptWithUser = Script & { user: User };

export default function ReadPage({ params }: { params: { id: string } }) {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [kudosValue, setKudosValue] = useState([5]);
  const [reviewText, setReviewText] = useState("");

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

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/user/stats"],
    enabled: isAuthenticated,
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data: { scriptId: string; kudosGiven: number; reviewText?: string }) => {
      return await apiRequest("POST", "/api/reviews", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scripts"] });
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

  if (authLoading || !isAuthenticated) {
    return null;
  }

  if (scriptLoading) {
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

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Script Content */}
          <div className="lg:col-span-2">
            <Card data-testid="card-script-content">
              <CardHeader>
                <CardTitle>Script Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-md p-8 font-mono text-sm leading-relaxed">
                  <p className="text-muted-foreground mb-8 text-center">
                    Script file: {script.filePath}
                  </p>
                  <div className="text-center text-muted-foreground space-y-4">
                    <p>Full script viewing is available.</p>
                    <p className="text-xs">
                      In a production app, the script content would be displayed here using a PDF viewer or text renderer.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Review Panel */}
          <div className="lg:col-span-1">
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
                  <Label className="text-base">Distribute Kudos (1-10)</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={kudosValue}
                      onValueChange={setKudosValue}
                      min={1}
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
                {userStats && userStats.reviewsCompleted < 5 && (
                  <div className="pt-4 border-t text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      Reviews Completed
                    </p>
                    <p className="text-2xl font-bold">
                      {userStats.reviewsCompleted}/5
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {5 - userStats.reviewsCompleted} more to activate your script
                    </p>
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
