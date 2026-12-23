import { useEffect, useRef, useState } from 'react';

export const MIN_PROGRESS_MS = 950;
export const FINAL_HOLD_MS = 120;
const TRACK_TTL_MS = 15_000;

let progressMountedAt: number | null = null;

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function noteProgressMounted(): void {
  progressMountedAt = nowMs();
}

function peekProgressElapsed(): number | null {
  if (progressMountedAt === null) return null;
  const elapsed = nowMs() - progressMountedAt;
  if (elapsed < 0 || elapsed > TRACK_TTL_MS) return null;
  return elapsed;
}

export function consumeProgressElapsed(): number | null {
  const elapsed = peekProgressElapsed();
  progressMountedAt = null;
  return elapsed;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function computePlan(durationMs: number, elapsed: number | null) {
  if (durationMs <= 0 || (elapsed !== null && elapsed >= durationMs)) {
    return { skip: true, startPct: 100, remaining: 0 };
  }
  const startPct =
    elapsed !== null
      ? Math.min(82, Math.max(8, Math.round((elapsed / durationMs) * 85)))
      : 0;
  const remaining = elapsed !== null ? Math.max(480, durationMs - elapsed) : durationMs;
  return { skip: false, startPct, remaining };
}

export function useMinProgressReveal(
  active: boolean,
  durationMs: number = MIN_PROGRESS_MS,
): { pending: boolean; percent: number } {
  const planRef = useRef<{ skip: boolean; startPct: number; remaining: number } | null>(null);
  const [state, setState] = useState<{ done: boolean; percent: number }>(() => {
    if (!active || typeof window === 'undefined' || prefersReducedMotion()) {
      return { done: active, percent: 100 };
    }
    const plan = computePlan(durationMs, peekProgressElapsed());
    return { done: plan.skip, percent: plan.startPct };
  });

  useEffect(() => {
    if (!active) {
      planRef.current = null;
      setState((prev) => (prev.done === false && prev.percent === 0 ? prev : { done: false, percent: 0 }));
      return;
    }

    if (typeof window === 'undefined' || prefersReducedMotion()) {
      planRef.current = { skip: true, startPct: 100, remaining: 0 };
      setState((prev) => (prev.done === true && prev.percent === 100 ? prev : { done: true, percent: 100 }));
      return;
    }

    if (!planRef.current) {
      planRef.current = computePlan(durationMs, consumeProgressElapsed());
    }
    const plan = planRef.current;

    if (plan.skip) {
      setState((prev) => (prev.done === true && prev.percent === 100 ? prev : { done: true, percent: 100 }));
      return;
    }

    setState({ done: false, percent: plan.startPct });

    let rafId: number | null = null;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    const startTime = nowMs();

    const tick = () => {
      const t = Math.min(1, (nowMs() - startTime) / plan.remaining);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextPct = Math.min(100, Math.round(plan.startPct + (100 - plan.startPct) * eased));

      if (t < 1) {
        setState({ done: false, percent: nextPct });
        rafId = window.requestAnimationFrame(tick);
      } else {
        setState({ done: false, percent: 100 });
        holdTimer = setTimeout(() => {
          setState({ done: true, percent: 100 });
        }, FINAL_HOLD_MS);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) clearTimeout(holdTimer);
    };
  }, [active, durationMs]);

  if (!active) return { pending: false, percent: 0 };
  if (typeof window === 'undefined' || prefersReducedMotion()) {
    return { pending: false, percent: 100 };
  }
  if (!state.done && planRef.current === null) {
    const plan = computePlan(durationMs, peekProgressElapsed());
    return { pending: !plan.skip, percent: plan.startPct };
  }
  return { pending: !state.done, percent: state.percent };
}
