'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  User,
  MoreVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/app-layout';
import { trpc } from '@/lib/trpc/react';
import { Loading } from '@/components/states/loading';
import { ErrorMessage } from '@/components/states/error-boundary';

export default function PlanDetailPage() {
  const params = useParams();
  const planId = params?.id as string;

  const {
    data: plan,
    isLoading,
    error,
    refetch,
  } = trpc.plans.getById.useQuery(
    { id: planId },
    { enabled: !!planId }
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/plans">
            <Button variant="ghost" icon={ArrowLeft}>
              Back
            </Button>
          </Link>
        </div>

        {isLoading && <Loading message="Loading plan details..." />}

        {error && (
          <ErrorMessage
            title="Failed to load plan"
            message={error.message}
            onRetry={() => refetch()}
          />
        )}

        {!isLoading && !error && plan && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-neutral-900 mb-2">
                  {plan.title}
                </h1>
                <p className="text-neutral-600">{plan.description}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" icon={Edit}>
                  Edit
                </Button>
                <Button variant="outline" icon={MoreVertical} />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader title="Status" />
                <CardContent>
                  <span
                    className={`
                      inline-flex items-center px-3 py-1 rounded-full text-sm font-medium
                      ${
                        plan.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-neutral-100 text-neutral-800'
                      }
                    `}
                  >
                    {plan.status}
                  </span>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Created" />
                <CardContent>
                  <div className="flex items-center gap-2 text-neutral-700">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(plan.createdAt).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader title="Last Updated" />
                <CardContent>
                  <div className="flex items-center gap-2 text-neutral-700">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(plan.updatedAt).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader
                title="Plan Details"
                subtitle="Detailed information about this plan"
              />
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-neutral-700 mb-1">
                      Description
                    </h4>
                    <p className="text-neutral-600">{plan.description}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-neutral-700 mb-1">
                      Plan ID
                    </h4>
                    <code className="text-sm bg-neutral-100 px-2 py-1 rounded">
                      {plan.id}
                    </code>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="Actions"
                subtitle="Manage this plan"
              />
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" icon={Edit}>
                    Edit Plan
                  </Button>
                  <Button variant="outline">Duplicate</Button>
                  <Button variant="outline">Share</Button>
                  <Button variant="danger" icon={Trash2}>
                    Delete Plan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppLayout>
  );
}
