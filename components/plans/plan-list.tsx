"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { FileText, Loader2, Calendar, Info } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PlanList() {
  const { data: plans, isLoading } = trpc.plans.getAll.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!plans || plans.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="text-muted-foreground mb-4 h-12 w-12" />
          <h3 className="mb-2 text-lg font-semibold">No business plans yet</h3>
          <p className="text-muted-foreground mb-4 text-center text-sm">
            Get started by creating your first business plan
          </p>
          <Link href="/plans/new">
            <span className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium">
              Create Plan
            </span>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {plans.map((plan) => (
        <Link key={plan.id} href={`/plans/${plan.id}`}>
          <Card className="h-full transition-shadow hover:shadow-md">
            <CardHeader>
              <div className="flex items-start justify-between">
                <FileText className="text-muted-foreground h-5 w-5" />
                <Badge
                  variant={
                    plan.status === "completed" ? "default" : "secondary"
                  }
                >
                  {plan.status}
                </Badge>
              </div>
              <CardTitle className="line-clamp-1">{plan.title}</CardTitle>
              {plan.description && (
                <CardDescription className="line-clamp-2">
                  {plan.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="text-muted-foreground space-y-2 text-sm">
                {plan.industry && (
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    <span className="truncate">{plan.industry}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Updated{" "}
                    {formatDistanceToNow(new Date(plan.updatedAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                {plan.sections && (
                  <div className="mt-3 text-xs">
                    {plan.sections.length} sections
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
