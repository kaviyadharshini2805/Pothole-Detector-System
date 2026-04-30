import { Check, Hourglass, Upload, XCircle, Sparkles } from "lucide-react";
import type { ReportStatus } from "@workspace/api-client-react";

const STEPS: ReportStatus[] = [
  "Uploaded",
  "Verified",
  "In Progress",
  "Completed",
];

const STEP_ICON: Record<
  Exclude<ReportStatus, "Rejected">,
  typeof Check
> = {
  Uploaded: Upload,
  Verified: Sparkles,
  "In Progress": Hourglass,
  Completed: Check,
};

interface StatusTimelineProps {
  status: ReportStatus;
}

export function StatusTimeline({ status }: StatusTimelineProps) {
  if (status === "Rejected") {
    return (
      <div
        className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        data-testid="status-timeline-rejected"
      >
        <XCircle className="h-4 w-4" />
        <span className="font-medium">Report rejected by admin</span>
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <div className="w-full" data-testid="status-timeline">
      <div className="flex items-center">
        {STEPS.map((step, idx) => {
          const Icon = STEP_ICON[step as Exclude<ReportStatus, "Rejected">];
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const dotClass = isDone
            ? "bg-primary text-primary-foreground border-primary"
            : isCurrent
              ? "bg-primary text-primary-foreground border-primary ring-4 ring-primary/20"
              : "bg-muted text-muted-foreground border-border";

          return (
            <div
              key={step}
              className="flex flex-1 items-center"
              data-testid={`timeline-step-${step.replace(/\s+/g, "-").toLowerCase()}`}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`grid h-7 w-7 place-items-center rounded-full border-2 ${dotClass}`}
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                </div>
                <span
                  className={`mt-1 whitespace-nowrap text-[10px] font-medium ${
                    isCurrent
                      ? "text-primary"
                      : isDone
                        ? "text-foreground"
                        : "text-muted-foreground"
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`mx-1 mb-5 h-0.5 flex-1 rounded-full ${
                    isDone ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
