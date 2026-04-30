import { useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EmailLoginFormProps {
  size?: "default" | "lg";
  onSignedIn?: () => void;
}

export function EmailLoginForm({
  size = "default",
  onSignedIn,
}: EmailLoginFormProps) {
  const { loginWithEmail } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const user = await loginWithEmail(email);
      toast({
        title: `Welcome${user.firstName ? `, ${user.firstName}` : ""}!`,
        description:
          user.role === "admin"
            ? "You're signed in as the admin."
            : "You're signed in. Time to spot some potholes.",
      });
      onSignedIn?.();
    } catch (err) {
      toast({
        title: "Couldn't sign in",
        description:
          err instanceof Error ? err.message : "Try a different email.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="flex w-full flex-col gap-2 sm:flex-row"
      data-testid="form-email-login"
    >
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`pl-9 ${size === "lg" ? "h-12 text-base" : ""}`}
          data-testid="input-email"
        />
      </div>
      <Button
        type="submit"
        size={size}
        disabled={submitting}
        data-testid="button-email-signin"
      >
        {submitting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <ArrowRight className="mr-2 h-4 w-4" />
        )}
        Sign in
      </Button>
    </form>
  );
}
