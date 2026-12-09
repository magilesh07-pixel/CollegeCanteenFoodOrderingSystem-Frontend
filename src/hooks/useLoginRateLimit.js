import { useCallback, useEffect, useState } from "react";

const MAX_ATTEMPTS = 3;

export function useLoginRateLimit() {
  const [attemptsRemaining, setAttemptsRemaining] = useState(MAX_ATTEMPTS);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined;

    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setAttemptsRemaining(MAX_ATTEMPTS);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const recordError = useCallback((err) => {
    const data = err?.data || {};
    if (typeof data.attemptsRemaining === "number") {
      setAttemptsRemaining(data.attemptsRemaining);
    }

    if (err?.status === 429) {
      setAttemptsRemaining(0);
      const seconds =
        typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0
          ? data.retryAfterSeconds
          : 300;
      setLockoutSeconds(seconds);
    }
  }, []);

  const resetLimit = useCallback(() => {
    setAttemptsRemaining(MAX_ATTEMPTS);
    setLockoutSeconds(0);
  }, []);

  return {
    maxAttempts: MAX_ATTEMPTS,
    attemptsRemaining,
    lockoutSeconds,
    isLocked: lockoutSeconds > 0,
    recordError,
    resetLimit,
  };
}
