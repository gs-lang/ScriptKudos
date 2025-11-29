import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Award, FileText, Send, Download, ExternalLink, Loader2, RefreshCw, Home, Sparkles } from "lucide-react";
import { useLocation, Link } from "wouter";
import type { Script, User, UserStats } from "@shared/schema";
import starIcon from "@assets/generated_images/retro_california_star_icon.png";

type ScriptWithUser = Script & { user: User };
type NextScriptResponse = ScriptWithUser | { noScriptsAvailable: true; message: string };

function isNoScriptsResponse(data: any): data is { noScriptsAvailable: true; message: string } {
  return data && data.noScriptsAvailable === true;
}

export default function ReviewPage() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [kudosValue, setKudosValue] = useState([5]);
  const [reviewText, setReviewText] = useState("");
  const [assignedScript, setAssignedScript] = useState<ScriptWithUser | null>(null);
  const [fetchKey, setFetchKey] = useState(0);
  const [skippedScripts, setSkippedScripts] = useState<Set<string>>(new Set());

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

  const skipIdsParam = Array.from(skippedScripts).join(',');
  const queryUrl = skipIdsParam 
    ? `/api/scripts/next-for-review?skipIds=${encodeURIComponent(skipIdsParam)}`
    : "/api/scripts/next-for-review";

  const { data: nextScriptResponse, isLoading: scriptLoading, error: scriptError, refetch: refetchScript } = useQuery<NextScriptResponse>({
    queryKey: [queryUrl, fetchKey],
    enabled: isAuthenticated && !assignedScript,
  });

  const noScriptsAvailable = nextScriptResponse && isNoScriptsResponse(nextScriptResponse);

  useEffect(() => {
    if (nextScriptResponse && !isNoScriptsResponse(nextScriptResponse) && !assignedScript) {
      setAssignedScript(nextScriptResponse);
    }
  }, [nextScriptResponse, assignedScript]);

  const reviewMutation = useMutation({
    mutationFn: async (data: { scriptId: string; kudosGiven: number; reviewText?: string }) => {
      const response = await apiRequest("POST", "/api/reviews", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review Submitted!",
        description: `You distributed ${kudosValue[0]} kudos for this screenplay.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/review-progress"] });
      setKudosValue([5]);
      setReviewText("");
      setAssignedScript(null);
      setFetchKey(prev => prev + 1);
    },
    onError: (error: Error) => {
      toast({
        title: "Review Failed",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const handleSubmitReview = () => {
    if (!assignedScript) return;
    reviewMutation.mutate({
      scriptId: assignedScript.id,
      kudosGiven: kudosValue[0],
      reviewText: reviewText.trim() || undefined,
    });
  };

  const handleSkipScript = () => {
    if (assignedScript) {
      setSkippedScripts(prev => new Set(prev).add(assignedScript.id));
    }
    setAssignedScript(null);
    setFetchKey(prev => prev + 1);
  };

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const scriptsUploaded = userStats?.scriptsUploaded || 0;
  const kudosRemaining = userStats?.kudosToDistribute || 0;
  const kudosDistributed = 50 - kudosRemaining;
  const canDistribute = kudosRemaining >= kudosValue[0];
  const remainingAfter = kudosRemaining - kudosValue[0];
  const showNoScripts = noScriptsAvailable || scriptError || (!scriptLoading && !assignedScript && !nextScriptResponse);

  // User must be a writer (have uploaded a script) to review
  if (!statsLoading && scriptsUploaded === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <Card className="text-center py-12">
            <CardContent>
              <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">Upload a Script First</h2>
              <p className="text-muted-foreground mb-6">
                You need to upload your own screenplay before you can review other writers' work.
                Pay $75 to unlock the upload feature and receive 50 kudos to distribute.
              </p>
              <Link href="/upload">
                <Button data-testid="button-go-upload">
                  <FileText className="w-4 h-4 mr-2" />
                  Go to Upload
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (kudosRemaining === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <Card className="text-center py-12">
            <CardContent>
              <Sparkles className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h2 className="text-2xl font-bold mb-2">All Done!</h2>
              <p className="text-muted-foreground mb-6">
                You've distributed all your kudos. Your script is now active!
              </p>
              <Link href="/">
                <Button data-testid="button-go-dashboard">
                  <Home className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (showNoScripts) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <Card className="text-center py-12">
            <CardContent>
              <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-2xl font-bold mb-2">No Scripts Available</h2>
              <p className="text-muted-foreground mb-6">
                You've reviewed all available scripts. Check back later for new submissions!
              </p>
              <Link href="/">
                <Button data-testid="button-go-dashboard">
                  <Home className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (scriptLoading || !assignedScript) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin text-primary" />
              <h2 className="text-xl font-medium">Finding your next script...</h2>
              <p className="text-muted-foreground mt-2">
                Assigning a screenplay for you to review
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">Review & Distribute Kudos</h1>
              <p className="text-muted-foreground">Read the script below and award kudos based on quality</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Progress</div>
              <div className="text-2xl font-bold text-primary">{kudosDistributed}/50 kudos</div>
            </div>
          </div>
          
          <Progress value={(kudosDistributed / 50) * 100} className="h-2 mb-6" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card data-testid="card-script-details">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2" data-testid="text-script-title">
                      {assignedScript.title}
                    </CardTitle>
                    <div className="flex items-center gap-3 mb-3">
                      <Badge variant="outline">{assignedScript.genre}</Badge>
                      <div className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-primary" />
                        <span className="font-semibold">{assignedScript.totalKudosReceived} kudos</span>
                      </div>
                    </div>
                    <p className="text-muted-foreground">{assignedScript.logline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {(assignedScript.user.firstName?.[0] || assignedScript.user.email?.[0] || "?").toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">
                      {assignedScript.user.firstName && assignedScript.user.lastName
                        ? `${assignedScript.user.firstName} ${assignedScript.user.lastName}`
                        : assignedScript.user.email}
                    </p>
                    <p className="text-sm text-muted-foreground">Writer</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Screenplay</h3>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(assignedScript.filePath, "_blank")}
                        data-testid="button-open-new-tab"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open in New Tab
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        data-testid="button-download"
                      >
                        <a href={assignedScript.filePath} download>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </a>
                      </Button>
                    </div>
                  </div>
                  <div className="bg-white rounded border overflow-hidden" style={{ height: "500px" }}>
                    <iframe
                      src={assignedScript.filePath}
                      className="w-full h-full"
                      title={assignedScript.title}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="lg:sticky lg:top-8" data-testid="card-review-panel">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <img src={starIcon} alt="Star" className="w-8 h-8" />
                  Award Kudos
                </CardTitle>
                <CardDescription>
                  Rate this screenplay by distributing kudos (2-10)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-primary/10 rounded-md">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Kudos Remaining</span>
                    <span className="text-2xl font-bold" data-testid="text-kudos-remaining">
                      {kudosRemaining}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Kudos to Award (2-10)</Label>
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
                    Remaining after: <span className="font-semibold">{remainingAfter}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="review-text">Feedback (Optional)</Label>
                  <Textarea
                    id="review-text"
                    placeholder="Share your thoughts on this screenplay..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    className="resize-none min-h-24"
                    data-testid="textarea-review"
                  />
                </div>

                <Button
                  onClick={handleSubmitReview}
                  disabled={!canDistribute || reviewMutation.isPending}
                  className="w-full"
                  data-testid="button-submit-review"
                >
                  {reviewMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Review & Get Next Script
                    </>
                  )}
                </Button>

                {!canDistribute && (
                  <p className="text-sm text-red-500 text-center">
                    Not enough kudos remaining
                  </p>
                )}

                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={handleSkipScript}
                    className="w-full"
                    data-testid="button-skip-script"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Skip & Get Different Script
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
