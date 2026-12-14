import { tapSlop } from "@/lib/device/profile";

export type PointerPosition = {
  clientX: number;
  clientY: number;
  pointerType?: string | null;
  pointerId?: number;
};

export function isPrimaryPointer(event: { button: number; isPrimary?: boolean }) {
  return event.button === 0 && event.isPrimary !== false;
}

/** One gesture, with the same mouse, finger and car-screen tolerance as the games. */
export function isTap(start: PointerPosition, end: PointerPosition) {
  if (start.pointerId !== undefined && end.pointerId !== undefined && start.pointerId !== end.pointerId) return false;
  return Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) <= tapSlop(start.pointerType || end.pointerType);
}
