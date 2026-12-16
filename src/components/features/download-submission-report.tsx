"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2 } from "lucide-react";
import { redirectIfExpired } from "~/components/admin/expired-session";
import { Button } from "~/components/ui/button";

function filenameFrom(response: Response, studentName: string) {
  const header = response.headers.get("Content-Disposition") ?? "";
  const match = /filename="([^"]+)"/.exec(header);
  if (match?.[1]) return match[1];
  const slug = studentName.trim().replace(/\s+/g, "-") || "Student";
  return `MathEncode-Scholarship-Report-${slug}.pdf`;
}

export function DownloadReportButton({
  id,
  studentName,
  onError,
}: {
  id: string;
  studentName: string;
  onError?: (message: string) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function download() {
    if (busy) return;
    setBusy(true);
    onError?.("");
    try {
      const response = await fetch(`/api/admin/test-submissions/${id}/report`);
      if (redirectIfExpired(response, (href) => router.replace(href))) return;
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        onError?.(body?.message || "Could not download this report.");
        return;
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filenameFrom(response, studentName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (downloadError) {
      console.error("Error downloading scholarship report:", downloadError);
      onError?.("Could not download this report.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-8 px-2.5"
      disabled={busy}
      aria-label={`Download report for ${studentName}`}
      onClick={(event) => {
        event.stopPropagation();
        void download();
      }}
    >
      {busy ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Download aria-hidden="true" />
      )}
      {busy ? "Preparing…" : "Download report"}
    </Button>
  );
}
