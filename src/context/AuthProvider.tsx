'use client'

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { useRouter } from 'next/navigation'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { Enforcer } from 'casbin'
import {
  delay,
  encodeBase64,
  guardarCookie,
  InterpreteMensajes,
  leerCookie,
} from '@/utils'
import { decodeToken } from 'react-jwt'
import { CasbinTypes } from '@/types'
import {
  idRolType,
  LoginType,
  RoleType,
  UsuarioType,
} from '@/app/login/types/loginTypes'
import { useAlerts, useCasbinEnforcer, useSession } from '@/hooks'
import { Servicios } from '@/services'

interface ContextProps {
  cargarUsuarioManual: () => Promise<void>
  inicializarUsuario: () => Promise<void>
  actualizarPerfilCompleto: () => Promise<void>
  estaAutenticado: boolean
  usuario: UsuarioType | null
  rolUsuario: RoleType | undefined
  getRolUsuario: () => RoleType | undefined
  setRolUsuario: ({ idRol }: idRolType) => Promise<void>
  ingresar: ({ usuario, contrasena }: LoginType) => Promise<void>
  ingresarConCodigo: (codigoId: string) => Promise<void>
  ingresarConQrData: (datosQr: any) => Promise<void>
  progresoLogin: boolean
  permisoUsuario: (routerName: string) => Promise<CasbinTypes>
  permisoAccion: (objeto: string, accion: string) => Promise<boolean>
  enforcerListo: boolean
}

const AuthContext = createContext<ContextProps>({} as ContextProps)

