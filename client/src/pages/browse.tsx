import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award, FileText, Filter, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import type { Script, User } from "@shared/schema";

type ScriptWithUser = Script & { user: User };

const GENRES = ["All", "Action", "Comedy", "Drama", "Horror", "Sci-Fi", "Thriller", "Romance", "Fantasy", "Mystery", "Western", "Animation", "Documentary"];
const SORT_OPTIONS = [
  { value: "kudos", label: "Most Kudos" },
  { value: "recent", label: "Recent" },
  { value: "random", label: "Random" },
];

export default function BrowsePage() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [sortBy, setSortBy] = useState("kudos");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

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

  const scriptsQueryUrl = `/api/scripts?genre=${encodeURIComponent(selectedGenre)}&sortBy=${encodeURIComponent(sortBy)}${debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : ""}`;

  const { data: scripts = [], isLoading } = useQuery<ScriptWithUser[]>({
    queryKey: [scriptsQueryUrl],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-browse-title">
            Browse Scripts
          </h1>
          <p className="text-lg text-muted-foreground">
            Discover screenplays from fellow writers
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8" data-testid="card-filters">
          <CardContent className="p-6 space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by title, genre, or writer name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
                data-testid="input-search"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setSearchQuery("")}
                  data-testid="button-clear-search"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Genre and Sort Filters */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">Filters:</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {GENRES.map((genre) => (
                  <Badge
                    key={genre}
                    variant={selectedGenre === genre ? "default" : "outline"}
                    className="cursor-pointer hover-elevate"
                    onClick={() => setSelectedGenre(genre)}
                    data-testid={`badge-genre-${genre.toLowerCase()}`}
                  >
                    {genre}
                  </Badge>
                ))}
              </div>

              <div className="ml-auto">
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40" data-testid="select-sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Active Search Display */}
            {debouncedSearch && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Showing results for:</span>
                <Badge variant="secondary" className="gap-1">
                  "{debouncedSearch}"
                  <X
                    className="w-3 h-3 cursor-pointer hover:text-foreground"
                    onClick={() => setSearchQuery("")}
                  />
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scripts Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        ) : scripts.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg text-muted-foreground mb-2">No scripts found</p>
              <p className="text-sm text-muted-foreground">
                {debouncedSearch
                  ? `No results for "${debouncedSearch}". Try a different search term.`
                  : selectedGenre !== "All"
                  ? "Try selecting a different genre"
                  : "Check back later for new submissions"}
              </p>
              {(debouncedSearch || selectedGenre !== "All") && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedGenre("All");
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear all filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scripts.map((script) => (
              <Card key={script.id} className="hover-elevate flex flex-col" data-testid={`card-browse-script-${script.id}`}>
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-semibold mb-2 line-clamp-2" data-testid={`text-browse-title-${script.id}`}>
                        {script.title}
                      </h3>
                      <Badge variant="outline" className="mb-2">{script.genre}</Badge>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Award className="w-5 h-5 text-primary" />
                      <span className="text-lg font-bold" data-testid={`text-browse-kudos-${script.id}`}>
                        {script.totalKudosReceived}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3 flex-1">
                    {script.logline}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t">
                    <div className="flex items-center gap-2 min-w-0">
                      {script.user.profileImageUrl ? (
                        <img
                          src={script.user.profileImageUrl}
                          alt={script.user.firstName || "User"}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-semibold text-primary">
                            {(script.user.firstName?.[0] || script.user.email?.[0] || "?").toUpperCase()}
                          </span>
                        </div>
                      )}
                      <span className="text-sm font-medium truncate">
                        {script.user.firstName || script.user.email?.split("@")[0] || "Anonymous"}
                      </span>
                    </div>
                    <Link href={`/read/${script.id}`}>
                      <Button size="sm" data-testid={`button-read-${script.id}`}>
                        Read & Review
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
