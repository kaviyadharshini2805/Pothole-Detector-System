import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Construction, LayoutDashboard, ShieldCheck } from "lucide-react";

export function AppHeader() {
  const { user, isAuthenticated, login, logout } = useAuth();
  const [location] = useLocation();

  const initials = user
    ? ((user.firstName?.[0] ?? "") + (user.lastName?.[0] ?? "") ||
        user.email?.[0] ||
        "U").toUpperCase()
    : "";

  return (
    <header className="sticky top-0 z-30 w-full border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2" data-testid="link-logo">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Construction className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-base font-semibold tracking-tight">Pothole Reporter</p>
            <p className="text-xs text-muted-foreground">Help fix the road</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {isAuthenticated && (
            <>
              {user?.role === "admin" ? (
                <Link href="/admin">
                  <Button
                    variant={location === "/admin" ? "secondary" : "ghost"}
                    size="sm"
                    data-testid="link-admin"
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Admin
                  </Button>
                </Link>
              ) : (
                <Link href="/dashboard">
                  <Button
                    variant={location === "/dashboard" ? "secondary" : "ghost"}
                    size="sm"
                    data-testid="link-dashboard"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              )}
            </>
          )}

          {isAuthenticated ? (
            <div className="ml-2 flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl ?? undefined} alt="" />
                <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                data-testid="button-logout"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <Button onClick={login} size="sm" data-testid="button-login">
              Sign in
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
