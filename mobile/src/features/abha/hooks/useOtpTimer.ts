import { useState, useEffect, useRef, useCallback } from 'react';

interface UseOtpTimerOptions {
  initialSeconds?: number;
  maxAttempts?: number;
  onExpire?: () => void;
}

export function useOtpTimer({
  initialSeconds = 30,
  maxAttempts = 3,
  onExpire,
}: UseOtpTimerOptions = {}) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [attempts, setAttempts] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(initialSeconds);

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [initialSeconds, onExpire]);

  useEffect(() => {
    startCountdown();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startCountdown]);

  const resend = useCallback(() => {
    if (attempts >= maxAttempts) return false;
    setAttempts((prev) => prev + 1);
    startCountdown();
    return true;
  }, [attempts, maxAttempts, startCountdown]);

  return {
    secondsLeft,
    canResend: secondsLeft === 0 && attempts < maxAttempts,
    isCountingDown: secondsLeft > 0,
    attempts,
    maxAttempts,
    attemptsLeft: Math.max(0, maxAttempts - attempts),
    resend,
    resetTimer: startCountdown,
  };
}
