import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BriefingForm } from "@/components/plans/briefing-form";

export default function NewPlanPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>Create New Business Plan</CardTitle>
          <CardDescription>
            Fill in the details below to create a new business plan. Required
            fields are marked with an asterisk (*).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BriefingForm />
        </CardContent>
      </Card>
    </div>
  );
}
