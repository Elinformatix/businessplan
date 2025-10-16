'use client';

import { ReactNode } from 'react';
import { TRPCProvider } from '@/lib/trpc/react';
import { ErrorBoundary } from '@/components/states/error-boundary';

export interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ErrorBoundary>
      <TRPCProvider>{children}</TRPCProvider>
    </ErrorBoundary>
  );
}
