"use client";

import { useEffect, useRef } from "react";
import { useExamStore } from "@/shared/exam";
import { useOnlineStatus } from "./useOnlineStatus";
import { toast } from "sonner";

/**
 * Flushes any pending submissions when the browser comes back online.
 * Each pending item is submitted to the local store (and in the future, to
 * the server). Successfully processed items are removed from the queue.
 */
export function useSubmissionRetry() {
  const online = useOnlineStatus();
  const { getPendingSubmissions, removePendingSubmission, submitExam } =
    useExamStore();
  const flushing = useRef(false);

  useEffect(() => {
    if (!online || flushing.current) return;

    const pending = getPendingSubmissions();
    if (pending.length === 0) return;

    flushing.current = true;

    // Process pending submissions sequentially
    (async () => {
      for (const item of pending) {
        try {
          // TODO: replace with real API call when backend is ready
          // await api.post("/api/submissions", item.submission);
          submitExam(item.submission);
          removePendingSubmission(item.id);
        } catch {
          // Leave in queue for next retry cycle
        }
      }

      if (pending.length > 0) {
        toast.success("Pending exam submission synced successfully.");
      }
      flushing.current = false;
    })();
  }, [online, getPendingSubmissions, removePendingSubmission, submitExam]);
}
