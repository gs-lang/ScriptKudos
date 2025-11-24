import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Users, TrendingUp, Award } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-hero-title">
            Share Your Story, Earn Recognition
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8" data-testid="text-hero-subtitle">
            Upload your screenplay, review others, and get discovered. Every review earns kudos, every kudos builds your reputation.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="text-lg px-8"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-16" data-testid="text-how-it-works">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center" data-testid="card-step-1">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">1. Upload Your Script</h3>
                <p className="text-muted-foreground">
                  Upload your screenplay and receive 50 kudos to distribute. Your script enters review mode.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-2">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">2. Review 5 Screenplays</h3>
                <p className="text-muted-foreground">
                  Read and review 5 other scripts, distributing your 50 kudos amongst them based on quality.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-3">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">3. Get Discovered</h3>
                <p className="text-muted-foreground">
                  Once you complete 5 reviews, your script goes live. Earn kudos from other writers and build your reputation.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-24 px-4 bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">
                A Fair Review System
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Every writer must contribute to the community before gaining visibility. This ensures quality feedback and genuine engagement.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Quality Over Quantity:</strong> Distribute kudos based on merit, not obligation
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Community Driven:</strong> Build connections with fellow screenwriters
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Transparent Metrics:</strong> Track your kudos and see what resonates
                  </span>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">
                Build Your Reputation
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Each kudos you receive is worth recognition in the community. Top scripts rise to the top through genuine peer review.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Earn Recognition:</strong> High-kudos scripts get featured and discovered
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Constructive Feedback:</strong> Learn from reviews and improve your craft
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Network Effect:</strong> Connect with writers who appreciate your work
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-semibold mb-6">
            Ready to Share Your Screenplay?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join a community of screenwriters committed to honest feedback and mutual growth.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="text-lg px-8"
            data-testid="button-cta-signup"
          >
            Start Writing Your Story
          </Button>
        </div>
      </section>
    </div>
  );
}
