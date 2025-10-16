import { toast } from 'react-hot-toast'

export interface MutationFeedbackOptions {
  loading?: string
  success?: string
  error?: string | ((error: Error) => string)
}

export function useMutationFeedback() {
  const withToast = <T,>(
    promise: Promise<T>,
    options: MutationFeedbackOptions
  ): Promise<T> => {
    return toast.promise(promise, {
      loading: options.loading ?? 'Processing...',
      success: options.success ?? 'Success!',
      error: (err) => {
        if (typeof options.error === 'function') {
          return options.error(err)
        }
        return options.error ?? err?.message ?? 'Something went wrong'
      },
    })
  }

  return {
    withToast,
    toast,
  }
}
