import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DollarSign, ArrowRight, Clock, CheckCircle, AlertCircle, Wallet as WalletIcon, Loader2 } from "lucide-react";
import type { PayoutRequest } from "@shared/schema";

interface WalletBalance {
  availableKudos: number;
  totalKudosReceived: number;
  kudosCashedOut: number;
  dollarValue: number;
}

export default function Wallet() {
  const { toast } = useToast();
  const [cashoutAmount, setCashoutAmount] = useState("");

  const { data: balance, isLoading: balanceLoading } = useQuery<WalletBalance>({
    queryKey: ["/api/wallet/balance"],
  });

  const { data: payouts, isLoading: payoutsLoading } = useQuery<PayoutRequest[]>({
    queryKey: ["/api/wallet/payouts"],
  });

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

  if (balanceLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading...</p>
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
          <p className="text-muted-foreground">Manage your kudos and cash out your earnings</p>
        </div>
      </div>

      {/* Earned Kudos Section */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-600" />
          Your Kudos Balance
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

      {/* Cash Out Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Cash Out Your Kudos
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
