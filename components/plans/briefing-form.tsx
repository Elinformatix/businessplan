"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import {
  createBusinessPlanSchema,
  type CreateBusinessPlanInput,
} from "@/lib/schemas/plans";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function BriefingForm() {
  const router = useRouter();
  const form = useForm<CreateBusinessPlanInput>({
    resolver: zodResolver(createBusinessPlanSchema),
    defaultValues: {
      title: "",
      description: "",
      industry: "",
      targetAudience: "",
    },
  });

  const createPlan = trpc.plans.create.useMutation({
    onSuccess: (data) => {
      toast.success("Business plan created successfully!");
      router.push(`/plans/${data?.id}`);
    },
    onError: (error) => {
      toast.error(`Failed to create plan: ${error.message}`);
    },
  });

  const onSubmit = (data: CreateBusinessPlanInput) => {
    createPlan.mutate(data);
  };

  const isLoading = createPlan.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plan Title *</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g., Tech Startup Business Plan"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                Give your business plan a descriptive title
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Provide a brief description of your business plan..."
                  className="min-h-[100px]"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                Optional: Describe the purpose and scope of this business plan
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="industry"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Industry</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g., Technology, Healthcare, Finance"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                What industry does your business operate in?
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="targetAudience"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Audience</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g., Small businesses, Enterprise clients"
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormDescription>
                Who is the target audience for this business?
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Business Plan
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/plans")}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
