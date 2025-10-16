"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Home,
  Settings,
  User,
  Mail,
  Bell,
  Search,
  ChevronRight,
} from "lucide-react";

export default function DemoPage() {
  return (
    <div className="container mx-auto p-8">
      <div className="mb-8 space-y-2">
        <h1 className="flex items-center gap-2 text-4xl font-bold">
          <Home className="h-8 w-8" />
          UI Components Demo
        </h1>
        <p className="text-muted-foreground">
          Showcase of all shadcn/ui components with lucide-react icons
        </p>
      </div>

      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Buttons & Icons
            </CardTitle>
            <CardDescription>
              Various button variants with lucide-react icons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button>
                <Mail className="mr-2 h-4 w-4" />
                Default
              </Button>
              <Button variant="secondary">
                <Settings className="mr-2 h-4 w-4" />
                Secondary
              </Button>
              <Button variant="outline">
                <Bell className="mr-2 h-4 w-4" />
                Outline
              </Button>
              <Button variant="ghost">
                <Search className="mr-2 h-4 w-4" />
                Ghost
              </Button>
              <Button variant="destructive">Delete</Button>
              <Button variant="link">
                Link
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Form Inputs</CardTitle>
            <CardDescription>
              Input fields, textarea, and select components
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Type your message here." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Select>
                  <SelectTrigger id="country">
                    <SelectValue placeholder="Select a country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us">United States</SelectItem>
                    <SelectItem value="uk">United Kingdom</SelectItem>
                    <SelectItem value="ca">Canada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tabs</CardTitle>
            <CardDescription>
              Organize content with tab navigation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="account" className="w-full">
              <TabsList>
                <TabsTrigger value="account">Account</TabsTrigger>
                <TabsTrigger value="password">Password</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              <TabsContent value="account" className="space-y-2">
                <h3 className="font-medium">Account Settings</h3>
                <p className="text-muted-foreground text-sm">
                  Manage your account settings and preferences.
                </p>
              </TabsContent>
              <TabsContent value="password" className="space-y-2">
                <h3 className="font-medium">Password Settings</h3>
                <p className="text-muted-foreground text-sm">
                  Change your password and security settings.
                </p>
              </TabsContent>
              <TabsContent value="settings" className="space-y-2">
                <h3 className="font-medium">General Settings</h3>
                <p className="text-muted-foreground text-sm">
                  Configure general application settings.
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dialog & Toast</CardTitle>
            <CardDescription>
              Modal dialogs and toast notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Are you absolutely sure?</DialogTitle>
                    <DialogDescription>
                      This action cannot be undone. This will permanently delete
                      your account and remove your data from our servers.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button>Confirm</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button onClick={() => toast.success("Success toast!")}>
                Success Toast
              </Button>
              <Button
                variant="destructive"
                onClick={() => toast.error("Error toast!")}
              >
                Error Toast
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  toast("Custom toast", {
                    description: "This is a custom toast with an action",
                    action: {
                      label: "Undo",
                      onClick: () => toast.info("Undo clicked"),
                    },
                  })
                }
              >
                Custom Toast
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Card Component</CardTitle>
            <CardDescription>
              This is the Card component with all its parts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              Cards are versatile containers for grouping related content and
              actions. They support headers, descriptions, content areas, and
              footers.
            </p>
          </CardContent>
          <CardFooter className="justify-between">
            <Button variant="outline">Cancel</Button>
            <Button>Save Changes</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
