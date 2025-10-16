import { PlanDetail } from "@/components/plans/plan-detail";

export default function PlanDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto max-w-7xl py-8">
      <PlanDetail planId={params.id} />
    </div>
  );
}
