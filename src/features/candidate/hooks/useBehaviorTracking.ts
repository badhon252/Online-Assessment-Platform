"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export function useBehaviorTracking() {
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [fullscreenExitCount, setFullscreenExitCount] = useState(0);

  // Tab visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => {
          const newCount = prev + 1;
          toast.warning(
            `Tab switch detected! (${newCount} time${newCount > 1 ? "s" : ""})`,
            { duration: 3000 },
          );
          return newCount;
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Fullscreen exit detection
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setFullscreenExitCount((prev) => {
          const newCount = prev + 1;
          toast.warning(
            `Fullscreen exit detected! (${newCount} time${newCount > 1 ? "s" : ""})`,
            { duration: 3000 },
          );
          return newCount;
        });
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const enterFullscreen = useCallback(() => {
    try {
      document.documentElement.requestFullscreen?.();
    } catch {
      // Fullscreen not supported
    }
  }, []);

  return { tabSwitchCount, fullscreenExitCount, enterFullscreen };
}
