'use client';

import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/app-layout';
import { trpc } from '@/lib/trpc/react';
import { Loading, LoadingCard } from '@/components/states/loading';
import { ErrorMessage } from '@/components/states/error-boundary';
import { EmptyState } from '@/components/states/empty-state';

export default function PlansPage() {
  const { data: plans, isLoading, error, refetch } = trpc.plans.list.useQuery();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Plans</h1>
            <p className="text-neutral-600 mt-1">
              Manage and organize your project plans
            </p>
          </div>
          <Button variant="primary" icon={Plus}>
            Create Plan
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search plans..."
              icon={Search}
              iconPosition="left"
              fullWidth
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Filter</Button>
            <Button variant="outline">Sort</Button>
          </div>
        </div>

        {isLoading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
        )}

        {error && (
          <ErrorMessage
            title="Failed to load plans"
            message={error.message}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !error && plans && plans.length === 0 && (
          <EmptyState
            title="No plans yet"
            description="Get started by creating your first plan"
            action={{
              label: 'Create Plan',
              onClick: () => console.log('Create plan'),
              icon: Plus,
            }}
          />
        )}

        {!isLoading && !error && plans && plans.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Link key={plan.id} href={`/plans/${plan.id}`}>
                <Card hoverable>
                  <CardHeader title={plan.title} subtitle={plan.description} />
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <span
                        className={`
                          inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${
                            plan.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-neutral-100 text-neutral-800'
                          }
                        `}
                      >
                        {plan.status}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <p className="text-sm text-neutral-500">
                      Click to view details
                    </p>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
