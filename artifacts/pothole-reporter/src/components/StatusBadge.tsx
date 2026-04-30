import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Hourglass, Upload, XCircle } from "lucide-react";
import type { ReportStatus } from "@workspace/api-client-react";

const STATUS_META: Record<
  ReportStatus,
  { label: string; className: string; Icon: typeof Clock }
> = {
  Uploaded: {
    label: "Uploaded",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    Icon: Upload,
  },
  Verified: {
    label: "Verified",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    Icon: CheckCircle2,
  },
  "In Progress": {
    label: "In Progress",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Hourglass,
  },
  Completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  Rejected: {
    label: "Rejected",
    className: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.Uploaded;
  const Icon = meta.Icon;
  return (
    <Badge
      variant="outline"
      className={`gap-1 border ${meta.className}`}
      data-testid={`badge-status-${status.replace(/\s+/g, "-").toLowerCase()}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </Badge>
  );
}
