'use client';

import { useEffect, useState } from 'react';

function computeInitialSeconds(target: string | number | null | undefined): number {
  if (target === null || target === undefined) return 0;
  if (typeof target === 'number') {
    return Math.max(0, Math.floor(target));
  }
  const targetMs = Date.parse(target);
  if (Number.isNaN(targetMs)) return 0;
  return Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
}

export function useCountdown(targetIsoOrSeconds: string | number | null | undefined) {
  const [trackedTarget, setTrackedTarget] = useState(targetIsoOrSeconds);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    computeInitialSeconds(targetIsoOrSeconds),
  );

  if (trackedTarget !== targetIsoOrSeconds) {
    setTrackedTarget(targetIsoOrSeconds);
    setSecondsLeft(computeInitialSeconds(targetIsoOrSeconds));
  }

  useEffect(() => {
    if (targetIsoOrSeconds === null || targetIsoOrSeconds === undefined) return;

    const timer = window.setInterval(() => {
      if (typeof targetIsoOrSeconds === 'number') {
        setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      } else {
        setSecondsLeft(computeInitialSeconds(targetIsoOrSeconds));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetIsoOrSeconds]);

  return {
    secondsLeft,
    isExpired: secondsLeft <= 0,
  };
}
