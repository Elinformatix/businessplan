'use client'

import { TRPCProvider } from './trpc-provider'
import { ToastProvider } from './toast-provider'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TRPCProvider>
      {children}
      <ToastProvider />
    </TRPCProvider>
  )
}
