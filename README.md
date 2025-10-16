# Planner Application

A modern, type-safe planning application built with Next.js, tRPC, React Query, Tailwind CSS, and Lucide Icons.

## Features

- **Type-Safe API**: End-to-end type safety with tRPC
- **Modern UI**: Responsive design with Tailwind CSS
- **Icon Library**: Beautiful icons from Lucide React
- **State Management**: React Query for efficient data fetching and caching
- **Error Handling**: Comprehensive error boundaries and loading states
- **App Router**: Next.js 15 with the new App Router architecture

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   └── trpc/         # tRPC API handler
│   ├── plans/            # Plans pages
│   │   ├── [id]/        # Dynamic plan detail page
│   │   └── page.tsx     # Plans list page
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Landing page
│   ├── providers.tsx     # Client-side providers
│   └── globals.css       # Global styles
├── components/
│   ├── layout/           # Layout components
│   │   └── app-layout.tsx
│   ├── states/           # State components (loading, error, empty)
│   │   ├── loading.tsx
│   │   ├── empty-state.tsx
│   │   └── error-boundary.tsx
│   └── ui/              # Reusable UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── header.tsx
│       ├── input.tsx
│       └── sidebar.tsx
├── lib/
│   └── trpc/            # tRPC client configuration
│       ├── client.ts
│       └── react.tsx
└── server/
    └── trpc/            # tRPC server configuration
        ├── init.ts      # tRPC initialization
        └── router.ts    # API routes

```

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **API Layer**: tRPC for type-safe APIs
- **Data Fetching**: TanStack Query (React Query)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Validation**: Zod
- **Serialization**: SuperJSON

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build

```bash
npm run build
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Routes

- `/` - Landing page with briefing
- `/plans` - List of all plans
- `/plans/[id]` - Detailed view of a specific plan

## Components

### UI Components

- **Button**: Versatile button component with variants and sizes
- **Input**: Form input with label, error, and icon support
- **Card**: Container component with header, content, and footer sections
- **Header**: Application header with navigation and user menu
- **Sidebar**: Collapsible side navigation

### State Components

- **Loading**: Loading spinner with customizable message
- **EmptyState**: Display when no data is available
- **ErrorBoundary**: Catch and display errors gracefully

### Layout Components

- **AppLayout**: Main application layout with header and sidebar

## tRPC Routes

### Health Check
- `health.query()` - Returns server status

### Plans
- `plans.list.query()` - Get all plans
- `plans.getById.query({ id: string })` - Get plan by ID

## Customization

### Tailwind Configuration

The Tailwind configuration is in `tailwind.config.ts`. Customize colors, spacing, and other design tokens:

- **Primary colors**: Blue palette for main actions
- **Secondary colors**: Purple palette for secondary elements
- **Neutral colors**: Gray scale for text and backgrounds

### Design System

The application uses a consistent design system with:
- Spacing scale based on Tailwind defaults
- Border radius tokens (sm, md, lg, xl, 2xl)
- Font family with Inter as the default sans-serif

## Future Enhancements

- User authentication
- Real-time collaboration
- Advanced filtering and sorting
- Plan templates
- Export functionality
- Analytics and reporting
