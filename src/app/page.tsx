import { UserManagement } from '@/components/examples/user-management'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 md:p-24">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">
            tRPC + React Query Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Full-stack type-safe API with automatic toast feedback
          </p>
        </div>

        <UserManagement />
      </div>
    </main>
  )
}
