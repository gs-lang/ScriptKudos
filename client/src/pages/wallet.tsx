import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DollarSign, ArrowRight, Clock, CheckCircle, AlertCircle, Wallet as WalletIcon, Coins, CreditCard, Loader2 } from "lucide-react";
import { useSearch, useLocation } from "wouter";
import type { PayoutRequest } from "@shared/schema";

interface WalletBalance {
  availableKudos: number;
  totalKudosReceived: number;
  kudosCashedOut: number;
  dollarValue: number;
}

interface PurchasedKudosBalance {
  availableKudos: number;
  purchasedKudos: number;
  spentKudos: number;
}

export default function Wallet() {
  const { toast } = useToast();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const [cashoutAmount, setCashoutAmount] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("10");
  const [isVerifying, setIsVerifying] = useState(false);

  const { data: balance, isLoading: balanceLoading } = useQuery<WalletBalance>({
    queryKey: ["/api/wallet/balance"],
  });

  const { data: purchasedBalance, refetch: refetchPurchased } = useQuery<PurchasedKudosBalance>({
    queryKey: ["/api/kudos/balance"],
  });

  const { data: payouts, isLoading: payoutsLoading } = useQuery<PayoutRequest[]>({
    queryKey: ["/api/wallet/payouts"],
  });

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const kudosSuccess = params.get("kudos_success");
    const sessionId = params.get("session_id");
    const kudosCancelled = params.get("kudos_cancelled");

    if (kudosSuccess === "true" && sessionId) {
      setIsVerifying(true);
      fetch("/api/kudos/purchase/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            toast({
              title: "Kudos purchased!",
              description: `You've added ${data.kudosAmount} kudos to your balance.`,
            });
            refetchPurchased();
            queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
            setLocation("/wallet", { replace: true });
          } else {
            toast({
              title: "Purchase verification failed",
              description: data.message || "Please try again or contact support.",
              variant: "destructive",
            });
          }
        })
        .catch(() => {
          toast({
            title: "Error",
            description: "Failed to verify purchase. Please try again.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsVerifying(false);
        });
    }

    if (kudosCancelled === "true") {
      toast({
        title: "Purchase cancelled",
        description: "You can try again when you're ready.",
        variant: "destructive",
      });
      setLocation("/wallet", { replace: true });
    }
  }, [searchString, toast, refetchPurchased, setLocation]);

  const cashoutMutation = useMutation({
    mutationFn: async (kudosAmount: number) => {
      const response = await apiRequest("POST", "/api/wallet/cashout", { kudosAmount });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Cashout Requested",
        description: data.message,
      });
      setCashoutAmount("");
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/payouts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Cashout Failed",
        description: error.message || "Failed to process cashout request",
        variant: "destructive",
      });
    },
  });

  const purchaseKudosMutation = useMutation({
    mutationFn: async (kudosAmount: number) => {
      const response = await apiRequest("POST", "/api/kudos/purchase/create-checkout", { kudosAmount });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to create checkout session",
        variant: "destructive",
      });
    },
  });

  const handleCashout = () => {
    const amount = parseInt(cashoutAmount);
    if (isNaN(amount) || amount < 1) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid kudos amount",
        variant: "destructive",
      });
      return;
    }
    if (balance && amount > balance.availableKudos) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough kudos to cash out this amount",
        variant: "destructive",
      });
      return;
    }
    cashoutMutation.mutate(amount);
  };

  const handleCashoutAll = () => {
    if (balance && balance.availableKudos > 0) {
      cashoutMutation.mutate(balance.availableKudos);
    }
  };

  const handlePurchaseKudos = () => {
    const amount = parseInt(purchaseAmount);
    if (isNaN(amount) || amount < 5 || amount > 1000) {
      toast({
        title: "Invalid Amount",
        description: "Please enter an amount between 5 and 1000",
        variant: "destructive",
      });
      return;
    }
    purchaseKudosMutation.mutate(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" /> Pending</Badge>;
      case "completed":
        return <Badge variant="default" className="gap-1 bg-green-600"><CheckCircle className="w-3 h-3" /> Completed</Badge>;
      case "failed":
        return <Badge variant="destructive" className="gap-1"><AlertCircle className="w-3 h-3" /> Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (balanceLoading || isVerifying) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">
            {isVerifying ? "Verifying your purchase..." : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3 mb-8">
        <WalletIcon className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Wallet</h1>
          <p className="text-muted-foreground">Manage your kudos - earn, buy, and cash out</p>
        </div>
      </div>

      {/* Earned Kudos Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          Earned Kudos (from script reviews)
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Available to Cash Out</CardDescription>
              <CardTitle className="text-3xl text-green-600" data-testid="text-available-balance">
                ${balance?.availableKudos || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{balance?.availableKudos || 0} kudos ready to cash out</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Earned</CardDescription>
              <CardTitle className="text-3xl" data-testid="text-total-earned">
                ${balance?.totalKudosReceived || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Lifetime kudos received</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Cashed Out</CardDescription>
              <CardTitle className="text-3xl" data-testid="text-cashed-out">
                ${balance?.kudosCashedOut || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Total withdrawn</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Purchased Kudos Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5 text-primary" />
          Purchased Kudos (for reading scripts)
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Available Balance</CardDescription>
              <CardTitle className="text-3xl text-primary" data-testid="text-purchased-available">
                {purchasedBalance?.availableKudos || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Kudos available to spend</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Purchased</CardDescription>
              <CardTitle className="text-3xl" data-testid="text-total-purchased">
                {purchasedBalance?.purchasedKudos || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Lifetime kudos bought</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Spent on Scripts</CardDescription>
              <CardTitle className="text-3xl" data-testid="text-spent-kudos">
                {purchasedBalance?.spentKudos || 0}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Total used for reading</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator className="my-8" />

      {/* Buy Kudos Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Buy Kudos
          </CardTitle>
          <CardDescription>
            Purchase kudos to read and rate screenplays. Each kudos costs $2.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="purchaseAmount">Kudos Amount (5-1000)</Label>
              <div className="flex gap-2">
                <Input
                  id="purchaseAmount"
                  type="number"
                  min="5"
                  max="1000"
                  placeholder="Enter kudos amount"
                  value={purchaseAmount}
                  onChange={(e) => setPurchaseAmount(e.target.value)}
                  data-testid="input-purchase-amount"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPurchaseAmount("10")}
                  className="whitespace-nowrap"
                >
                  10
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPurchaseAmount("50")}
                  className="whitespace-nowrap"
                >
                  50
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPurchaseAmount("100")}
                  className="whitespace-nowrap"
                >
                  100
                </Button>
              </div>
            </div>
            <div className="flex items-end gap-2">
              <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block mb-3" />
              <div className="space-y-2">
                <Label>You'll Pay</Label>
                <div className="h-9 px-3 border rounded-md flex items-center bg-muted font-semibold">
                  ${(parseInt(purchaseAmount) || 0) * 2}
                </div>
              </div>
            </div>
          </div>
          <Button
            onClick={handlePurchaseKudos}
            disabled={!purchaseAmount || purchaseKudosMutation.isPending}
            className="w-full mt-6"
            data-testid="button-buy-kudos"
          >
            {purchaseKudosMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                Buy {purchaseAmount} Kudos for ${(parseInt(purchaseAmount) || 0) * 2}
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-3">
            Secure payment powered by Stripe
          </p>
        </CardContent>
      </Card>

      {/* Cash Out Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Cash Out Earned Kudos
          </CardTitle>
          <CardDescription>
            Exchange your earned kudos for real money. Each kudos is worth exactly $1.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="kudosAmount">Kudos Amount</Label>
              <div className="flex gap-2">
                <Input
                  id="kudosAmount"
                  type="number"
                  min="1"
                  max={balance?.availableKudos || 0}
                  placeholder="Enter kudos amount"
                  value={cashoutAmount}
                  onChange={(e) => setCashoutAmount(e.target.value)}
                  data-testid="input-cashout-amount"
                />
                <Button
                  variant="outline"
                  onClick={() => setCashoutAmount(String(balance?.availableKudos || 0))}
                  disabled={!balance?.availableKudos}
                  data-testid="button-max-amount"
                >
                  Max
                </Button>
              </div>
            </div>
            <div className="flex items-end gap-2">
              <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block mb-3" />
              <div className="space-y-2">
                <Label>You'll Receive</Label>
                <div className="h-9 px-3 border rounded-md flex items-center bg-muted font-semibold">
                  ${cashoutAmount || 0}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleCashout}
              disabled={!cashoutAmount || cashoutMutation.isPending}
              className="flex-1"
              data-testid="button-cashout"
            >
              {cashoutMutation.isPending ? "Processing..." : "Request Cashout"}
            </Button>
            <Button
              variant="secondary"
              onClick={handleCashoutAll}
              disabled={!balance?.availableKudos || cashoutMutation.isPending}
              data-testid="button-cashout-all"
            >
              Cash Out All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader>
          <CardTitle>Payout History</CardTitle>
          <CardDescription>Your cashout requests and their status</CardDescription>
        </CardHeader>
        <CardContent>
          {payoutsLoading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted rounded" />
              ))}
            </div>
          ) : payouts && payouts.length > 0 ? (
            <div className="space-y-4">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`payout-item-${payout.id}`}
                >
                  <div className="space-y-1">
                    <p className="font-medium">${payout.dollarAmount}</p>
                    <p className="text-sm text-muted-foreground">
                      {payout.kudosAmount} kudos
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        {new Date(payout.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {getStatusBadge(payout.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <WalletIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No payout history yet</p>
              <p className="text-sm text-muted-foreground">
                Earn kudos by getting reviews on your scripts, then cash them out here!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