interface AuthContextType {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthContextType) => {
  const [user, setUser] = useState<UsuarioType | null>(null)
  const [loading, setLoading] = useState<boolean>(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()

  const router = useRouter()

  const { sesionPeticion, borrarCookiesSesion } = useSession()
  const { inicializarCasbin, interpretarPermiso, permisoSobreAccion } =
    useCasbinEnforcer()
  const [enforcer, setEnforcer] = useState<Enforcer>()

  const borrarSesionUsuario = useCallback(() => {
    setUser(null)
    borrarCookiesSesion()
  }, [borrarCookiesSesion])

  const obtenerUsuarioRol = useCallback(async () => {
    const respuestaUsuario = await sesionPeticion({
      url: `${Constantes.baseUrl}/usuarios/cuenta/perfil`,
    })

    const datosUsuario = respuestaUsuario.datos
    if (!datosUsuario) {
      return null
    }
    setUser(datosUsuario)
    imprimir(`rol definido en obtenerUsuarioRol 👨‍💻: ${datosUsuario.idRol}`)
    return datosUsuario
  }, [sesionPeticion])

  const obtenerPermisos = useCallback(async () => {
    const respuestaPermisos = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/permisos`,
    })

    setEnforcer(await inicializarCasbin(respuestaPermisos.datos))
  }, [sesionPeticion, inicializarCasbin])

  const inicializarUsuario = useCallback(async () => {
    const token = leerCookie('token')

    if (!token) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      mostrarFullScreen()
      const datosUsuario = await obtenerUsuarioRol()
      if (!datosUsuario) {
        return
      }
      await obtenerPermisos()

      await delay(1000)
    } catch (error: Error | any) {
      imprimir(`Error durante inicializarUsuario 🚨`, typeof error, error)
      borrarSesionUsuario()

      router.replace('/login')
      throw error
    } finally {
      setLoading(false)
      ocultarFullScreen()
    }
  }, [
    mostrarFullScreen,
    obtenerUsuarioRol,
    obtenerPermisos,
    borrarSesionUsuario,
    router,
    ocultarFullScreen,
  ])

  const actualizarPerfilCompleto = useCallback(async () => {
    try {
      const respuestaUsuario = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/perfil`,
      })

      setUser(respuestaUsuario.datos)
      imprimir('Perfil de usuario actualizado 👤', respuestaUsuario.datos)
    } catch (error) {
      imprimir('Error al actualizar el perfil completo:', error)
      Alerta({
        mensaje: 'Error al actualizar la información del perfil',
        variant: 'error',
      })
    }
  }, [sesionPeticion, Alerta])

  const cargarUsuarioManual = useCallback(async () => {
    try {
      const datosUsuario = await obtenerUsuarioRol()
      if (!datosUsuario) {
        return
      }
      await obtenerPermisos()

      mostrarFullScreen()
      await delay(1000)

      if (datosUsuario.roles && datosUsuario.roles.length > 1) {
        router.replace('/admin/seleccionar-rol')
      } else {
        router.replace('/admin/home')
      }
    } catch (error: Error | any) {
      imprimir(`Error durante cargarUsuarioManual 🚨`, error)
      borrarSesionUsuario()

      imprimir(`🚨 -> login`)
      router.replace('/login')
      throw error
    } finally {
      ocultarFullScreen()
    }
  }, [
    obtenerUsuarioRol,
    obtenerPermisos,
    mostrarFullScreen,
    borrarSesionUsuario,
    router,
    ocultarFullScreen,
  ])

  const login = useCallback(
    async ({ usuario, contrasena }: LoginType) => {
      try {
        setLoading(true)

        await delay(1000)
        const respuesta = await Servicios.post({
          url: `${Constantes.baseUrl}/auth`,
          body: { usuario, contrasena: encodeBase64(encodeURI(contrasena)) },
          headers: {},
        })

        guardarCookie('token', respuesta.datos?.access_token)
        imprimir(`Token ✅: ${respuesta.datos?.access_token}`)

        setUser(respuesta.datos)
        imprimir(`Usuarios ✅`, respuesta.datos)

        await obtenerPermisos()

        mostrarFullScreen()
        await delay(1000)
        if (respuesta.datos.roles.length > 1) {
          router.replace('/admin/seleccionar-rol')
        } else {
          router.replace('/admin/home')
        }
        await delay(1000)
      } catch (e) {
        imprimir(`Error al iniciar sesión: `, e)
        Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
        borrarSesionUsuario()
      } finally {
        setLoading(false)
        ocultarFullScreen()
      }
    },
    [
      obtenerPermisos,
      mostrarFullScreen,
      Alerta,
      borrarSesionUsuario,
      router,
      ocultarFullScreen,
    ]
  )

  const ingresarConCodigo = useCallback(
    async (codigoId: string) => {
      try {
        setLoading(true)

        await delay(1000)
        const respuesta = await Servicios.post({
          url: `${Constantes.baseUrl}/auth/codigo`,
          body: { codigo: codigoId },
          headers: {},
        })

        guardarCookie('token', respuesta.datos?.access_token)
        imprimir(`Token ✅: ${respuesta.datos?.access_token}`)

        setUser(respuesta.datos)
        imprimir(`Usuarios ✅`, respuesta.datos)

        await obtenerPermisos()

        mostrarFullScreen()
        await delay(1000)
        if (respuesta.datos.roles.length > 1) {
          router.replace('/admin/seleccionar-rol')
        } else {
          router.replace('/admin/home')
        }
        await delay(1000)
      } catch (e) {
        imprimir(`Error al iniciar sesión con ciudadanía: `, e)
        Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
        borrarSesionUsuario()
      } finally {
        setLoading(false)
        ocultarFullScreen()
      }
    },
    [
      obtenerPermisos,
      mostrarFullScreen,
      Alerta,
      borrarSesionUsuario,
      router,
      ocultarFullScreen,
    ]
  )

  const ingresarConQrData = useCallback(
    async (datosQr: any) => {
      try {
        setLoading(true)

        guardarCookie('token', datosQr.access_token)
        imprimir(`Token ✅: ${datosQr.access_token}`)

        setUser(datosQr)
        imprimir(`Usuarios ✅`, datosQr)

        await obtenerPermisos()

        mostrarFullScreen()
        await delay(1000)
        if (datosQr.roles.length > 1) {
          router.replace('/admin/seleccionar-rol')
        } else {
          router.replace('/admin/home')
        }
        await delay(1000)
      } catch (e) {
        imprimir(`Error al iniciar sesión con QR data: `, e)
        Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
        borrarSesionUsuario()
      } finally {
        setLoading(false)
        ocultarFullScreen()
      }
    },
    [
      obtenerPermisos,
      mostrarFullScreen,
      Alerta,
      borrarSesionUsuario,
      router,
      ocultarFullScreen,
    ]
  )

  const actualizarRol = useCallback(
    async ({ idRol, idEmpresa }: { idRol: string; idEmpresa?: string }) => {
      const respuestaUsuario = await sesionPeticion({
        method: 'patch',
        url: `${Constantes.baseUrl}/cambiarRol`,
        body: {
          idRol,
          idEmpresa,
        },
      })

      guardarCookie('token', respuestaUsuario.datos?.access_token)
      imprimir(`Token ✅: ${respuestaUsuario.datos?.access_token}`)

      const datosUsuario = respuestaUsuario.datos
      if (!datosUsuario) {
        return
      }
      setUser(datosUsuario)
      imprimir(`rol definido en obtenerUsuarioRol 👨‍💻: ${datosUsuario.idRol}`)
    },
    [sesionPeticion]
  )

  const cambiarRol = useCallback(
    async ({ idRol, idEmpresa }: { idRol: string; idEmpresa?: string }) => {
      try {
        mostrarFullScreen(`Cambiando de rol..`)
        await delay(1000)
        imprimir(`Cambiando rol 👮‍♂️: ${idRol} para empresa: ${idEmpresa}`)
        await actualizarRol({ idRol, idEmpresa })
        await obtenerPermisos()
        router.replace('/admin/home')
      } catch (error) {
        imprimir(`Error al cambiar de rol 🚨`, typeof error, error)
        borrarSesionUsuario()
        router.replace('/login')
      } finally {
        ocultarFullScreen()
      }
    },
    [
      mostrarFullScreen,
      actualizarRol,
      obtenerPermisos,
      borrarSesionUsuario,
      router,
      ocultarFullScreen,
    ]
  )

  const rolUsuarioFn = useCallback(() => {
    if (user) {
      return user.roles.find(
        (rol) => rol.idRol == user.idRol && rol.idEmpresa == user.idEmpresa
      )
    }
    // Fallback al JWT (más seguro que localStorage)
    const token = leerCookie('token')
    if (token) {
      const decoded: any = decodeToken(token)
      if (decoded && decoded.idRol && decoded.rol) {
        return {
          idRol: decoded.idRol,
          rol: decoded.rol,
          nombre: decoded.rol,
          idEmpresa: decoded.entidadId,
        } as RoleType
      }
    }
    return undefined
  }, [user])
  const rolUsuarioData = useMemo(() => rolUsuarioFn(), [rolUsuarioFn])

  const contextValue = useMemo(
    () => ({
      cargarUsuarioManual,
      inicializarUsuario,
      estaAutenticado: !!user && !loading,
      actualizarPerfilCompleto,
      usuario: user,
      rolUsuario: rolUsuarioData,
      getRolUsuario: rolUsuarioFn,
      setRolUsuario: cambiarRol,
      ingresar: login,
      ingresarConCodigo,
      ingresarConQrData,
      progresoLogin: loading,
      permisoUsuario: (routerName: string) =>
        interpretarPermiso({
          routerName,
          enforcer,
          rol: rolUsuarioFn()?.rol,
        }),
      permisoAccion: (objeto: string, accion: string) =>
        permisoSobreAccion({
          objeto,
          enforcer,
          rol: rolUsuarioFn()?.rol ?? '',
          accion,
        }),
      enforcerListo: !!enforcer,
    }),
    [
      cargarUsuarioManual,
      inicializarUsuario,
      user,
      loading,
      actualizarPerfilCompleto,
      rolUsuarioData,
      rolUsuarioFn,
      cambiarRol,
      login,
      ingresarConCodigo,
      ingresarConQrData,
      interpretarPermiso,
      enforcer,
      permisoSobreAccion,
    ]
  )

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
