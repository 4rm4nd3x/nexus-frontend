'use client'

import { useEffect } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'

export default function AuthBootstrap() {
  const { inicializarUsuario, progresoLogin } = useAuth()

  useEffect(() => {
    inicializarUsuario()
  }, [])

  if (progresoLogin) {
    return <FullScreenLoading mensaje="Iniciando sesión..." />
  }

  return null
}
