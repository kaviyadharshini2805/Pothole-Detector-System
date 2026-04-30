import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "./StatusBadge";
import { StatusTimeline } from "./StatusTimeline";
import { MapPin, Sparkles, User } from "lucide-react";
import type { Report } from "@workspace/api-client-react";
import { formatDistanceToNow } from "date-fns";

function imageHref(objectPath: string): string {
  if (!objectPath) return "";
  if (objectPath.startsWith("http")) return objectPath;
  if (objectPath.startsWith("/objects/")) return `/api/storage${objectPath}`;
  return objectPath;
}

interface ReportCardProps {
  report: Report;
  showReporter?: boolean;
  showTimeline?: boolean;
}

export function ReportCard({
  report,
  showReporter = false,
  showTimeline = true,
}: ReportCardProps) {
  const created = report.createdAt ? new Date(report.createdAt) : null;
  return (
    <Card
      className="group overflow-hidden transition-shadow hover:shadow-md"
      data-testid={`card-report-${report.id}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <img
          src={imageHref(report.imageUrl)}
          alt="Pothole report"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={report.status} />
        </div>
        {report.aiDetected && (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2 py-1 text-xs font-medium text-primary-foreground shadow-sm">
            <Sparkles className="h-3 w-3" />
            AI {Math.round(report.aiConfidence * 100)}%
          </div>
        )}
      </div>

      <CardContent className="space-y-3 p-4">
        {showTimeline && (
          <div className="rounded-md border border-border bg-muted/30 px-3 pt-3 pb-2">
            <StatusTimeline status={report.status} />
          </div>
        )}

        {report.description ? (
          <p className="line-clamp-2 text-sm text-foreground">
            {report.description}
          </p>
        ) : (
          <p className="text-sm italic text-muted-foreground">No description provided.</p>
        )}

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono">
            {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
          </span>
        </div>

        {report.aiNotes && (
          <p className="rounded-md bg-accent/40 px-2 py-1.5 text-xs text-accent-foreground">
            <Sparkles className="mr-1 inline h-3 w-3" />
            {report.aiNotes}
          </p>
        )}

        <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
          {showReporter && report.reporterName ? (
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3" /> {report.reporterName}
            </span>
          ) : (
            <span />
          )}
          {created && (
            <span>{formatDistanceToNow(created, { addSuffix: true })}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
