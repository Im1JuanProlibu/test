'use client';

import { useSyncExternalStore } from 'react';
import { isAppReady, onAppReady } from '@/lib/app-state';

export function useAppReady() {
  return useSyncExternalStore(
    (cb) => onAppReady(cb),
    isAppReady,
    () => false,
  );
}
