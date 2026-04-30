import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction, MapPin } from "lucide-react";
import { EmailLoginForm } from "@/components/EmailLoginForm";

export default function Landing() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation(user?.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [isLoading, isAuthenticated, user, setLocation]);

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/20 via-background to-accent/30" />
      <div className="absolute -left-[10%] top-[20%] -z-10 h-[500px] w-[500px] rounded-full bg-primary/20 blur-3xl opacity-50 mix-blend-multiply animate-pulse" />
      <div className="absolute -right-[10%] bottom-[20%] -z-10 h-[500px] w-[500px] rounded-full bg-accent/20 blur-3xl opacity-50 mix-blend-multiply animate-pulse delay-1000" />
      
      <div className="w-full max-w-md px-4">
        <Card className="border-white/20 bg-white/60 shadow-xl backdrop-blur-xl dark:bg-black/60">
          <CardHeader className="space-y-3 pb-6 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg ring-1 ring-white/20">
              <MapPin className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
              <CardDescription className="text-sm">
                Enter your email to sign in or create an account
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <EmailLoginForm size="lg" />
            <div className="text-center text-xs text-muted-foreground">
              By signing in, you agree to our Terms of Service and Privacy Policy. No password required.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
