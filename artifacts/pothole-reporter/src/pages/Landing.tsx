import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Camera,
  MapPin,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useListRecentReports } from "@workspace/api-client-react";
import { ReportCard } from "@/components/ReportCard";
import { EmailLoginForm } from "@/components/EmailLoginForm";

export default function Landing() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: feed } = useListRecentReports();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation(user?.role === "admin" ? "/admin" : "/dashboard");
    }
  }, [isLoading, isAuthenticated, user, setLocation]);

  return (
    <div className="space-y-16 pb-16">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-accent/30" />
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 md:pt-28">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="h-3 w-3" /> AI-verified pothole reports
              </span>
              <h1
                className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl"
                data-testid="text-hero-title"
              >
                Spot a pothole?
                <span className="block text-primary">Report it in seconds.</span>
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground">
                Snap a photo, drop a pin, and our AI confirms the damage so
                public works can prioritize fixes — keeping your streets safer
                for everyone.
              </p>
              <div className="space-y-3">
                <EmailLoginForm size="lg" />
                <p className="text-xs text-muted-foreground">
                  No password needed — just type your email to start reporting.
                </p>
                <a href="#feed">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="-ml-3"
                    data-testid="button-cta-feed"
                  >
                    Or browse recent reports →
                  </Button>
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -left-4 -top-4 hidden h-72 w-72 rounded-full bg-primary/15 blur-3xl md:block" />
              <Card className="relative">
                <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
                  {[
                    {
                      Icon: Camera,
                      title: "1. Capture",
                      body: "Take a photo of the road damage.",
                    },
                    {
                      Icon: MapPin,
                      title: "2. Pin it",
                      body: "Drop a marker at the exact spot.",
                    },
                    {
                      Icon: Sparkles,
                      title: "3. AI verifies",
                      body: "Our model confirms the pothole.",
                    },
                  ].map(({ Icon, title, body }) => (
                    <div
                      key={title}
                      className="rounded-lg border border-border bg-background/60 p-4"
                    >
                      <span className="mb-3 grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <div className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-background/60 p-4 text-sm">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span>
                  Verified reports go straight to admins for triage and tracking.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="feed" className="mx-auto max-w-6xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Community feed
            </h2>
            <p className="text-sm text-muted-foreground">
              The most recent verified reports across all neighborhoods.
            </p>
          </div>
        </div>

        {feed && feed.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {feed.slice(0, 9).map((r) => (
              <ReportCard key={r.id} report={r} showReporter />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <Sparkles className="h-8 w-8 text-primary" />
              <p className="font-medium">No verified reports yet.</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Be the first to report a pothole — your neighbors (and tires)
                will thank you.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
