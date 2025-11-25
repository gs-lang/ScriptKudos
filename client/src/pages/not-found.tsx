import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import logoImage from "@assets/generated_images/typewriter_typing_dollar_signs_logo.png";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background px-4">
      <div className="py-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer hover-elevate px-3 py-2 rounded-md w-fit" data-testid="link-home-logo">
            <img src={logoImage} alt="ScriptShare Logo" className="w-10 h-10" />
            <span className="font-bold text-xl">ScriptShare</span>
          </div>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <Card className="w-full max-w-md" data-testid="card-not-found">
          <CardContent className="pt-6">
            <div className="flex mb-4 gap-2 items-center">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <h1 className="text-2xl font-bold">404 Page Not Found</h1>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              The page you're looking for doesn't exist or has been moved.
            </p>

            <Link href="/">
              <Button className="mt-6 w-full" data-testid="button-go-home">
                Go Back Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
