import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'

export function useOptimisticMutation() {
  const queryClient = useQueryClient()

  const optimisticUpdate = async <TData, TError, TVariables>({
    mutationFn,
    queryKey,
    updater,
    successMessage,
    errorMessage,
  }: {
    mutationFn: (variables: TVariables) => Promise<TData>
    queryKey: unknown[]
    updater: (oldData: unknown, variables: TVariables) => unknown
    successMessage?: string
    errorMessage?: string
  }) => {
    const toastId = toast.loading('Updating...')

    try {
      await queryClient.cancelQueries({ queryKey })
      const previousData = queryClient.getQueryData(queryKey)

      queryClient.setQueryData(queryKey, (old: unknown) => updater(old, {} as TVariables))

      const result = await mutationFn({} as TVariables)

      toast.success(successMessage || 'Updated successfully!', { id: toastId })

      return result
    } catch (error) {
      queryClient.invalidateQueries({ queryKey })
      toast.error(
        errorMessage || (error as Error).message || 'Something went wrong',
        { id: toastId }
      )
      throw error
    }
  }

  return { optimisticUpdate }
}
