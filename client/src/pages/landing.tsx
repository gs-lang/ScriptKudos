import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Users, TrendingUp, Award, DollarSign, Wallet } from "lucide-react";
import logoImage from "@assets/generated_images/typewriter_typing_dollar_signs_logo.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Logo at Top */}
      <div className="absolute top-4 left-0 right-0 z-20 flex justify-center">
        <img src={logoImage} alt="ScriptShare Logo" className="w-[100px] h-[100px]" />
      </div>

      {/* Navigation */}
      <nav className="absolute top-28 left-0 right-0 z-20 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="font-bold text-2xl">ScriptShare</span>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" data-testid="nav-login">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button data-testid="nav-signup">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-background" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="text-hero-title">
            Kudos to you!!
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8" data-testid="text-hero-subtitle">
            Upload your screenplay, review others, and get discovered. Every review earns kudos, every kudo builds your reputation and your bottom line.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="text-lg px-8"
                data-testid="button-get-started"
              >
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-8"
                data-testid="button-login"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-16" data-testid="text-how-it-works">
            How It Works
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center" data-testid="card-step-1">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">1. Upload Your Script</h3>
                <p className="text-muted-foreground">
                  Upload your screenplay, contribute $100 to the community and receive 50 kudos to distribute.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-2">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">2. Distribute Your Kudos</h3>
                <p className="text-muted-foreground">
                  Read other scripts and distribute all 50 kudos based on quality. Give 50 to one great script or spread across many.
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
                  Once you distribute all your kudos, your script goes live. Earn kudos from other writers and build your reputation.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-step-4">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-4">4. Turn In Your Kudos</h3>
                <p className="text-muted-foreground">
                  Cash out your earned kudos anytime. Each kudo can be redeemed for $1.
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

      {/* Earn Money Section */}
      <section className="py-24 px-4" data-testid="section-earn-money">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold mb-4">
              Turn Exceptional Writing Into Real Earnings
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              When other writers love your screenplay, you get paid. It's that simple.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center" data-testid="card-earn-kudos">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <Award className="w-8 h-8 text-yellow-500" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Earn Kudos</h3>
                <p className="text-muted-foreground">
                  When writers review your script and find it exceptional, they award you kudos. The better your writing, the more kudos you earn.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-readers-pay">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Readers Pay to Read</h3>
                <p className="text-muted-foreground">
                  Casual readers purchase kudos to unlock scripts. High-rated scripts command higher prices, and every kudos spent goes directly to you.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-cash-out">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center">
                  <DollarSign className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Cash Out Anytime</h3>
                <p className="text-muted-foreground">
                  Convert your kudos to real dollars whenever you want. Each kudos equals $1 in your pocket. No minimum threshold, no waiting period.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="bg-card rounded-lg p-8 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Wallet className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-semibold">How Writers Earn</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">1.</span>
                  <span className="text-muted-foreground">Other writers review your script and award kudos based on quality</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">2.</span>
                  <span className="text-muted-foreground">Readers purchase access to your script using kudos they've bought</span>
                </p>
              </div>
              <div className="space-y-3">
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">3.</span>
                  <span className="text-muted-foreground">Readers can tip extra kudos after reading if they loved your work</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">4.</span>
                  <span className="text-muted-foreground">Cash out your kudos anytime at $1 per kudos through the Wallet</span>
                </p>
              </div>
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
            Join a community of screenwriters committed to honest feedback and mutual growth. Write something exceptional and get paid for it.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="text-lg px-8"
              data-testid="button-cta-signup"
            >
              I am ready to publish my screenplay
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
