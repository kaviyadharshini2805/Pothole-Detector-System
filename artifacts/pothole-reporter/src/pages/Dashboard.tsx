import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import {
  useListMyReports,
  useGetMyStats,
  type ReportStatus,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportCard } from "@/components/ReportCard";
import {
  Plus,
  CheckCircle2,
  Clock,
  Hourglass,
  Upload,
  XCircle,
  Sparkles,
} from "lucide-react";

const STATUS_ORDER: ReportStatus[] = [
  "Uploaded",
  "Verified",
  "In Progress",
  "Completed",
  "Rejected",
];

const STATUS_VISUAL: Record<
  ReportStatus,
  { Icon: typeof Clock; tint: string }
> = {
  Uploaded: { Icon: Upload, tint: "text-slate-500 bg-slate-100" },
  Verified: { Icon: CheckCircle2, tint: "text-blue-700 bg-blue-100" },
  "In Progress": { Icon: Hourglass, tint: "text-amber-700 bg-amber-100" },
  Completed: { Icon: CheckCircle2, tint: "text-emerald-700 bg-emerald-100" },
  Rejected: { Icon: XCircle, tint: "text-rose-700 bg-rose-100" },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data: reports, isLoading: reportsLoading } = useListMyReports();
  const { data: stats } = useGetMyStats();

  const countByStatus = (s: ReportStatus) =>
    stats?.byStatus.find((b) => b.status === s)?.count ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground">
            Track the reports you've submitted and see how repairs are
            progressing.
          </p>
        </div>
        <Link href="/report">
          <Button size="lg" data-testid="button-new-report">
            <Plus className="mr-2 h-4 w-4" />
            Report a pothole
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Card data-testid="stat-total">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Total
              </p>
            </div>
            <p className="mt-2 text-2xl font-semibold">{stats?.total ?? 0}</p>
          </CardContent>
        </Card>
        {STATUS_ORDER.map((s) => {
          const v = STATUS_VISUAL[s];
          return (
            <Card key={s} data-testid={`stat-${s.replace(/\s+/g, "-").toLowerCase()}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-md ${v.tint}`}
                  >
                    <v.Icon className="h-4 w-4" />
                  </span>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {s}
                  </p>
                </div>
                <p className="mt-2 text-2xl font-semibold">{countByStatus(s)}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">Your reports</h2>
        {reportsLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        ) : reports && reports.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Plus className="h-6 w-6" />
              </span>
              <p className="font-medium">You haven't reported any potholes yet.</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Snap a photo of road damage and submit your first report.
              </p>
              <Link href="/report">
                <Button data-testid="button-empty-new-report">
                  <Plus className="mr-2 h-4 w-4" />
                  Report a pothole
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
