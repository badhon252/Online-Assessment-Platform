"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";

export function useBehaviorTracking() {
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [fullscreenExitCount, setFullscreenExitCount] = useState(0);
  // Track whether user has entered fullscreen at least once,
  // so we don't count the initial non-fullscreen state as an "exit"
  const hasEnteredFullscreen = useRef(false);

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

  // Fullscreen exit detection — only count exits AFTER user has entered fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        hasEnteredFullscreen.current = true;
        return;
      }

      // Only count as an exit if the user had actually entered fullscreen before
      if (!hasEnteredFullscreen.current) return;

      setFullscreenExitCount((prev) => {
        const newCount = prev + 1;
        toast.warning(
          `Fullscreen exit detected! (${newCount} time${newCount > 1 ? "s" : ""})`,
          { duration: 3000 },
        );
        return newCount;
      });
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const enterFullscreen = useCallback(() => {
    document.documentElement.requestFullscreen?.().catch(() => {
      // Fullscreen not supported or blocked by browser
    });
  }, []);

  return { tabSwitchCount, fullscreenExitCount, enterFullscreen };
}
