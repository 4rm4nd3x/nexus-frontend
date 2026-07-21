'use client'
import { ReactNode, useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import { useAlerts } from '@/hooks'

interface RouteGuardProps {
  children: ReactNode
}

export const RouteGuard = ({ children }: RouteGuardProps) => {
  const pathname = usePathname()
  const router = useRouter()
  const { permisoUsuario, enforcerListo, estaAutenticado, progresoLogin } =
    useAuth()
  const { Alerta } = useAlerts()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const checkPermission = async () => {
      // Si no ha cargado el usuario o no está autenticado, no hacemos nada (layout se encarga del login)
      if (progresoLogin || !estaAutenticado) return

      // Rutas públicas dentro de /admin o que no requieren permiso específico
      const publicRoutes = [
        '/admin/home',
        '/admin/seleccionar-rol',
        '/admin/cuenta/perfil',
      ]
      if (publicRoutes.includes(pathname)) {
        setAuthorized(true)
        return
      }

      if (enforcerListo) {
        const p = await permisoUsuario(pathname)
        if (p.read) {
          setAuthorized(true)
        } else {
          setAuthorized(false)
          Alerta({
            mensaje:
              'No tiene privilegios suficientes para acceder a esta ruta',
            variant: 'error',
          })
          router.replace('/admin/home')
        }
      }
    }

    checkPermission()
  }, [
    pathname,
    enforcerListo,
    estaAutenticado,
    progresoLogin,
    permisoUsuario,
    router,
    Alerta,
  ])

  // Mientras se verifica, podemos mostrar un loader o simplemente nada si el DefaultLayout ya tiene uno
  return authorized ||
    ['/admin/home', '/admin/seleccionar-rol', '/admin/cuenta/perfil'].includes(
      pathname
    ) ? (
    <>{children}</>
  ) : null
}
