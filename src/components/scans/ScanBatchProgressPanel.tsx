import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  isDocumentScanBatchInProgress,
  type ApiDocumentScanBatch,
  type DocumentScanBatchItemStatus,
} from "@/lib/api/services/document-scans";
import { cn } from "@/lib/utils";

function itemStatusTone(status: DocumentScanBatchItemStatus) {
  switch (status) {
    case "Done":
      return "border-emerald-300/70 bg-emerald-50 text-emerald-900";
    case "Failed":
      return "border-red-300/70 bg-red-50 text-red-900";
    case "Processing":
      return "border-sky-300/70 bg-sky-50 text-sky-900";
    default:
      return "border-amber-300/70 bg-amber-50 text-amber-950";
  }
}

function currentFileName(batch: ApiDocumentScanBatch): string | null {
  const processing = batch.items?.find((item) => item.status === "Processing");
  if (processing?.fileName) return processing.fileName;
  const pending = batch.items?.find((item) => item.status === "Pending");
  return pending?.fileName ?? null;
}

export function ScanBatchProgressPanel({
  batch,
  onDismiss,
}: {
  batch: ApiDocumentScanBatch;
  /** Shown when batch is finished so the user can hide the panel. */
  onDismiss?: () => void;
}) {
  const total = Math.max(0, batch.totalFiles);
  const processed = Math.min(Math.max(0, batch.processedFiles), total || batch.processedFiles);
  const percent = total > 0 ? Math.round((processed / total) * 100) : 0;
  const inProgress = isDocumentScanBatchInProgress(batch.status);
  const activeFile = currentFileName(batch);
  const failedItems = (batch.items ?? []).filter((item) => item.status === "Failed");

  return (
    <div className="mb-4 rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {inProgress ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" /> : null}
            <h3 className="font-display text-sm font-semibold text-foreground">
              {inProgress ? "Scanning files…" : "Scan batch finished"}
            </h3>
            <span className="text-xs text-muted-foreground">
              {processed} / {total || "—"}
              {total > 0 ? ` (${percent}%)` : ""}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Status: <span className="font-medium text-foreground">{batch.status}</span>
            {activeFile && inProgress ? (
              <>
                {" "}
                · Current:{" "}
                <span className="font-medium text-foreground">{activeFile}</span>
              </>
            ) : null}
            {!inProgress ? (
              <>
                {" "}
                · {batch.successCount} succeeded
                {batch.failedCount > 0 ? `, ${batch.failedCount} failed` : ""}
              </>
            ) : null}
          </p>
        </div>
        {!inProgress && onDismiss ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 w-8 shrink-0 p-0"
            onClick={onDismiss}
            aria-label="Dismiss batch progress"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      <Progress value={percent} className="mt-3" />

      {(batch.items?.length ?? 0) > 0 ? (
        <ul className="mt-3 max-h-40 space-y-1.5 overflow-y-auto text-sm">
          {batch.items.map((item) => (
            <li
              key={item.itemId || item.fileName}
              className="flex items-start justify-between gap-2 rounded-md border border-border/60 bg-muted/20 px-2.5 py-1.5"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">{item.fileName}</p>
                {item.status === "Failed" && item.error ? (
                  <p className="mt-0.5 text-xs text-red-700">{item.error}</p>
                ) : null}
              </div>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                  itemStatusTone(item.status),
                )}
              >
                {item.status}
              </span>
            </li>
          ))}
        </ul>
      ) : failedItems.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-red-700">
          {failedItems.map((item) => (
            <li key={item.itemId || item.fileName}>
              {item.fileName}
              {item.error ? `: ${item.error}` : ""}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
