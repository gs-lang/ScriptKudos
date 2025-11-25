import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileText, Home, LogOut, Trophy, Upload, Wallet } from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import logoImage from "@assets/generated_images/typewriter_typing_dollar_signs_logo.png";

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/auth/logout");
    },
    onSuccess: () => {
      queryClient.clear();
      setLocation("/");
    },
  });

  if (!isAuthenticated) {
    return null;
  }

  const displayName = user?.firstName || user?.email?.split("@")[0] || "User";
  const initials = user?.firstName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo & Navigation */}
        <div className="flex items-center gap-8">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer hover-elevate px-3 py-2 rounded-md -ml-3" data-testid="link-logo">
              <img src={logoImage} alt="ScriptShare Logo" className="w-20 h-20" />
              <span className="font-bold text-xl">ScriptShare</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/">
              <Button
                variant={location === "/" ? "secondary" : "ghost"}
                className="gap-2"
                data-testid="nav-home"
              >
                <Home className="w-4 h-4" />
                Dashboard
              </Button>
            </Link>
            <Link href="/browse">
              <Button
                variant={location === "/browse" || location.startsWith("/read") ? "secondary" : "ghost"}
                className="gap-2"
                data-testid="nav-browse"
              >
                <FileText className="w-4 h-4" />
                Browse Scripts
              </Button>
            </Link>
            <Link href="/upload">
              <Button
                variant={location === "/upload" ? "secondary" : "ghost"}
                className="gap-2"
                data-testid="nav-upload"
              >
                <Upload className="w-4 h-4" />
                Upload
              </Button>
            </Link>
            <Link href="/wallet">
              <Button
                variant={location === "/wallet" ? "secondary" : "ghost"}
                className="gap-2"
                data-testid="nav-wallet"
              >
                <Wallet className="w-4 h-4" />
                Wallet
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button
                variant={location === "/leaderboard" ? "secondary" : "ghost"}
                className="gap-2"
                data-testid="nav-leaderboard"
              >
                <Trophy className="w-4 h-4" />
                Leaderboard
              </Button>
            </Link>
          </nav>
        </div>

        {/* User Menu */}
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 hover-elevate" data-testid="button-user-menu">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={displayName} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline">{displayName}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-2">
                <p className="text-sm font-medium">{displayName}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/">
                  <div className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-dashboard">
                    <Home className="w-4 h-4" />
                    Dashboard
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/browse">
                  <div className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-browse">
                    <FileText className="w-4 h-4" />
                    Browse Scripts
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/upload">
                  <div className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-upload">
                    <Upload className="w-4 h-4" />
                    Upload Script
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/wallet">
                  <div className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-wallet">
                    <Wallet className="w-4 h-4" />
                    Wallet
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/leaderboard">
                  <div className="flex items-center gap-2 w-full cursor-pointer" data-testid="menu-leaderboard">
                    <Trophy className="w-4 h-4" />
                    Leaderboard
                  </div>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => logoutMutation.mutate()}
                data-testid="menu-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t px-4 py-2 flex justify-around">
        <Link href="/">
          <Button
            variant={location === "/" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1"
          >
            <Home className="w-4 h-4" />
            <span className="text-xs">Home</span>
          </Button>
        </Link>
        <Link href="/browse">
          <Button
            variant={location === "/browse" || location.startsWith("/read") ? "secondary" : "ghost"}
            size="sm"
            className="gap-1"
          >
            <FileText className="w-4 h-4" />
            <span className="text-xs">Browse</span>
          </Button>
        </Link>
        <Link href="/upload">
          <Button
            variant={location === "/upload" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1"
          >
            <Upload className="w-4 h-4" />
            <span className="text-xs">Upload</span>
          </Button>
        </Link>
        <Link href="/wallet">
          <Button
            variant={location === "/wallet" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1"
          >
            <Wallet className="w-4 h-4" />
            <span className="text-xs">Wallet</span>
          </Button>
        </Link>
        <Link href="/leaderboard">
          <Button
            variant={location === "/leaderboard" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1"
          >
            <Trophy className="w-4 h-4" />
            <span className="text-xs">Top</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
