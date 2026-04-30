import { useMemo, useState } from "react";
import {
  useGetAdminStats,
  useListAllReports,
  // useListAdminUsers,
  useUpdateReportStatus,
  type Report,
  type ReportStatus,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/StatusBadge";
import {
  CalendarClock,
  CheckCircle2,
  Hourglass,
  Sparkles,
  Users,
  XCircle,
  Upload,
  ClipboardList,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const STATUSES: ReportStatus[] = [
  "Uploaded",
  "Verified",
  "In Progress",
  "Completed",
  "Rejected",
];

const STATUS_TINT: Record<ReportStatus, string> = {
  Uploaded: "text-slate-700 bg-slate-100",
  Verified: "text-blue-700 bg-blue-100",
  "In Progress": "text-amber-700 bg-amber-100",
  Completed: "text-emerald-700 bg-emerald-100",
  Rejected: "text-rose-700 bg-rose-100",
};

const STATUS_ICON: Record<ReportStatus, typeof Upload> = {
  Uploaded: Upload,
  Verified: CheckCircle2,
  "In Progress": Hourglass,
  Completed: CheckCircle2,
  Rejected: XCircle,
};

function imageHref(objectPath: string): string {
  if (!objectPath) return "";
  if (objectPath.startsWith("http")) return objectPath;
  if (objectPath.startsWith("/objects/")) return `/api/storage${objectPath}`;
  return objectPath;
}

export default function Admin() {
  const [filter, setFilter] = useState<"all" | ReportStatus>("all");
  const { data: reports, isLoading } = useListAllReports();
  const { data: stats } = useGetAdminStats();
  // const { data: users } = useListAdminUsers();
  const users: any[] = [];
  const updateStatus = useUpdateReportStatus();
  const { toast } = useToast();
  const userList = useMemo(() => users ?? [], [users]);

  const onChange = async (id: number, status: ReportStatus) => {
    try {
      await updateStatus.mutateAsync({ id, data: { status } });
      toast({ title: "Status updated", description: `Report #${id} → ${status}` });
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    }
  };

  const filtered = (reports ?? []).filter((r) =>
    filter === "all" ? true : r.status === filter,
  );

  const countOf = (s: ReportStatus) =>
    stats?.byStatus.find((b) => b.status === s)?.count ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Admin dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Triage incoming reports and track progress.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <StatCard
          label="Total"
          value={stats?.total ?? 0}
          Icon={ClipboardList}
          tint="text-primary bg-primary/10"
          testId="stat-admin-total"
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />
        <StatCard
          label="Users"
          value={stats?.totalUsers ?? 0}
          Icon={Users}
          tint="text-violet-700 bg-violet-100"
          testId="stat-admin-users"
        />
        <StatCard
          label="Last 7 days"
          value={stats?.last7Days ?? 0}
          Icon={CalendarClock}
          tint="text-cyan-700 bg-cyan-100"
          testId="stat-admin-last7"
        />
        {STATUSES.map((s) => {
          const Icon = STATUS_ICON[s];
          return (
            <StatCard
              key={s}
              label={s}
              value={countOf(s)}
              Icon={Icon}
              tint={STATUS_TINT[s]}
              testId={`stat-admin-${s.replace(/\s+/g, "-").toLowerCase()}`}
              active={filter === s}
              onClick={() => setFilter(s)}
            />
          );
        })}
      </div>

      <Card>
        <CardContent className="space-y-4 p-4">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <TabsList className="flex-wrap">
              <TabsTrigger value="all" data-testid="tab-all">
                All
                <Badge variant="secondary" className="ml-2">
                  {reports?.length ?? 0}
                </Badge>
              </TabsTrigger>
              {STATUSES.map((s) => (
                <TabsTrigger
                  key={s}
                  value={s}
                  data-testid={`tab-${s.replace(/\s+/g, "-").toLowerCase()}`}
                >
                  {s}
                  <Badge variant="secondary" className="ml-2">
                    {countOf(s)}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center text-sm text-muted-foreground">
              <ClipboardList className="h-8 w-8 text-muted-foreground/60" />
              No reports match this filter yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Photo</TableHead>
                    <TableHead>Reporter</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>AI</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Update</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r: Report) => (
                    <TableRow key={r.id} data-testid={`row-report-${r.id}`}>
                      <TableCell>
                        <a
                          href={imageHref(r.imageUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="block h-14 w-14 overflow-hidden rounded-md border border-border"
                        >
                          <img
                            src={imageHref(r.imageUrl)}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </a>
                      </TableCell>
                      <TableCell className="text-sm">
                        {r.reporterName || (
                          <span className="text-muted-foreground">Unknown</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.latitude.toFixed(4)}, {r.longitude.toFixed(4)}
                      </TableCell>
                      <TableCell>
                        {r.aiDetected ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            <Sparkles className="h-3 w-3" />
                            {Math.round(r.aiConfidence * 100)}%
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {r.createdAt
                          ? formatDistanceToNow(new Date(r.createdAt), {
                              addSuffix: true,
                            })
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Select
                          value={r.status}
                          onValueChange={(v) => onChange(r.id, v as ReportStatus)}
                        >
                          <SelectTrigger
                            className="ml-auto w-[160px]"
                            data-testid={`select-status-${r.id}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-4">
          <div>
            <h2 className="text-lg font-semibold">Users</h2>
            <p className="text-sm text-muted-foreground">
              Everyone signed into the app, with their profile details and report counts.
            </p>
          </div>
          {userList.length === 0 ? (
            <div className="py-8 text-sm text-muted-foreground">No users yet.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {userList.map((u) => (
                <div key={u.id} className="rounded-lg border border-border p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={u.profileImageUrl ?? undefined} alt="" />
                      <AvatarFallback>
                        {(u.firstName?.[0] ?? u.email?.[0] ?? "U").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-medium">
                          {[u.firstName, u.lastName].filter(Boolean).join(" ") || u.email}
                        </p>
                        <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                          {u.role}
                        </Badge>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">Reports</p>
                      <p className="font-medium">{u.reportCount ?? 0}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-muted-foreground">Joined</p>
                      <p className="font-medium">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 break-all text-xs text-muted-foreground">{u.id}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  Icon: typeof Upload;
  tint: string;
  testId: string;
  active?: boolean;
  onClick?: () => void;
}

function StatCard({
  label,
  value,
  Icon,
  tint,
  testId,
  active,
  onClick,
}: StatCardProps) {
  const inner = (
    <>
      <div className="flex items-center gap-2">
        <span className={`grid h-8 w-8 place-items-center rounded-md ${tint}`}>
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-testid={testId}
        className={`rounded-lg border bg-card p-4 text-left transition-all hover:shadow-md ${
          active ? "border-primary ring-2 ring-primary/30" : "border-border"
        }`}
      >
        {inner}
      </button>
    );
  }

  return (
    <Card data-testid={testId}>
      <CardContent className="p-4">{inner}</CardContent>
    </Card>
  );
}
