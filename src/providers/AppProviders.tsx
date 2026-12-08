'use client';

import type { ReactNode } from 'react';

import { AuthProvider } from './AuthProvider';
import { PwaProvider } from './PwaProvider';
import { QueryProvider } from './QueryProvider';
import { ToastProvider } from './ToastProvider';
import { WorkspaceProvider } from './WorkspaceProvider';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <ToastProvider>
        <AuthProvider>
          <WorkspaceProvider>
            <PwaProvider>{children}</PwaProvider>
          </WorkspaceProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryProvider>
  );
}

