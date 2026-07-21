'use client'
import { createContext, ReactNode, useContext, useState } from 'react'

import { Box, Fade } from '@mui/material'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'

interface FullScreenLoadingType {
  estadoFullScreen: boolean
  ocultarFullScreen: () => void
  mostrarFullScreen: (mensaje?: string | undefined | null, opaco?: boolean, backgroundColor?: string) => void
}

const FullScreenLoadingContext = createContext<FullScreenLoadingType>(
  {} as FullScreenLoadingType
)

interface FullScreenProviderContextType {
  children: ReactNode
}

export const FullScreenLoadingProvider = ({
  children,
}: FullScreenProviderContextType) => {
  const [mensaje, setMensaje] = useState<string | null>()
  const [mostrar, setMostrar] = useState<boolean>(false)
  const [opaco, setOpaco] = useState<boolean>(false)
  const [bgColor, setBgColor] = useState<string | undefined>(undefined)

  const mostrarFullScreen = (mensaje?: string | null, isOpaque = false, backgroundColor?: string) => {
    setMensaje(mensaje)
    setOpaco(isOpaque)
    setBgColor(backgroundColor)
    setMostrar(true)
  }

  const ocultarFullScreen = () => {
    setMensaje(undefined)
    setOpaco(false)
    setBgColor(undefined)
    setMostrar(false)
  }

  return (
    <FullScreenLoadingContext.Provider
      value={{
        estadoFullScreen: mostrar,
        ocultarFullScreen: ocultarFullScreen,
        mostrarFullScreen: mostrarFullScreen,
      }}
    >
      {mostrar && (
        <Box minHeight="100vh">
          <FullScreenLoading mensaje={mensaje} opaco={opaco} backgroundColor={bgColor} />
        </Box>
      )}
      <Fade in={!mostrar} timeout={1000}>
        <Box
          sx={{
            display: mostrar ? 'none' : 'block',
            displayPrint: mostrar ? 'none' : 'block',
          }}
          minHeight="100vh"
        >
          {children}
        </Box>
      </Fade>
    </FullScreenLoadingContext.Provider>
  )
}

export const useFullScreenLoading = () => useContext(FullScreenLoadingContext)
