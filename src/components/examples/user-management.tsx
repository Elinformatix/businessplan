'use client'

import { trpc } from '@/lib/trpc/client'
import { useMutationFeedback } from '@/lib/hooks/use-mutation-feedback'
import { useState } from 'react'

export function UserManagement() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const { withToast } = useMutationFeedback()
  const utils = trpc.useUtils()

  const { data: users, isLoading } = trpc.user.getAll.useQuery()

  const createUser = trpc.user.create.useMutation({
    onSuccess: () => {
      utils.user.getAll.invalidate()
      setEmail('')
      setName('')
    },
  })

  const deleteUser = trpc.user.delete.useMutation({
    onSuccess: () => {
      utils.user.getAll.invalidate()
    },
  })

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    await withToast(
      createUser.mutateAsync({ email, name: name || undefined }),
      {
        loading: 'Creating user...',
        success: 'User created successfully!',
        error: (err) => `Failed to create user: ${err.message}`,
      }
    )
  }

  const handleDeleteUser = async (id: string) => {
    await withToast(deleteUser.mutateAsync({ id }), {
      loading: 'Deleting user...',
      success: 'User deleted!',
      error: 'Could not delete user',
    })
  }

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">Create New User</h2>
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
              placeholder="user@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
              placeholder="John Doe"
            />
          </div>
          <button
            type="submit"
            disabled={createUser.isPending}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createUser.isPending ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-semibold mb-4">All Users</h2>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-2 text-gray-500">Loading users...</p>
          </div>
        ) : users && users.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No users found. Create one above!</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {users?.map((user) => (
              <li
                key={user.id}
                className="flex justify-between items-center p-4 border rounded-md dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-lg">
                    {user.name || 'Anonymous'}
                  </p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Created: {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteUser(user.id)}
                  disabled={deleteUser.isPending}
                  className="bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
