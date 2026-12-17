"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** Browser-only value (e.g. the visitor's time zone) without an effect; `serverValue` during SSR/hydration. */
export function useBrowserValue<T extends string>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, read, () => serverValue);
}

export const detectTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
export const todayIso = () => new Date().toISOString().slice(0, 10);
