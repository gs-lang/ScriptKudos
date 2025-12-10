import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileText, CheckCircle2, CreditCard, Award, Loader2, Share2, Twitter, Linkedin, Facebook } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import { insertScriptSchema } from "@shared/schema";
import { z } from "zod";
import type { UploadResult } from "@uppy/core";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const uploadFormSchema = insertScriptSchema.extend({
  title: z.string().min(1, "Title is required").max(200),
  genre: z.string().min(1, "Genre is required"),
  logline: z.string().min(10, "Logline must be at least 10 characters").max(500),
});

type UploadFormData = z.infer<typeof uploadFormSchema>;

const GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Sci-Fi",
  "Thriller",
  "Romance",
  "Fantasy",
  "Mystery",
  "Western",
  "Animation",
  "Documentary",
];

type PaymentStatus = {
  hasPayment: boolean;
  paymentId: string | null;
};

export default function UploadPage() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const queryClient = useQueryClient();
  const [uploadedFilePath, setUploadedFilePath] = useState<string>("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [uploadedScript, setUploadedScript] = useState<{ title: string; genre: string; logline: string } | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  const { data: paymentStatus, isLoading: paymentLoading, refetch: refetchPayment } = useQuery<PaymentStatus>({
    queryKey: ["/api/upload-payment/status"],
    enabled: isAuthenticated,
  });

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

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const paymentSuccess = params.get("payment_success");
    const sessionId = params.get("session_id");
    const paymentCancelled = params.get("payment_cancelled");

    if (paymentSuccess === "true" && sessionId) {
      setIsProcessingPayment(true);
      fetch("/api/upload-payment/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            toast({
              title: "Payment successful!",
              description: "You can now upload your screenplay.",
            });
            refetchPayment();
            setLocation("/upload", { replace: true });
          } else {
            toast({
              title: "Payment verification failed",
              description: "Please try again or contact support.",
              variant: "destructive",
            });
          }
        })
        .catch(() => {
          toast({
            title: "Error",
            description: "Failed to verify payment. Please try again.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsProcessingPayment(false);
        });
    }

    if (paymentCancelled === "true") {
      toast({
        title: "Payment cancelled",
        description: "You can try again when you're ready.",
        variant: "destructive",
      });
      setLocation("/upload", { replace: true });
    }
  }, [searchString, toast, refetchPayment, setLocation]);

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      title: "",
      genre: "",
      logline: "",
      filePath: "",
      userId: "",
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/upload-payment/create-checkout", {});
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Checkout failed",
        description: error.message || "Failed to create checkout session",
        variant: "destructive",
      });
    },
  });

  const createScriptMutation = useMutation({
    mutationFn: async (data: UploadFormData) => {
      return await apiRequest("POST", "/api/scripts", data);
    },
    onSuccess: (data: any, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/scripts/my-scripts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/upload-payment/status"] });
      setUploadedScript({
        title: variables.title,
        genre: variables.genre,
        logline: variables.logline,
      });
      setIsSuccess(true);
      setShowShareDialog(true);
      toast({
        title: "Script uploaded successfully!",
        description: "You've received 50 kudos. Share your news!",
      });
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
        title: "Upload failed",
        description: error.message || "Failed to upload script",
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    try {
      const response = await fetch("/api/objects/upload", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to get upload URL");
      const { uploadURL } = await response.json();
      return {
        method: "PUT" as const,
        url: uploadURL,
      };
    } catch (error) {
      toast({
        title: "Upload error",
        description: "Failed to prepare file upload",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL as string;
      try {
        const response = await fetch("/api/scripts/set-file", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ fileURL: uploadURL }),
        });
        if (!response.ok) throw new Error("Failed to save file");
        const { filePath } = await response.json();
        setUploadedFilePath(filePath);
        form.setValue("filePath", filePath);
        toast({
          title: "File uploaded",
          description: "Your script file has been uploaded successfully",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to process uploaded file",
          variant: "destructive",
        });
      }
    }
  };

  const onSubmit = (data: UploadFormData) => {
    if (!uploadedFilePath) {
      toast({
        title: "File required",
        description: "Please upload your script file",
        variant: "destructive",
      });
      return;
    }
    createScriptMutation.mutate(data);
  };

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const generateShareText = () => {
    if (!uploadedScript) return "";
    return `I just uploaded my screenplay "${uploadedScript.title}" (${uploadedScript.genre}) to ScriptKudos! 🎬 "I got 50 kudos to distribute to the best scripts. Join the community where writers support writers. #Screenwriting #WritingCommunity`;
  };

  const shareUrls = {
    twitter: () => {
      const text = encodeURIComponent(generateShareText());
      return `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent("https://scriptkudos.com")}`;
    },
    linkedin: () => {
      const text = encodeURIComponent(generateShareText());
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent("https://scriptkudos.com")}&summary=${text}`;
    },
    facebook: () => {
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://scriptkudos.com")}&quote=${encodeURIComponent(generateShareText())}`;
    },
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-12 pb-8">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-6 text-primary" />
            <h2 className="text-2xl font-bold mb-2 text-center">Script Uploaded!</h2>
            <p className="text-muted-foreground mb-6 text-center">
              You've received 50 kudos to distribute. Share your news!
            </p>

            <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Share2 className="w-5 h-5" />
                    Share Your Upload
                  </DialogTitle>
                  <DialogDescription>
                    Let your network know you've joined ScriptKudos! Choose a platform to share.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div className="bg-muted p-4 rounded-lg mb-4">
                    <p className="text-sm text-muted-foreground">{generateShareText()}</p>
                  </div>
                  <Button
                    className="w-full justify-start gap-3"
                    variant="outline"
                    onClick={() => window.open(shareUrls.twitter(), "_blank")}
                    data-testid="button-share-twitter"
                  >
                    <Twitter className="w-5 h-5" />
                    Share on Twitter
                  </Button>
                  <Button
                    className="w-full justify-start gap-3"
                    variant="outline"
                    onClick={() => window.open(shareUrls.linkedin(), "_blank")}
                    data-testid="button-share-linkedin"
                  >
                    <Linkedin className="w-5 h-5" />
                    Share on LinkedIn
                  </Button>
                  <Button
                    className="w-full justify-start gap-3"
                    variant="outline"
                    onClick={() => window.open(shareUrls.facebook(), "_blank")}
                    data-testid="button-share-facebook"
                  >
                    <Facebook className="w-5 h-5" />
                    Share on Facebook
                  </Button>
                  <div className="border-t pt-3 mt-3">
                    <Button
                      className="w-full"
                      onClick={() => {
                        setShowShareDialog(false);
                        setLocation("/");
                      }}
                      data-testid="button-go-to-dashboard"
                    >
                      Continue to Dashboard
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paymentLoading || isProcessingPayment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-12 pb-8">
            <Loader2 className="w-12 h-12 mx-auto mb-6 animate-spin text-primary" />
            <p className="text-muted-foreground">
              {isProcessingPayment ? "Verifying your payment..." : "Loading..."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!paymentStatus?.hasPayment) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold mb-2" data-testid="text-upload-title">
              Upload Your Screenplay
            </h1>
            <p className="text-lg text-muted-foreground">
              Join the ScriptKudos community of screenwriters
            </p>
          </div>

          <Card data-testid="card-payment-required">
            <CardHeader className="text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-primary" />
              <CardTitle className="text-2xl">Payment Required</CardTitle>
              <CardDescription className="text-base">
                To upload your screenplay, a one-time fee of $50 is required.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-primary/10 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-lg text-center">What you get:</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <Award className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span><strong>50 Kudos</strong> to distribute to other screenwriters</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Upload your screenplay to our community</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>After distributing all 50 kudos (to one script or many), your script becomes visible to everyone</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Award className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>Earn kudos from other writers (redeemable for $1 each)</span>
                  </li>
                </ul>
              </div>

              <div className="text-center">
                <p className="text-3xl font-bold text-primary mb-2">$50</p>
                <p className="text-sm text-muted-foreground">One-time payment per screenplay</p>
              </div>

              <Button
                onClick={() => checkoutMutation.mutate()}
                disabled={checkoutMutation.isPending}
                className="w-full"
                size="lg"
                data-testid="button-pay-now"
              >
                {checkoutMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay $50 & Upload Script
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                Secure payment powered by Stripe
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-upload-title">
            Upload Your Screenplay
          </h1>
          <p className="text-lg text-muted-foreground">
            Share your script and receive 50 kudos to distribute
          </p>
        </div>

        <Card data-testid="card-upload-form">
          <CardHeader>
            <CardTitle>Script Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <FormLabel>Script File</FormLabel>
                  <div className="border-2 border-dashed rounded-md p-8 text-center">
                    {uploadedFilePath ? (
                      <div className="flex items-center justify-center gap-3 text-primary">
                        <FileText className="w-6 h-6" />
                        <span className="font-medium" data-testid="text-file-uploaded">File uploaded successfully</span>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                        <ObjectUploader
                          maxNumberOfFiles={1}
                          maxFileSize={10485760}
                          onGetUploadParameters={handleGetUploadParameters}
                          onComplete={handleUploadComplete}
                        >
                          <div className="flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            <span>Choose Script File</span>
                          </div>
                        </ObjectUploader>
                        <p className="text-sm text-muted-foreground mt-2">
                          PDF, TXT, or FDX (Max 10MB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter your script title"
                          {...field}
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="genre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Genre</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-genre">
                            <SelectValue placeholder="Select a genre" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {GENRES.map((genre) => (
                            <SelectItem key={genre} value={genre}>
                              {genre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="logline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Logline</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="A brief, compelling description of your screenplay (10-500 characters)"
                          className="resize-none min-h-24"
                          {...field}
                          data-testid="input-logline"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createScriptMutation.isPending || !uploadedFilePath}
                  data-testid="button-submit-upload"
                >
                  {createScriptMutation.isPending ? "Uploading..." : "Upload Script"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
