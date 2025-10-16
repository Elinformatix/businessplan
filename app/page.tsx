"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Rocket, CheckCircle2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const onboardingSchema = z.object({
  projectName: z.string().min(2, "Project name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  description: z
    .string()
    .min(10, "Tell us a little more about your project")
    .max(160, "Keep it under 160 characters"),
  deploymentRegion: z.string().min(1, "Select a deployment region"),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

const regions = [
  { label: "US East", value: "us-east" },
  { label: "US West", value: "us-west" },
  { label: "Europe", value: "eu" },
  { label: "Asia Pacific", value: "ap" },
];

export default function Home() {
  const form = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      projectName: "",
      email: "",
      description: "",
      deploymentRegion: "",
    },
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  const onSubmit = (values: OnboardingFormValues) => {
    setDialogOpen(false);
    toast.success("Project created", {
      description: `${values.projectName} is ready to deploy in ${values.deploymentRegion.toUpperCase()}.`,
    });
    form.reset();
  };

  return (
    <div className="from-background via-background/70 to-background min-h-screen bg-gradient-to-b">
      <div className="container mx-auto grid gap-10 px-6 pt-20 pb-16 md:grid-cols-[2fr_3fr] md:items-start">
        <div className="space-y-6">
          <span className="bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <Rocket className="h-3.5 w-3.5" />
            Next.js 15 Starter Kit
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Type-safe UI foundation ready for your next product.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Kickstart your project with a fully configured Next.js 15 stack
            featuring Tailwind CSS v4, shadcn/ui, lucide icons, react-hook-form,
            and Zod validation.
          </p>
          <div className="flex flex-wrap gap-3">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg">Create a project</Button>
              </DialogTrigger>
              <DialogContent className="max-w-xl">
                <DialogHeader>
                  <DialogTitle>New project</DialogTitle>
                  <DialogDescription>
                    Provide a few details to spin up your project. You can edit
                    these settings later in the dashboard.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <FormField
                      control={form.control}
                      name="projectName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="My awesome product"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Pick something unique to identify your project.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@example.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Short summary of what you are building."
                              {...field}
                              className="min-h-[120px]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="deploymentRegion"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Deployment region</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a region" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {regions.map((region) => (
                                  <SelectItem
                                    key={region.value}
                                    value={region.value}
                                  >
                                    {region.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Choose the closest location to your users.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">Create project</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            <Button
              variant="outline"
              size="lg"
              onClick={() => toast.info("Explore the UI demo page at /demo")}
            >
              View component gallery
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CheckCircle2 className="text-primary h-5 w-5" />
                  Production ready
                </CardTitle>
                <CardDescription>
                  ESLint, Prettier, and type-safe tooling are preconfigured so
                  you can ship confidently.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="gap-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertCircle className="text-primary h-5 w-5" />
                  Accessible by default
                </CardTitle>
                <CardDescription>
                  shadcn/ui components are built on Radix primitives and include
                  sensible defaults.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>

        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle>Toolkit overview</CardTitle>
            <CardDescription>
              Explore the utilities and components that power this starter.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs defaultValue="components" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="components">Components</TabsTrigger>
                <TabsTrigger value="workflow">Workflow</TabsTrigger>
                <TabsTrigger value="styles">Styles</TabsTrigger>
              </TabsList>
              <TabsContent value="components" className="space-y-3">
                <FeatureRow
                  label="shadcn/ui"
                  description="Reusable UI primitives shipped as source code."
                />
                <FeatureRow
                  label="Lucide icons"
                  description="Beautiful, consistent icons ready for React."
                />
                <FeatureRow
                  label="Form primitives"
                  description="React Hook Form bindings with Zod validation."
                />
              </TabsContent>
              <TabsContent value="workflow" className="space-y-3">
                <FeatureRow
                  label="TypeScript"
                  description="Strict type-checking and editor tooling."
                />
                <FeatureRow
                  label="ESLint + Prettier"
                  description="Enforced code quality and formatting rules."
                />
                <FeatureRow
                  label="Turbopack dev server"
                  description="Next.js 15 developer experience."
                />
              </TabsContent>
              <TabsContent value="styles" className="space-y-3">
                <FeatureRow
                  label="Tailwind CSS v4"
                  description="CSS-first setup with theme tokens."
                />
                <FeatureRow
                  label="Utilities"
                  description="clsx + tailwind-merge via the cn helper."
                />
                <FeatureRow
                  label="Dark mode-ready"
                  description="Theme tokens support light and dark modes."
                />
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="justify-end">
            <Button variant="secondary" asChild>
              <a href="/demo">Browse component gallery</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

type FeatureRowProps = {
  label: string;
  description: string;
};

function FeatureRow({ label, description }: FeatureRowProps) {
  return (
    <div className="bg-muted/20 flex flex-col gap-1 rounded-lg border p-4">
      <p className="font-medium">{label}</p>
      <p className="text-muted-foreground text-sm leading-snug">
        {description}
      </p>
    </div>
  );
}
