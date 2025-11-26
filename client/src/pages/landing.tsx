import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Film, Clapperboard, Star, Sparkles, Trophy, DollarSign, Wallet, Camera, ArrowRight, Check, User } from "lucide-react";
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
            <span className="font-bold text-4xl text-white drop-shadow-lg">ScriptKudos</span>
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
                  Upload your screenplay, invest $75 in the community, and receive 50 kudos to award other writers.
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

          <div className="relative max-w-3xl mx-auto">
            {/* Retro California decorative background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#F4A261]/20 via-[#7ECEC8]/20 to-[#E76F51]/20 rounded-2xl" />
            <div className="relative bg-card/80 backdrop-blur-sm rounded-2xl p-8 border-2 border-[#F4A261]/30 shadow-lg">
              <div className="flex items-center justify-center gap-3 mb-6">
                <img src={cashBagIcon} alt="" className="w-8 h-8" />
                <h3 className="text-2xl font-bold bg-gradient-to-r from-[#E76F51] via-[#F4A261] to-[#E9C46A] bg-clip-text text-transparent">The Writer's Payday</h3>
                <img src={cashBagIcon} alt="" className="w-8 h-8" />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-[#7ECEC8]/10 border border-[#7ECEC8]/20">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#7ECEC8] text-white font-bold flex items-center justify-center text-sm">1</span>
                    <span className="text-foreground">Fellow writers read and award kudos based on quality</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-[#F4A261]/10 border border-[#F4A261]/20">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#F4A261] text-white font-bold flex items-center justify-center text-sm">2</span>
                    <span className="text-foreground">Readers pay kudos to unlock and read your screenplay</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-[#E76F51]/10 border border-[#E76F51]/20">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#E76F51] text-white font-bold flex items-center justify-center text-sm">3</span>
                    <span className="text-foreground">Readers can tip extra kudos if they loved your work</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-[#E9C46A]/10 border border-[#E9C46A]/20">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-[#E9C46A] text-white font-bold flex items-center justify-center text-sm">4</span>
                    <span className="text-foreground">Cash out anytime — $1 per kudos through your Wallet</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Premiere Night */}
      <section className="py-24 px-4 relative overflow-hidden">
        {/* Retro California gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#7ECEC8]/30 via-[#F4A261]/20 to-[#E76F51]/30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E9C46A]/20 via-transparent to-transparent" />
        
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src={starIcon} alt="" className="w-8 h-8" />
            <img src={starIcon} alt="" className="w-10 h-10" />
            <img src={starIcon} alt="" className="w-8 h-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-[#E76F51] via-[#F4A261] to-[#E9C46A] bg-clip-text text-transparent">
            Ready for Your Premiere?
          </h2>
          <p className="text-xl md:text-2xl font-semibold mb-6 bg-gradient-to-r from-[#7ECEC8] to-[#F4A261] bg-clip-text text-transparent">
            Bet on yourself. Build your community.
          </p>
          <p className="text-lg text-foreground/80 mb-8 max-w-2xl mx-auto">
            Join a community of screenwriters dedicated to celebrating great storytelling. Write something exceptional. Get the recognition you deserve.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              className="text-lg px-8 gap-2 bg-gradient-to-r from-[#E76F51] to-[#F4A261] hover:from-[#E76F51]/90 hover:to-[#F4A261]/90 border-0 shadow-lg"
              data-testid="button-cta-signup"
            >
              <Clapperboard className="w-5 h-5" />
              Submit Your Screenplay
            </Button>
          </Link>
        </div>
      </section>

      {/* Founder Section */}
      <section className="py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#7ECEC8]/20 via-transparent to-[#E9C46A]/10" />
        <div className="max-w-4xl mx-auto text-center relative">
          <Dialog>
            <DialogTrigger asChild>
              <div className="cursor-pointer group">
                <div className="w-28 h-28 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#F4A261] to-[#E76F51] p-1 group-hover:from-[#E9C46A] group-hover:to-[#F4A261] transition-all shadow-lg">
                  <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                    <User className="w-12 h-12 text-[#F4A261]" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-[#E76F51] to-[#F4A261] bg-clip-text text-transparent">Meet Our Founder</h3>
                <p className="text-xl font-semibold mb-4 text-[#7ECEC8]">Greg Silverman</p>
                <p className="text-foreground/70 mb-6 max-w-2xl mx-auto">
                  From creative executive to running Stampede Ventures — discover why Greg created ScriptKudos as a home for screenwriters everywhere.
                </p>
                <Button size="lg" className="gap-2 bg-gradient-to-r from-[#7ECEC8] to-[#F4A261] hover:from-[#7ECEC8]/90 hover:to-[#F4A261]/90 border-0 shadow-lg" data-testid="button-about-founder">
                  Read His Message
                </Button>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle className="text-2xl">A Message from Our Founder</DialogTitle>
              </DialogHeader>
              <ScrollArea className="h-[60vh] pr-4">
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  <p>
                    Welcome to ScriptKudos, and thank you for being here. I'm <span className="text-foreground font-medium">Greg Silverman</span>. For most of my career — from my early days as a creative executive to overseeing creative development at Warner Bros., and now running my own company, Stampede Ventures — screenplays have been at the center of everything I do. There was a stretch where I was reading thirty scripts a week, chasing that electric feeling when a page surprises you, moves you, or introduces you to a voice you've never heard before. Some of the most memorable projects of my career began this way: discovering <em>Ten Things I Hate About You</em> in the old slush pile (scripts we technically weren't allowed to read), championing bold spec scripts like <em>The Hangover</em>, <em>The Accountant</em>, and <em>Crazy, Stupid, Love</em>. Original voices and unexpected pages have shaped my entire professional life.
                  </p>
                  <p>
                    Over the years I've met countless aspiring writers with talent, ambition, and heart — but without a welcoming place to be read, encouraged, or guided. The industry can feel impenetrable, and brilliant writers often fall through the cracks simply because they lack a community. ScriptKudos is my way of changing that. It's a space where writers can share work, support each other, and grow together without the fear or formality that too often surrounds the craft.
                  </p>
                  <p>
                    And here's something I learned early on, long before Stampede and long before the big studio jobs: reading scripts is just as valuable as writing them. When you read widely — good scripts, bad scripts, strange scripts — you begin to understand structure, pace, dialogue, and character at a cellular level. You develop instincts. You learn what makes a story sing and where it falls flat. ScriptKudos isn't just a submission platform; it's a living script library where every writer becomes sharper by studying the voices around them.
                  </p>
                  <p>
                    My hope is simple: that this becomes a home for you. A place where you find honest feedback, real connections, and the motivation to keep writing. Whether you're polishing your tenth feature or uploading your very first script, you're part of a community now — one built on enthusiasm, generosity, and the belief that great stories can come from anywhere.
                  </p>
                  <p className="text-foreground font-medium">
                    Welcome aboard, and happy writing.
                  </p>
                  <p className="text-foreground font-semibold text-primary">
                    — Greg Silverman
                  </p>
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 bg-gradient-to-r from-[#7ECEC8]/10 via-[#F4A261]/10 to-[#E76F51]/10 border-t border-[#F4A261]/20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoImage} alt="ScriptKudos Logo" className="w-10 h-10" />
            <span className="font-bold text-xl bg-gradient-to-r from-[#E76F51] to-[#F4A261] bg-clip-text text-transparent">ScriptKudos</span>
          </div>
          <p className="text-sm font-medium text-[#7ECEC8]">
            Where screenwriters earn their standing ovation
          </p>
        </div>
      </footer>
    </div>
  );
}
