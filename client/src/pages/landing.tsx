import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Film, Clapperboard, Star, Sparkles, Trophy, DollarSign, Wallet, Camera, ArrowRight, Check } from "lucide-react";
import logoImage from "@assets/generated_images/hollywood_typewriter_oscar_logo.png";
import heroImage from "@assets/generated_images/massive_hollywood_sign_palm_springs.png";
import clapperboardIcon from "@assets/generated_images/retro_california_clapperboard_icon.png";
import filmReelIcon from "@assets/generated_images/retro_california_film_reel_icon.png";
import trophyIcon from "@assets/generated_images/retro_california_oscar_icon.png";
import cameraIcon from "@assets/generated_images/retro_camera_icon_solid_background.png";
import starIcon from "@assets/generated_images/retro_california_star_icon.png";
import cashBagIcon from "@assets/generated_images/retro_california_cash_bag_icon.png";

export default function Landing() {
  const ctaSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const smoothScrollTo = (element: HTMLElement, duration: number) => {
      const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const startPosition = window.pageYOffset;
      const distance = targetPosition - startPosition;
      let startTime: number | null = null;

      const easeInOutCubic = (t: number): number => {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      };

      const animation = (currentTime: number) => {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const progress = Math.min(timeElapsed / duration, 1);
        const easedProgress = easeInOutCubic(progress);
        
        window.scrollTo(0, startPosition + distance * easedProgress);
        
        if (timeElapsed < duration) {
          requestAnimationFrame(animation);
        }
      };

      requestAnimationFrame(animation);
    };

    const timer = setTimeout(() => {
      if (ctaSectionRef.current) {
        smoothScrollTo(ctaSectionRef.current, 4000);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-20 px-4 py-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-4">
          <div className="flex items-center">
            <span className="font-bold text-4xl text-white drop-shadow-lg">Scriptkudos</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-white hover:bg-white/20" data-testid="nav-login">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button data-testid="nav-signup">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Image Section */}
      <section className="relative overflow-hidden">
        <img 
          src={heroImage} 
          alt="Palm Springs with Hollywood Sign" 
          className="w-full h-auto"
        />
      </section>

      {/* CTA Section Below Hero */}
      <section ref={ctaSectionRef} className="py-16 px-4 bg-background">
        <div className="text-center max-w-4xl mx-auto">
          <p className="text-xl md:text-2xl text-foreground mb-8" data-testid="text-hero-subtitle">
            Upload your screenplay, review others, and get yours reviewed. Earn kudos and real money when your script shines.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="text-lg px-8 gap-2"
                data-testid="button-get-started"
              >
                Start Your Journey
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

      {/* How It Works - Cinema Steps */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src={clapperboardIcon} alt="Clapperboard" className="w-16 h-16" />
            </div>
            <h2 className="text-2xl md:text-3xl font-semibold" data-testid="text-how-it-works">
              Your Path to the Spotlight
            </h2>
            <p className="text-muted-foreground mt-2">Four acts to screenplay success</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center relative overflow-hidden" data-testid="card-step-1">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={filmReelIcon} alt="Film" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Act I: Submit</h3>
                <p className="text-muted-foreground">
                  Upload your screenplay, invest $100 in the community, and receive 50 kudos to award other writers.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center relative overflow-hidden" data-testid="card-step-2">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={cameraIcon} alt="Camera" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Act II: Review</h3>
                <p className="text-muted-foreground">
                  Read fellow screenwriters' work and distribute all 50 kudos. Award 50 to one masterpiece or spread across many.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center relative overflow-hidden" data-testid="card-step-3">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={starIcon} alt="Premiere" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Act III: Premiere</h3>
                <p className="text-muted-foreground">
                  Once you award all your kudos, your script goes live. The spotlight is yours — earn kudos from other writers and fans.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center relative overflow-hidden" data-testid="card-step-4">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={trophyIcon} alt="Trophy" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Act IV: Triumph</h3>
                <p className="text-muted-foreground">
                  Cash out your kudos anytime. Each kudos equals $1 — your talent translated into real earnings.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Value Props - Awards Season */}
      <section className="py-24 px-4 bg-card relative overflow-hidden">
        
        <div className="max-w-7xl mx-auto relative">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">
                A Fair Review System
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Like the Academy, every writer must engage with the community before their work is considered. Quality rises to the top.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Merit-Based Recognition:</strong> Award kudos based on craft, not obligation
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Industry Community:</strong> Connect with fellow storytellers who understand the craft
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Transparent Rankings:</strong> Watch your script climb the charts
                  </span>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">
                Build Your Legacy
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Every kudos is a vote of confidence from a fellow screenwriter. Top scripts get featured — like nominations for the big awards.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Get Featured:</strong> High-kudos scripts appear on the leaderboard
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Honest Feedback:</strong> Learn from reviews and refine your voice
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <img src={starIcon} alt="Star" className="w-10 h-10 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">Network:</strong> Connect with writers who champion your work
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Earn Money Section - Box Office */}
      <section className="py-24 px-4" data-testid="section-earn-money">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-2 mb-4">
              <img src={cashBagIcon} alt="Cash Bag" className="w-12 h-12" />
            </div>
            <h2 className="text-2xl md:text-3xl font-semibold mb-4">
              Your Box Office Returns
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              When your screenplay captivates readers, you earn real money. It's your premiere payday.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center" data-testid="card-earn-kudos">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={starIcon} alt="Star" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Earn Standing Ovations</h3>
                <p className="text-muted-foreground">
                  When writers review your script and love it, they award you kudos. The more compelling your story, the more you earn.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-readers-pay">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={cameraIcon} alt="Camera" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Sell Tickets</h3>
                <p className="text-muted-foreground">
                  Readers purchase kudos to access your script. Top-rated screenplays command premium prices — and every kudos spent is yours.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center" data-testid="card-cash-out">
              <CardContent className="pt-12 pb-8 px-6">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <img src={cashBagIcon} alt="Cash Bag" className="w-16 h-16" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Collect Your Royalties</h3>
                <p className="text-muted-foreground">
                  Convert kudos to dollars anytime. Each kudos equals $1. No minimums, no waiting — your talent pays immediately.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="bg-card rounded-lg p-8 max-w-3xl mx-auto border border-primary/20">
            <div className="flex items-center justify-center gap-3 mb-6">
              <h3 className="text-xl font-semibold">The Writer's Payday</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">1.</span>
                  <span className="text-muted-foreground">Fellow writers read and award kudos based on quality</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">2.</span>
                  <span className="text-muted-foreground">Readers pay kudos to unlock and read your screenplay</span>
                </p>
              </div>
              <div className="space-y-3">
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">3.</span>
                  <span className="text-muted-foreground">Readers can tip extra kudos if they loved your work</span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="text-primary font-bold">4.</span>
                  <span className="text-muted-foreground">Cash out anytime — $1 per kudos through your Wallet</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Premiere Night */}
      <section className="py-24 px-4 relative overflow-hidden">
        {/* Spotlight effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Star className="w-5 h-5 text-primary fill-primary" />
            <Star className="w-6 h-6 text-primary fill-primary" />
            <Star className="w-5 h-5 text-primary fill-primary" />
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">
            Ready for Your Premiere?
          </h2>
          <p className="text-xl md:text-2xl font-medium text-primary mb-6">
            Bet on yourself. Build your community.
          </p>
          <p className="text-lg text-muted-foreground mb-8">
            Join a community of screenwriters dedicated to celebrating great storytelling. Write something exceptional. Get the recognition you deserve.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="text-lg px-8 gap-2"
              data-testid="button-cta-signup"
            >
              <Clapperboard className="w-5 h-5" />
              Submit Your Screenplay
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src={logoImage} alt="Scriptkudos Logo" className="w-8 h-8" />
            <span className="font-semibold">Scriptkudos</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Where screenwriters earn their standing ovation
          </p>
        </div>
      </footer>
    </div>
  );
}
