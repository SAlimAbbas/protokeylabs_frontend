/**
 * Single shared page ticker for visible multi-image ProductCards.
 * Uses one global 500ms interval only while at least one subscriber is active,
 * pauses when the browser tab is hidden, and allows per-card stagger offsets so grids flip naturally.
 */

type Listener = (tick: number) => void;

const listeners = new Set<Listener>();
let timerId: number | null = null;
let tickCount = 0;
let slotCounter = 0;
let visibilityAttached = false;

function handleVisibilityChange() {
  if (typeof document === 'undefined') return;
  if (document.visibilityState === 'visible') {
    ensureTimerRunning();
  } else if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function ensureTimerRunning() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!visibilityAttached) {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    visibilityAttached = true;
  }
  if (listeners.size === 0 || document.visibilityState !== 'visible') return;
  if (timerId !== null) return;

  timerId = window.setInterval(() => {
    tickCount += 1;
    listeners.forEach((fn) => fn(tickCount));
  }, 500);
}

export function allocateCardStaggerSlot(): number {
  const slot = slotCounter % 5;
  slotCounter = (slotCounter + 1) % 10000;
  return slot;
}

export function subscribeCardTicker(listener: Listener): () => void {
  listeners.add(listener);
  ensureTimerRunning();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(timerId);
      timerId = null;
    }
  };
}
