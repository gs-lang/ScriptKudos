import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/Header";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import UploadPage from "@/pages/upload";
import BrowsePage from "@/pages/browse";
import ReadPage from "@/pages/read";
import ReviewPage from "@/pages/review";
import WalletPage from "@/pages/wallet";
import LeaderboardPage from "@/pages/leaderboard";
import ManagerDashboard from "@/pages/manager";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <>
      {isAuthenticated && <Header />}
      <Switch>
        {isLoading || !isAuthenticated ? (
          <>
            <Route path="/" component={Landing} />
            <Route path="/login" component={Login} />
            <Route path="/signup" component={Signup} />
          </>
        ) : (
          <>
            <Route path="/" component={Home} />
            <Route path="/upload" component={UploadPage} />
            <Route path="/browse" component={BrowsePage} />
            <Route path="/review" component={ReviewPage} />
            <Route path="/read/:id" component={ReadPage} />
            <Route path="/wallet" component={WalletPage} />
            <Route path="/leaderboard" component={LeaderboardPage} />
            <Route path="/manager" component={ManagerDashboard} />
          </>
        )}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
