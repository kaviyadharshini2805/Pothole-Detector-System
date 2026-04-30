import { useState } from "react";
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

type Filter = "all" | ReportStatus;

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { data: reports, isLoading: reportsLoading } = useListMyReports();
  const { data: stats } = useGetMyStats();
  const [filter, setFilter] = useState<Filter>("all");

  const countByStatus = (s: ReportStatus) =>
    stats?.byStatus.find((b) => b.status === s)?.count ?? 0;

  const filtered = (reports ?? []).filter((r) =>
    filter === "all" ? true : r.status === filter,
  );

  const filterLabel = filter === "all" ? "All your reports" : `${filter} reports`;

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
        {!isAdmin && (
          <Link href="/report">
            <Button size="lg" data-testid="button-new-report">
              <Plus className="mr-2 h-4 w-4" />
              Report a pothole
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatTile
          active={filter === "all"}
          onClick={() => setFilter("all")}
          label="Total"
          value={stats?.total ?? 0}
          Icon={Sparkles}
          tint="text-primary bg-primary/10"
          testId="stat-total"
        />
        {STATUS_ORDER.map((s) => {
          const v = STATUS_VISUAL[s];
          return (
            <StatTile
              key={s}
              active={filter === s}
              onClick={() => setFilter(s)}
              label={s}
              value={countByStatus(s)}
              Icon={v.Icon}
              tint={v.tint}
              testId={`stat-${s.replace(/\s+/g, "-").toLowerCase()}`}
            />
          );
        })}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{filterLabel}</h2>
          {filter !== "all" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFilter("all")}
              data-testid="button-clear-filter"
            >
              Clear filter
            </Button>
          )}
        </div>
        {reportsLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => (
              <ReportCard key={r.id} report={r} />
            ))}
          </div>
        ) : reports && reports.length > 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="font-medium">No reports in this category yet.</p>
              <p className="max-w-md text-sm text-muted-foreground">
                Try a different filter to see your other reports.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilter("all")}
              >
                Show all reports
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
                <Plus className="h-6 w-6" />
              </span>
              <p className="font-medium">You haven't reported any potholes yet.</p>
              {!isAdmin && (
                <>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Snap a photo of road damage and submit your first report.
                  </p>
                  <Link href="/report">
                    <Button data-testid="button-empty-new-report">
                      <Plus className="mr-2 h-4 w-4" />
                      Report a pothole
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

interface StatTileProps {
  active: boolean;
  onClick: () => void;
  label: string;
  value: number;
  Icon: typeof Clock;
  tint: string;
  testId: string;
}

function StatTile({
  active,
  onClick,
  label,
  value,
  Icon,
  tint,
  testId,
}: StatTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className={`group rounded-lg border bg-card p-4 text-left transition-all hover:shadow-md ${
        active
          ? "border-primary ring-2 ring-primary/30"
          : "border-border"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`grid h-8 w-8 place-items-center rounded-md ${tint}`}>
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </button>
  );
}
