# Initial Setup Documentation

This document outlines the exact commands used to bootstrap this Next.js 15 project with all required UI foundations.

## Setup Commands

### 1. Initialize Next.js 15 Project

```bash
npx create-next-app@15 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```

This command creates a Next.js 15 project with:

- TypeScript configuration
- TailwindCSS v4 integration
- ESLint setup
- App Router architecture
- Path alias `@/*` pointing to the project root

### 2. Install Core UI Dependencies

```bash
npm install lucide-react class-variance-authority clsx tailwind-merge @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-select @radix-ui/react-label @radix-ui/react-toast @hookform/resolvers react-hook-form zod
```

This installs:

- **lucide-react**: Icon library
- **class-variance-authority**: Component variant management
- **clsx**: Conditional className utility
- **tailwind-merge**: Merge Tailwind classes intelligently
- **@radix-ui/\***: Accessible UI primitives for shadcn/ui components
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Zod integration for react-hook-form
- **zod**: Schema validation library

### 3. Install Animation Library

```bash
npm install tailwindcss-animate
```

Adds animation utilities for Tailwind CSS used by shadcn/ui components.

### 4. Install Prettier and Related Plugins

```bash
npm install -D prettier eslint-config-prettier eslint-plugin-prettier prettier-plugin-tailwindcss
```

Development dependencies for code formatting:

- **prettier**: Code formatter
- **eslint-config-prettier**: Disables conflicting ESLint rules
- **eslint-plugin-prettier**: Runs Prettier as an ESLint rule
- **prettier-plugin-tailwindcss**: Sorts Tailwind classes automatically

### 5. Initialize shadcn/ui

```bash
npx shadcn@latest init
```

Initializes shadcn/ui with interactive prompts:

- **Base color**: Neutral (selected)
- Creates `components.json` configuration file
- Updates `app/globals.css` with CSS variables
- Creates `lib/utils.ts` with the `cn()` helper function

### 6. Add shadcn/ui Components

```bash
npx shadcn@latest add button input textarea card dialog tabs select sonner form label
```

Adds the following components to `components/ui/`:

- **button**: Button component with variants
- **input**: Text input field
- **textarea**: Multi-line text input
- **card**: Content card with header, content, and footer
- **dialog**: Modal dialog
- **tabs**: Tab navigation
- **select**: Dropdown select
- **sonner**: Toast notifications (modern replacement for toast)
- **form**: Form primitives with react-hook-form integration
- **label**: Form label component

This command also automatically installs additional dependencies:

- `next-themes` for theme support
- `sonner` for toast notifications

## File Structure After Setup

```
project/
├── app/
│   ├── layout.tsx          # Root layout with fonts, theme provider, Toaster
│   ├── page.tsx            # Landing page with onboarding form
│   ├── demo/
│   │   └── page.tsx        # Component gallery page
│   └── globals.css         # Global styles, Tailwind CSS variables
├── components/
│   ├── theme-provider.tsx  # next-themes provider wrapper
│   └── ui/                 # shadcn/ui components
│       ├── button.tsx
│       ├── input.tsx
│       ├── textarea.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── tabs.tsx
│       ├── select.tsx
│       ├── sonner.tsx
│       ├── form.tsx
│       └── label.tsx
├── lib/
│   └── utils.ts            # cn() utility function
├── public/                 # Static assets
├── .gitignore              # Git ignore patterns
├── .prettierrc             # Prettier configuration
├── .prettierignore         # Prettier ignore patterns
├── components.json         # shadcn/ui configuration
├── eslint.config.mjs       # ESLint configuration
├── next.config.ts          # Next.js configuration
├── package.json            # Dependencies and scripts
├── postcss.config.mjs      # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
├── README.md               # Project documentation
└── SETUP.md                # This file
```

## Configuration Files Created/Modified

### `.prettierrc`

Prettier configuration with Tailwind CSS plugin integration.

### `.prettierignore`

Excludes build artifacts and lock files from formatting.

### `eslint.config.mjs`

Extended to include Prettier integration and custom rules.

### `package.json`

Added scripts:

- `format`: Format all files with Prettier
- `format:check`: Check if files are formatted

### `app/layout.tsx`

- Added ThemeProvider for dark mode support
- Added Toaster component for global toast notifications
- Updated metadata (title, description)

### `app/globals.css`

- Extended with shadcn/ui CSS variables for theming
- Added `@plugin "tailwindcss-animate"` for animation support

### `components/theme-provider.tsx`

Created wrapper for next-themes provider to enable dark mode.

### `components.json`

shadcn/ui configuration file specifying:

- Style: "new-york"
- Icon library: "lucide"
- Path aliases
- CSS variables configuration

## Environment Requirements

- **Node.js**: 18+ or 20+
- **Package Manager**: npm, yarn, or pnpm

## Verification

After setup, verify the installation:

```bash
# Check dependencies
npm list --depth=0

# Run type checking
npx tsc --noEmit

# Run linting
npm run lint

# Check formatting
npm run format:check

# Start development server
npm run dev
```

## Adding More Components

To add additional shadcn/ui components:

```bash
npx shadcn@latest add [component-name]
```

Examples:

```bash
npx shadcn@latest add dropdown-menu
npx shadcn@latest add popover
npx shadcn@latest add accordion
npx shadcn@latest add avatar
npx shadcn@latest add badge
```

Browse available components at: https://ui.shadcn.com/docs/components

## Next Steps

1. Update `app/layout.tsx` metadata (title, description)
2. Modify theme colors in `app/globals.css`
3. Add environment variables in `.env.local`
4. Configure database or API connections
5. Set up authentication if needed
6. Deploy to Vercel or your preferred platform

## Troubleshooting

### Tailwind Classes Not Working

- Clear `.next` directory: `rm -rf .next`
- Restart dev server: `npm run dev`

### Type Errors

- Ensure all dependencies are installed: `npm install`
- Restart TypeScript server in your editor

### ESLint/Prettier Conflicts

- Run `npm run format` to auto-fix formatting issues
- Check that `eslint-config-prettier` is installed

## Resources

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev)
- [React Hook Form](https://react-hook-form.com)
- [Zod Documentation](https://zod.dev)
