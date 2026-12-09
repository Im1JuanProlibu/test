'use client';

import dynamic from 'next/dynamic';
import { TransitionProvider } from './page-transition';
import { SmoothScroll } from './smooth-scroll';

// El cursor solo tiene sentido en el cliente con puntero fino: se carga aparte.
const Cursor = dynamic(() => import('./cursor').then((m) => m.Cursor), { ssr: false });

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TransitionProvider>
      <SmoothScroll />
      {children}
      <Cursor />
    </TransitionProvider>
  );
}
