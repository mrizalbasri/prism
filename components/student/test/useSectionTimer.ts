"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The server accepts a section for 30 seconds after its time ends; keep 10 of those for the save itself.
const UPLOAD_GRACE_MS = 20_000;

/** Counts a section down and calls onExpire once, after giving a running upload a moment to finish. */
export function useSectionTimer(
  isUploading: boolean,
  onExpire: () => void
) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);
  const expiredDeadlineRef = useRef<number | null>(null);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const startTimer = useCallback((seconds: number) => {
    setTimeLeft(seconds);
    setDeadline(Date.now() + seconds * 1000);
  }, []);

  // Counting from a fixed deadline keeps the clock right through re-renders and throttled tabs.
  useEffect(() => {
    if (deadline === null) return;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [deadline]);

  const isTimeUp = deadline !== null && timeLeft <= 0;
  useEffect(() => {
    if (!isTimeUp || expiredDeadlineRef.current === deadline) return;

    const expire = () => {
      expiredDeadlineRef.current = deadline;
      onExpireRef.current();
    };
    if (!isUploading) {
      expire();
      return;
    }

    const timeoutId = window.setTimeout(
      expire,
      Math.max(0, deadline + UPLOAD_GRACE_MS - Date.now())
    );
    return () => window.clearTimeout(timeoutId);
  }, [isTimeUp, deadline, isUploading]);

  return { timeLeft, startTimer };
}
