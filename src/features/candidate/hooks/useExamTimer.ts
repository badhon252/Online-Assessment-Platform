"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseExamTimerProps {
  durationMinutes: number;
  onTimeout: () => void;
}

export function useExamTimer({
  durationMinutes,
  onTimeout,
}: UseExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const onTimeoutRef = useRef(onTimeout);

  // Keep the ref current without retriggering the interval effect
  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // Use ref so we always call the latest callback without restarting the interval
          onTimeoutRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }, []);

  return {
    timeLeft,
    formattedTime: formatTime(timeLeft),
    isExpired: timeLeft <= 0,
  };
}
