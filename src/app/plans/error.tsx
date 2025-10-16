'use client';

import { useEffect } from 'react';
import { ErrorMessage } from '@/components/states/error-boundary';

export default function PlansError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Plans page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <ErrorMessage
        title="Failed to load plans"
        message={error.message}
        onRetry={reset}
      />
    </div>
  );
}
