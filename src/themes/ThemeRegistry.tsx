'use client'
import React, { ReactNode, useEffect, useState } from 'react'
import {
  createTheme,
  Experimental_CssVarsProvider as CssVarsProvider,
  ThemeProvider,
  useColorScheme as useMuiColorScheme,
} from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { lightTheme } from '@/themes/light-theme'
import { darkTheme } from '@/themes/dark-theme'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter'

import { useSelector } from 'react-redux'
import { IRootState } from '@/store'

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <CssVarsProvider defaultMode="system" theme={createTheme()}>
        <ThemeComponent>{children}</ThemeComponent>
      </CssVarsProvider>
    </AppRouterCacheProvider>
  )
}

function ThemeComponent({ children }: { children: ReactNode }) {
  const { mode, setMode, systemMode } = useMuiColorScheme()
  const themeConfig = useSelector((state: IRootState) => state.themeConfig)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync Redux theme with MUI
  useEffect(() => {
    if (themeConfig.theme === 'light' || themeConfig.theme === 'dark') {
      setMode(themeConfig.theme)
    } else if (themeConfig.theme === 'system') {
      setMode('system')
    }
  }, [themeConfig.theme, setMode])

  // Sync with Tailwind dark mode
  useEffect(() => {
    const effectiveMode = mode === 'system' ? systemMode : mode
    if (effectiveMode === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [mode, systemMode])

  const theme = React.useMemo(() => {
    const effectiveMode = mode === 'system' ? systemMode : mode
    return effectiveMode === 'light' ? lightTheme : darkTheme
  }, [mode, systemMode])

  if (!mounted) {
    return null
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  )
}
