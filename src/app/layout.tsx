import '../styles/tailwind.css'
import 'material-icons/iconfont/material-icons.css'
import React, { ReactNode } from 'react'
import { PublicEnvScript } from 'next-runtime-env'
import { AppProviders } from '@/components/providers/AppProviders'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/icon?family=Material+Icons|Material+Icons+Outlined|Material+Icons+Two+Tone|Material+Icons+Round|Material+Icons+Sharp"
        />
        <PublicEnvScript />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
