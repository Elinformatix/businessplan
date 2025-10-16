import Link from "next/link";
import { FileText, Plus, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="container mx-auto flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <FileText className="text-primary mx-auto mb-4 h-16 w-16" />
        <h1 className="mb-2 text-4xl font-bold tracking-tight">
          Business Plan Manager
        </h1>
        <p className="text-muted-foreground text-lg">
          Create, manage, and regenerate business plans with AI-powered
          assistance
        </p>
      </div>

      <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create New Plan
            </CardTitle>
            <CardDescription>
              Start a new business plan from scratch with guided inputs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/plans/new">
              <Button className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                New Business Plan
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <List className="h-5 w-5" />
              View Plans
            </CardTitle>
            <CardDescription>
              Browse and manage your existing business plans
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/plans">
              <Button variant="outline" className="w-full">
                <List className="mr-2 h-4 w-4" />
                View All Plans
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 max-w-2xl text-center">
        <h2 className="mb-4 text-2xl font-semibold">Features</h2>
        <div className="text-muted-foreground grid gap-4 text-sm md:grid-cols-3">
          <div>
            <h3 className="text-foreground mb-2 font-semibold">
              Validated Inputs
            </h3>
            <p>
              Form validation with React Hook Form and Zod ensures data quality
            </p>
          </div>
          <div>
            <h3 className="text-foreground mb-2 font-semibold">
              Section Management
            </h3>
            <p>
              Edit individual sections with optimistic updates and loading
              states
            </p>
          </div>
          <div>
            <h3 className="text-foreground mb-2 font-semibold">
              AI Regeneration
            </h3>
            <p>
              Regenerate sections with AI assistance (placeholder for future
              integration)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
