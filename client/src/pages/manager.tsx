import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Award, TrendingUp, FileText, Loader2, BarChart3 } from "lucide-react";
import type { User, UserStats, Review, Script } from "@shared/schema";
import { format } from "date-fns";

interface SignupWithStats extends User {
  stats: UserStats | null;
}

interface KudosActivity extends Review {
  reviewer: User;
  script: Script & { user: User };
}

export default function ManagerDashboard() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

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

  const { data: signups = [], isLoading: signupsLoading } = useQuery<SignupWithStats[]>({
    queryKey: ["/api/admin/signups"],
    enabled: isAuthenticated,
  });

  const { data: kudosActivity = [], isLoading: activityLoading } = useQuery<KudosActivity[]>({
    queryKey: ["/api/admin/kudos-activity"],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) {
    return null;
  }

  const totalUsers = signups.length;
  const totalWriters = signups.filter(s => s.stats && s.stats.scriptsUploaded > 0).length;
  const totalKudosDistributed = kudosActivity.reduce((sum, a) => sum + a.kudosGiven, 0);
  const totalReviews = kudosActivity.length;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold" data-testid="text-manager-title">
              Manager Dashboard
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Track signups and kudos distribution across the platform
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card data-testid="card-total-users">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Users className="w-8 h-8 text-primary mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-users">
                  {signupsLoading ? "..." : totalUsers}
                </p>
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-writers">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <FileText className="w-8 h-8 text-green-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-writers">
                  {signupsLoading ? "..." : totalWriters}
                </p>
                <p className="text-xs text-muted-foreground">Active Writers</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-reviews">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <TrendingUp className="w-8 h-8 text-blue-500 mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-reviews">
                  {activityLoading ? "..." : totalReviews}
                </p>
                <p className="text-xs text-muted-foreground">Total Reviews</p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-kudos">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Award className="w-8 h-8 text-primary mb-2" />
                <p className="text-2xl font-bold" data-testid="text-total-kudos">
                  {activityLoading ? "..." : totalKudosDistributed}
                </p>
                <p className="text-xs text-muted-foreground">Kudos Given</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="signups" className="space-y-6">
          <TabsList data-testid="tabs-manager">
            <TabsTrigger value="signups" data-testid="tab-signups">
              <Users className="w-4 h-4 mr-2" />
              User Signups
            </TabsTrigger>
            <TabsTrigger value="kudos" data-testid="tab-kudos">
              <Award className="w-4 h-4 mr-2" />
              Kudos Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signups">
            <Card>
              <CardHeader>
                <CardTitle>User Signups</CardTitle>
                <CardDescription>
                  All registered users sorted by signup date (newest first)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {signupsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : signups.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No users have signed up yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Signed Up</TableHead>
                          <TableHead className="text-center">Scripts</TableHead>
                          <TableHead className="text-center">Reviews</TableHead>
                          <TableHead className="text-center">Kudos Received</TableHead>
                          <TableHead className="text-center">Kudos to Give</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {signups.map((user) => (
                          <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                            <TableCell className="font-medium">
                              {user.firstName} {user.lastName}
                            </TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                              {user.createdAt 
                                ? format(new Date(user.createdAt), "MMM d, yyyy h:mm a")
                                : "N/A"}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge variant={user.stats?.scriptsUploaded ? "default" : "secondary"}>
                                {user.stats?.scriptsUploaded || 0}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              {user.stats?.reviewsCompleted || 0}
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="text-primary font-medium">
                                {user.stats?.totalKudosReceived || 0}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              {user.stats?.kudosToDistribute || 0}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kudos">
            <Card>
              <CardHeader>
                <CardTitle>Kudos Activity</CardTitle>
                <CardDescription>
                  All kudos distributions sorted by date (newest first)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activityLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : kudosActivity.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No kudos have been given yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Reviewer</TableHead>
                          <TableHead>Script</TableHead>
                          <TableHead>Script Author</TableHead>
                          <TableHead className="text-center">Kudos Given</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {kudosActivity.map((activity) => (
                          <TableRow key={activity.id} data-testid={`row-kudos-${activity.id}`}>
                            <TableCell>
                              {format(new Date(activity.createdAt), "MMM d, yyyy h:mm a")}
                            </TableCell>
                            <TableCell className="font-medium">
                              {activity.reviewer.firstName} {activity.reviewer.lastName}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{activity.script.title}</p>
                                <p className="text-xs text-muted-foreground">{activity.script.genre}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {activity.script.user.firstName} {activity.script.user.lastName}
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge className="bg-primary text-primary-foreground">
                                <Award className="w-3 h-3 mr-1" />
                                {activity.kudosGiven}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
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
