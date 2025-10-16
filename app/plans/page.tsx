import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlanList } from "@/components/plans/plan-list";

export default function PlansPage() {
  return (
    <div className="container mx-auto max-w-7xl py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Business Plans</h1>
          <p className="text-muted-foreground mt-2">
            Manage and create business plans with AI assistance
          </p>
        </div>
        <Link href="/plans/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Plan
          </Button>
        </Link>
      </div>
      <PlanList />
    </div>
  );
}
