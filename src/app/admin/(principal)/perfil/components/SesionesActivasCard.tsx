'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, useAlerts, useConfirm } from '@/hooks'
import { Icono } from '@/components/Icono'
import { Constantes } from '@/config/Constantes'
import { leerCookie } from '@/utils'
import { decodeToken } from 'react-jwt'

interface SessionItem {
  id: string
  cliente: string
  sistemaOperativo: string
  dispositivo: string
  inicioActividad: string
  ultimaActividad: string
  idAplicacion: string
  nombreAplicacion: string
  esLocal: boolean
}

export const SesionesActivasCard = () => {
  const [sesiones, setSesiones] = useState<SessionItem[]>([])
  const [loading, setLoading] = useState(true)
  const { sesionPeticion } = useSession()
  const { confirm } = useConfirm()
  const { Alerta } = useAlerts()
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)

  const obtenerSesiones = useCallback(
    async (isSilent = false) => {
      try {
        if (!isSilent) {
          setLoading(true)
        }
        const token = leerCookie('token')
        if (token) {
          const decoded: any = decodeToken(token)
          if (decoded?.sid) {
            setCurrentSessionId(decoded.sid)
          }
        }

        const respuesta = await sesionPeticion({
          url: `${Constantes.baseUrl}/session`,
        })
        if (respuesta?.datos?.sesiones) {
          setSesiones(respuesta.datos.sesiones)
        }
      } catch (error: any) {
        console.error('Error al obtener sesiones activas:', error)
        Alerta({
          mensaje: 'Error al cargar las sesiones activas',
          variant: 'error',
        })
      } finally {
        if (!isSilent) {
          setLoading(false)
        }
      }
    },
    [sesionPeticion, Alerta]
  )

  useEffect(() => {
    obtenerSesiones(false)

    const interval = setInterval(() => {
      obtenerSesiones(true)
    }, 60000)

    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFinalizarSesion = async (sesion: SessionItem) => {
    const isCurrent = sesion.id === currentSessionId
    const ok = await confirm({
      title: 'Finalizar Sesión',
      message: isCurrent
        ? '¿Está seguro de que desea finalizar la sesión actual? Se cerrará su sesión en este dispositivo y será redirigido al login.'
        : `¿Está seguro de que desea finalizar la sesión activa en ${sesion.nombreAplicacion}?`,
      confirmText: 'Finalizar',
      cancelText: 'Cancelar',
    })

    if (!ok) return

    try {
      if (sesion.esLocal) {
        await sesionPeticion({
          method: 'delete',
          url: `${Constantes.baseUrl}/session/end/${sesion.id}`,
        })
      } else {
        await sesionPeticion({
          method: 'delete',
          url: `${Constantes.baseUrl}/session/app/${sesion.idAplicacion}/${sesion.id}`,
        })
      }

      Alerta({
        mensaje: 'Sesión finalizada correctamente',
        variant: 'success',
      })

      if (isCurrent) {
        window.location.reload()
      } else {
        obtenerSesiones()
      }
    } catch (error: any) {
      console.error('Error al finalizar sesión:', error)
      Alerta({
        mensaje: error?.mensaje || 'Error al finalizar la sesión activa',
        variant: 'error',
      })
    }
  }

  const getDeviceIcon = (dispositivo: string) => {
    const normalized = dispositivo.toLowerCase()
    if (
      normalized.includes('móvil') ||
      normalized.includes('movil') ||
      normalized.includes('phone') ||
      normalized.includes('celular')
    ) {
      return 'smartphone'
    }
    if (normalized.includes('tablet') || normalized.includes('ipad')) {
      return 'tablet'
    }
    return 'desktop_windows'
  }

  return (
    <div className="panel">
      {/* HEADER */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h5 className="text-lg font-semibold dark:text-white-light">
            Sesiones Activas
          </h5>
          <p className="text-sm text-white-dark">
            Lista de dispositivos que tienen sesiones iniciadas con tu cuenta
          </p>
        </div>
        <button
          onClick={obtenerSesiones}
          disabled={loading}
          className="btn btn-outline-primary btn-sm flex items-center gap-1"
        >
          <Icono>refresh</Icono>
          Actualizar
        </button>
      </div>

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : sesiones.length === 0 ? (
        <div className="p-8 text-center text-white-dark">
          No hay sesiones activas registradas.
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {sesiones.map((sesion) => {
            const isCurrent = sesion.id === currentSessionId
            return (
              <div
                key={sesion.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between py-4 first:pt-0 last:pb-0 gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="grid h-9 w-9 shrink-0 place-content-center rounded-md bg-primary-light text-primary dark:bg-primary dark:text-primary-light">
                    <Icono>{getDeviceIcon(sesion.dispositivo)}</Icono>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                        {sesion.nombreAplicacion}
                      </span>
                      {isCurrent && (
                        <span className="badge bg-success/10 text-success text-[10px] px-2 py-0.5 rounded-full font-medium">
                          Este dispositivo
                        </span>
                      )}
                      {!sesion.esLocal && (
                        <span className="badge bg-info/10 text-info text-[10px] px-2 py-0.5 rounded-full font-medium">
                          Externo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white-dark mt-0.5">
                      {sesion.dispositivo} • {sesion.sistemaOperativo} •{' '}
                      {sesion.cliente}
                    </p>
                    <p className="text-[11px] text-white-dark/80 mt-1">
                      Última actividad:{' '}
                      {sesion.ultimaActividad || 'No registrada'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => handleFinalizarSesion(sesion)}
                    className="btn btn-outline-danger btn-sm flex items-center gap-1.5"
                  >
                    <Icono className="text-sm">logout</Icono>
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
