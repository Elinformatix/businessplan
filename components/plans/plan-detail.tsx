"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Save,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { trpc } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface PlanDetailProps {
  planId: string;
}

export function PlanDetail({ planId }: PlanDetailProps) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [editingSections, setEditingSections] = useState<
    Record<string, { title: string; content: string; summary: string }>
  >({});

  const { data: plan, isLoading } = trpc.plans.getById.useQuery({ id: planId });

  const updateSection = trpc.plans.updateSection.useMutation({
    onSuccess: (data) => {
      toast.success("Section updated successfully!");
      utils.plans.getById.invalidate({ id: planId });
      setEditingSections((prev) => {
        const newState = { ...prev };
        delete newState[data.id];
        return newState;
      });
    },
    onError: (error) => {
      toast.error(`Failed to update section: ${error.message}`);
    },
  });

  const regenerateSection = trpc.plans.regenerateSection.useMutation({
    onSuccess: () => {
      toast.success("Section regenerated successfully!");
      utils.plans.getById.invalidate({ id: planId });
    },
    onError: (error) => {
      toast.error(`Failed to regenerate section: ${error.message}`);
    },
  });

  const deletePlan = trpc.plans.delete.useMutation({
    onSuccess: () => {
      toast.success("Plan deleted successfully!");
      router.push("/plans");
    },
    onError: (error) => {
      toast.error(`Failed to delete plan: ${error.message}`);
    },
  });

  const handleSectionEdit = (
    sectionId: string,
    field: "title" | "content" | "summary",
    value: string
  ) => {
    setEditingSections((prev) => ({
      ...prev,
      [sectionId]: {
        ...(prev[sectionId] || { title: "", content: "", summary: "" }),
        [field]: value,
      },
    }));
  };

  const handleSaveSection = (sectionId: string) => {
    const edits = editingSections[sectionId];
    if (edits) {
      updateSection.mutate({
        id: sectionId,
        data: edits,
      });
    }
  };

  const handleRegenerateSection = (sectionId: string) => {
    regenerateSection.mutate({
      sectionId,
      preserveContent: false,
    });
  };

  const handleToggleLock = (sectionId: string, currentLockState: boolean) => {
    updateSection.mutate({
      id: sectionId,
      data: { isLocked: !currentLockState },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground">Plan not found</p>
        <Button onClick={() => router.push("/plans")} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Plans
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/plans")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Plans
        </Button>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Plan
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Business Plan</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this plan? This action cannot be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => {}}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => deletePlan.mutate({ id: planId })}
                disabled={deletePlan.isPending}
              >
                {deletePlan.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl">{plan.title}</CardTitle>
              {plan.description && (
                <CardDescription className="mt-2">
                  {plan.description}
                </CardDescription>
              )}
            </div>
            <Badge
              variant={plan.status === "completed" ? "default" : "secondary"}
            >
              {plan.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {plan.industry && (
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Industry
                </p>
                <p className="text-sm">{plan.industry}</p>
              </div>
            )}
            {plan.targetAudience && (
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Target Audience
                </p>
                <p className="text-sm">{plan.targetAudience}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground text-sm font-medium">
                Last Updated
              </p>
              <p className="text-sm">
                {formatDistanceToNow(new Date(plan.updatedAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
            {plan.lastGeneratedAt && (
              <div>
                <p className="text-muted-foreground text-sm font-medium">
                  Last Generated
                </p>
                <p className="text-sm">
                  {formatDistanceToNow(new Date(plan.lastGeneratedAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue={plan.sections?.[0]?.id} className="w-full">
        <TabsList className="w-full flex-wrap justify-start">
          {plan.sections?.map((section) => (
            <TabsTrigger key={section.id} value={section.id}>
              {section.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {plan.sections?.map((section) => (
          <TabsContent
            key={section.id}
            value={section.id}
            className="space-y-4"
          >
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Input
                      value={
                        editingSections[section.id]?.title ?? section.title
                      }
                      onChange={(e) =>
                        handleSectionEdit(section.id, "title", e.target.value)
                      }
                      className="mb-2 text-xl font-semibold"
                      disabled={section.isLocked}
                    />
                    {section.summary && (
                      <Textarea
                        value={
                          editingSections[section.id]?.summary ??
                          section.summary
                        }
                        onChange={(e) =>
                          handleSectionEdit(
                            section.id,
                            "summary",
                            e.target.value
                          )
                        }
                        className="text-muted-foreground min-h-[60px] text-sm"
                        placeholder="Section summary..."
                        disabled={section.isLocked}
                      />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={
                    editingSections[section.id]?.content ??
                    section.content ??
                    ""
                  }
                  onChange={(e) =>
                    handleSectionEdit(section.id, "content", e.target.value)
                  }
                  className="min-h-[300px] font-mono text-sm"
                  placeholder="Section content will appear here..."
                  disabled={section.isLocked}
                />

                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleSaveSection(section.id)}
                      disabled={
                        !editingSections[section.id] ||
                        updateSection.isPending ||
                        section.isLocked
                      }
                    >
                      {updateSection.isPending &&
                      updateSection.variables?.id === section.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="mr-2 h-4 w-4" />
                      )}
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleRegenerateSection(section.id)}
                      disabled={regenerateSection.isPending || section.isLocked}
                    >
                      {regenerateSection.isPending &&
                      regenerateSection.variables?.sectionId === section.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="mr-2 h-4 w-4" />
                      )}
                      Regenerate
                    </Button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      handleToggleLock(section.id, section.isLocked)
                    }
                    disabled={updateSection.isPending}
                  >
                    {section.isLocked ? (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        Locked
                      </>
                    ) : (
                      <>
                        <Unlock className="mr-2 h-4 w-4" />
                        Unlocked
                      </>
                    )}
                  </Button>
                </div>

                {section.lastGeneratedAt && (
                  <p className="text-muted-foreground text-xs">
                    Last generated{" "}
                    {formatDistanceToNow(new Date(section.lastGeneratedAt), {
                      addSuffix: true,
                    })}
                    {section.regenerationCount > 0 &&
                      ` • Regenerated ${section.regenerationCount} time(s)`}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
