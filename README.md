# Next.js 15 Project with UI Foundations

This project is bootstrapped with Next.js 15 App Router, TypeScript, TailwindCSS, and shadcn/ui components.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4 (CSS-first configuration)
- **UI Components**: shadcn/ui (component library)
- **Icons**: lucide-react
- **Form Handling**: react-hook-form + zod
- **Notifications**: sonner (toast)
- **Theming**: next-themes (dark mode support)
- **Code Quality**: ESLint + Prettier

## Getting Started

### Prerequisites

- Node.js 18+ or 20+
- npm, yarn, or pnpm

### Installation

```bash
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## Project Structure

```
.
├── app/                  # Next.js App Router pages and layouts
│   ├── layout.tsx       # Root layout with fonts, theme provider, Toaster
│   ├── page.tsx         # Home page with onboarding form
│   ├── demo/
│   │   └── page.tsx     # Component gallery
│   └── globals.css      # Global styles and Tailwind imports
├── components/
│   ├── theme-provider.tsx
│   └── ui/              # shadcn/ui components
│       ├── button.tsx
│       ├── input.tsx
│       ├── textarea.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── tabs.tsx
│       ├── select.tsx
│       ├── sonner.tsx   # Toast notifications
│       ├── form.tsx     # Form primitives
│       └── label.tsx
├── lib/
│   └── utils.ts         # Utility functions (cn - className merger)
├── public/              # Static assets
├── .prettierrc          # Prettier configuration
├── .prettierignore      # Prettier ignore patterns
├── eslint.config.mjs    # ESLint configuration
├── components.json      # shadcn/ui configuration
├── next.config.ts       # Next.js configuration
├── postcss.config.mjs   # PostCSS configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies and scripts
```

Key directories and files:

- `app/layout.tsx` – Root layout with fonts, theme provider, and Toaster
- `app/page.tsx` – Landing page showcasing form and dialog primitives
- `app/demo/page.tsx` – Component gallery demonstrating the UI kit
- `components/theme-provider.tsx` – next-themes provider wrapper
- `components/ui/*` – shadcn/ui components sourced locally
- `lib/utils.ts` – `cn()` helper for className composition

## UI Components

This project includes the following shadcn/ui components:

- **Button** - Versatile button component with variants
- **Input** - Form input field
- **Textarea** - Multi-line text input
- **Card** - Content container with header, content, and footer
- **Dialog** - Modal dialog
- **Tabs** - Tab navigation component
- **Select** - Dropdown select component
- **Toast/Sonner** - Toast notifications
- **Form** - Form primitives with react-hook-form integration
- **Label** - Form label component

### Adding More Components

To add additional shadcn/ui components:

```bash
npx shadcn@latest add [component-name]
```

Example:

```bash
npx shadcn@latest add dropdown-menu
```

## Utility Functions

### cn() - className Merger

The `cn()` utility function in `lib/utils.ts` combines `clsx` and `tailwind-merge` to efficiently merge Tailwind CSS classes:

```typescript
import { cn } from "@/lib/utils";

// Usage
<div className={cn("base-class", conditionalClass && "conditional-class")} />
```

## Icons

This project uses **lucide-react** for icons:

```typescript
import { ChevronRight, User, Settings } from "lucide-react";

export default function Example() {
  return (
    <div>
      <ChevronRight className="h-4 w-4" />
      <User className="h-6 w-6 text-primary" />
      <Settings className="h-5 w-5" />
    </div>
  );
}
```

## Styling

### TailwindCSS v4

This project uses TailwindCSS v4 with CSS-first configuration. The theme is defined in `app/globals.css` using CSS variables and the `@theme` directive.

### CSS Variables

Theme colors and spacing are defined as CSS variables in `app/globals.css`:

```css
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  /* ... */
}
```

Dark mode is handled via the `.dark` class.

## Form Handling

Forms are built with react-hook-form and validated using zod:

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  username: z.string().min(2, "Username must be at least 2 characters"),
});

export default function ExampleForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "" },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    console.log(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
```

## Notifications

Toast notifications using sonner:

```typescript
import { toast } from "sonner";

// Success
toast.success("Operation successful!");

// Error
toast.error("Something went wrong!");

// Info
toast.info("Information message");

// Custom
toast("Custom message", {
  description: "This is a description",
  action: {
    label: "Undo",
    onClick: () => console.log("Undo"),
  },
});
```

## ESLint and Prettier

The project is configured with ESLint and Prettier for code quality and formatting:

- ESLint extends `next/core-web-vitals`, `next/typescript`, and integrates with Prettier
- Prettier is configured to work with Tailwind CSS class ordering

Run linting:

```bash
npm run lint
```

Format code:

```bash
npm run format
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Lucide Icons](https://lucide.dev)
- [React Hook Form](https://react-hook-form.com)
- [Zod](https://zod.dev)

## License

MIT
