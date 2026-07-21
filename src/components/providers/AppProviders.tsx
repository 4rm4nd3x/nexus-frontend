'use client'

import React, { ReactNode, Suspense } from 'react'
import ThemeRegistry from '@/themes/ThemeRegistry'
import ReactQueryProvider from '@/context/ReactQueryProvider'
import { AuthProvider } from '@/context/AuthProvider'
import AlertProvider from '@/context/AlertProvider'
import { ConfirmProvider } from '@/context/ConfirmProvider'
import { FullScreenLoadingProvider } from '@/context/FullScreenLoadingProvider'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import MatomoTracker from '@/context/MatomoTracker'
import DebugBanner from '@/components/utils/DebugBanner'
import AuthBootstrap from '@/app/AuthBootstrap'

import { Provider } from 'react-redux'
import store from '@/store'
import i18n from '@/i18n'
import { I18nextProvider } from 'react-i18next'
import VristoUIProvider from '@/components/providers/VristoUIProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <ReactQueryProvider>
          <MatomoTracker />
          <VristoUIProvider>
            <ThemeRegistry>
              <FullScreenLoadingProvider>
                <AlertProvider>
                  <ConfirmProvider>
                    <DebugBanner />
                    <AuthProvider>
                      <AuthBootstrap />
                      <Suspense
                        fallback={<FullScreenLoading mensaje="Cargando..." />}
                      >
                        {children}
                      </Suspense>
                    </AuthProvider>
                  </ConfirmProvider>
                </AlertProvider>
              </FullScreenLoadingProvider>
            </ThemeRegistry>
          </VristoUIProvider>
        </ReactQueryProvider>
      </I18nextProvider>
    </Provider>
  )
}
