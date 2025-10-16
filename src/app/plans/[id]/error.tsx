'use client';

import { useEffect } from 'react';
import { ErrorMessage } from '@/components/states/error-boundary';

export default function PlanDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Plan detail page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <ErrorMessage
        title="Failed to load plan details"
        message={error.message}
        onRetry={reset}
      />
    </div>
  );
}
