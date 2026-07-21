'use client'
import { ReactNode, useEffect, useCallback } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { imprimir } from '@/utils/imprimir'
import DefaultLayout from '@/components/layouts/DefaultLayout'

import { RouteGuard } from '@/components/providers/RouteGuard'

const useInitializeUser = () => {
  const { inicializarUsuario, estaAutenticado, progresoLogin } = useAuth()

  const initUser = useCallback(async () => {
    if (progresoLogin || estaAutenticado) return

    try {
      await inicializarUsuario()
    } catch (error) {
      imprimir(error)
    } finally {
      imprimir('Verificación de login finalizada 👨‍💻')
    }
  }, [inicializarUsuario, progresoLogin, estaAutenticado])

  useEffect(() => {
    initUser().catch(imprimir)
  }, [initUser])

  return { estaAutenticado }
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  useInitializeUser()

  return (
    <DefaultLayout>
      <RouteGuard>{children}</RouteGuard>
    </DefaultLayout>
  )
}
