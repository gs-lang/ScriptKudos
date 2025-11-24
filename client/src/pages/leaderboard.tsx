import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, TrendingUp, Trophy, Crown, Medal, FileText } from "lucide-react";
import { Link } from "wouter";
import type { Script, User, UserStats } from "@shared/schema";

type ScriptWithUser = Script & { user: User };
type StatsWithUser = UserStats & { user: User };

export default function LeaderboardPage() {
  const { data: trendingScripts, isLoading: trendingLoading } = useQuery<ScriptWithUser[]>({
    queryKey: ["/api/trending"],
  });

  const { data: topWriters, isLoading: writersLoading } = useQuery<StatsWithUser[]>({
    queryKey: ["/api/leaderboard"],
  });

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (index === 1) return <Medal className="w-5 h-5 text-gray-400" />;
    if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
            <p className="text-muted-foreground">Top scripts and writers in the community</p>
          </div>
        </div>

        <Tabs defaultValue="trending" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="trending" className="gap-2" data-testid="tab-trending">
              <TrendingUp className="w-4 h-4" />
              Trending Scripts
            </TabsTrigger>
            <TabsTrigger value="writers" className="gap-2" data-testid="tab-writers">
              <Award className="w-4 h-4" />
              Top Writers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Most Popular Scripts
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trendingLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
                    ))}
                  </div>
                ) : trendingScripts && trendingScripts.length > 0 ? (
                  <div className="space-y-4">
                    {trendingScripts.map((script, index) => (
                      <Link key={script.id} href={`/read/${script.id}`}>
                        <div
                          className="flex items-center gap-4 p-4 border rounded-lg hover-elevate cursor-pointer transition-colors"
                          data-testid={`trending-script-${script.id}`}
                        >
                          <div className="w-10 h-10 flex items-center justify-center">
                            {getRankIcon(index)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">{script.title}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>by {script.user.firstName || script.user.email?.split("@")[0] || "Anonymous"}</span>
                              <Badge variant="outline" className="text-xs">{script.genre}</Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                            <Award className="w-4 h-4 text-primary" />
                            <span className="font-bold text-primary">{script.totalKudosReceived}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No scripts yet. Be the first to upload!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="writers">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Top Rated Writers
                </CardTitle>
              </CardHeader>
              <CardContent>
                {writersLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
                    ))}
                  </div>
                ) : topWriters && topWriters.length > 0 ? (
                  <div className="space-y-4">
                    {topWriters.map((writer, index) => (
                      <div
                        key={writer.userId}
                        className="flex items-center gap-4 p-4 border rounded-lg"
                        data-testid={`top-writer-${writer.userId}`}
                      >
                        <div className="w-10 h-10 flex items-center justify-center">
                          {getRankIcon(index)}
                        </div>
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={writer.user.profileImageUrl || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {(writer.user.firstName?.[0] || writer.user.email?.[0] || "?").toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold">
                            {writer.user.firstName && writer.user.lastName
                              ? `${writer.user.firstName} ${writer.user.lastName}`
                              : writer.user.firstName || writer.user.email?.split("@")[0] || "Anonymous"}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {writer.scriptsUploaded} script{writer.scriptsUploaded !== 1 ? "s" : ""} uploaded
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                            <Award className="w-4 h-4 text-primary" />
                            <span className="font-bold text-primary">{writer.totalKudosReceived}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">kudos received</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No writers with kudos yet. Start reviewing to earn kudos!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
