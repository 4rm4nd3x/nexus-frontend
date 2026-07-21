'use client'

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import IconX from '@/components/Icon/IconX'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { Icono } from '@/components/Icono'
import { EmpresaType } from '../types/EmpresaType'

type Props = {
  isOpen: boolean
  empresa: EmpresaType
  onClose: () => void
  onSuccess?: () => void
}

type SelectedAppsState = Record<
  string,
  {
    enabled: boolean
    roles: Record<string, boolean>
  }
>

export function ModalAutorizarEmpresa({
  isOpen,
  empresa,
  onClose,
  onSuccess,
}: Props) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState(false)
  const [selectedApps, setSelectedApps] = useState<SelectedAppsState>({})

  // Fetch all applications and their roles
  const obtenerAplicaciones = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones`,
      })
      const datos = respuesta?.datos || respuesta
      return datos?.filas || (Array.isArray(datos) ? datos : [])
    } catch (error) {
      imprimir('Error al obtener aplicaciones:', error)
      return []
    }
  }

  const { data: aplicaciones = [], isLoading: isLoadingApps } = useQuery({
    queryKey: ['todas-aplicaciones-autorizacion'],
    queryFn: obtenerAplicaciones,
    enabled: isOpen,
  })

  // Fetch current authorizations for this company
  const obtenerAutorizaciones = async () => {
    if (!empresa?.id) return []
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas/${empresa.id}/autorizaciones`,
      })
      return respuesta?.datos || respuesta || []
    } catch (error) {
      imprimir('Error al obtener autorizaciones de empresa:', error)
      return []
    }
  }

  const { data: autorizaciones = [], isLoading: isLoadingAuths } = useQuery({
    queryKey: ['empresa-autorizaciones', empresa?.id],
    queryFn: obtenerAutorizaciones,
    enabled: isOpen && !!empresa?.id,
  })

  // Initialize selected state when applications and authorizations are loaded
  useEffect(() => {
    if (isOpen && aplicaciones.length > 0 && Array.isArray(autorizaciones)) {
      const initial: SelectedAppsState = {}

      // First, set up all available applications and roles to false
      aplicaciones.forEach((app: any) => {
        initial[app.id] = {
          enabled: false,
          roles: {},
        }
        if (app.roles && Array.isArray(app.roles)) {
          app.roles.forEach((rol: any) => {
            initial[app.id].roles[rol.id] = false
          })
        }
      })

      // Enable authorized apps and roles
      autorizaciones.forEach((auth: any) => {
        if (initial[auth.idAplicacion]) {
          initial[auth.idAplicacion].enabled = true
          if (auth.roles && Array.isArray(auth.roles)) {
            auth.roles.forEach((rolId: string) => {
              if (initial[auth.idAplicacion].roles[rolId] !== undefined) {
                initial[auth.idAplicacion].roles[rolId] = true
              }
            })
          }
        }
      })

      setSelectedApps(initial)
    }
  }, [isOpen, aplicaciones, autorizaciones])

  const toggleApp = (appId: string) => {
    setSelectedApps((prev) => {
      const current = prev[appId] || { enabled: false, roles: {} }
      return {
        ...prev,
        [appId]: {
          ...current,
          enabled: !current.enabled,
        },
      }
    })
  }

  const toggleRole = (appId: string, roleId: string) => {
    setSelectedApps((prev) => {
      const current = prev[appId] || { enabled: false, roles: {} }
      return {
        ...prev,
        [appId]: {
          ...current,
          roles: {
            ...current.roles,
            [roleId]: !current.roles[roleId],
          },
        },
      }
    })
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    try {
      setLoading(true)

      // Format payload payload: Array<{ idAplicacion: string; roles: string[] }>
      const payload = Object.entries(selectedApps)
        .filter(([_, value]) => value.enabled)
        .map(([appId, value]) => {
          const roles = Object.entries(value.roles)
            .filter(([_, checked]) => checked)
            .map(([roleId]) => roleId)
          return {
            idAplicacion: appId,
            roles,
          }
        })

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas/${empresa.id}/autorizaciones`,
        method: 'post',
        body: {
          aplicaciones: payload,
        },
      })

      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      if (onSuccess) onSuccess()
      onClose()
    } catch (error) {
      imprimir('Error al guardar autorizaciones', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const isDataLoading = isLoadingApps || isLoadingAuths

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-black w-full max-w-2xl rounded-lg shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 border-b dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30">
          <div>
            <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
              <Icono>security</Icono>
              Autorizaciones de la Empresa
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Empresa:{' '}
              <span className="font-semibold text-primary dark:text-blue-400">
                {empresa?.nombre}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
          >
            <IconX />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <ProgresoLineal mostrar={isDataLoading || loading} />

          {!isDataLoading && aplicaciones.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No hay aplicaciones disponibles en el sistema.
            </div>
          )}

          {!isDataLoading &&
            aplicaciones.map((app: any) => {
              const appState = selectedApps[app.id] || {
                enabled: false,
                roles: {},
              }
              return (
                <div
                  key={app.id}
                  className={`border rounded-lg p-4 transition-all duration-200 ${
                    appState.enabled
                      ? 'border-blue-300 bg-blue-50/20 dark:bg-blue-900/10 dark:border-blue-900/40'
                      : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-transparent'
                  }`}
                >
                  {/* APP HEADER */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        id={`app-${app.id}`}
                        type="checkbox"
                        checked={appState.enabled}
                        onChange={() => toggleApp(app.id)}
                        disabled={loading}
                        className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary dark:border-gray-700 dark:bg-gray-800 cursor-pointer"
                      />
                      <label
                        htmlFor={`app-${app.id}`}
                        className="font-bold text-gray-800 dark:text-gray-200 cursor-pointer hover:text-primary transition-colors"
                      >
                        {app.nombre}
                      </label>
                    </div>
                    {app.descripcion && (
                      <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline-block">
                        {app.descripcion}
                      </span>
                    )}
                  </div>

                  {/* ROLES LIST */}
                  <div
                    className={`mt-4 pt-3 border-t border-dashed border-gray-200 dark:border-gray-800 transition-all duration-300 ${
                      appState.enabled
                        ? 'opacity-100 max-h-screen'
                        : 'opacity-40 max-h-0 overflow-hidden pointer-events-none'
                    }`}
                  >
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">
                      Roles Autorizados:
                    </p>
                    {!app.roles || app.roles.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">
                        Esta aplicación no tiene roles definidos.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {app.roles.map((rol: any) => {
                          const isRoleChecked = appState.roles[rol.id] || false
                          return (
                            <label
                              key={rol.id}
                              className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer transition-all duration-150 ${
                                isRoleChecked
                                  ? 'border-blue-400 bg-blue-50/50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-900/20 dark:text-blue-300'
                                  : 'border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-900/40'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isRoleChecked}
                                onChange={() => toggleRole(app.id, rol.id)}
                                disabled={loading || !appState.enabled}
                                className="w-3.5 h-3.5 text-primary border-gray-300 rounded focus:ring-primary dark:border-gray-700 dark:bg-gray-800 cursor-pointer"
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-medium">
                                  {rol.nombre}
                                </span>
                                {rol.descripcion && (
                                  <span className="text-[10px] text-gray-400 dark:text-gray-500 leading-tight">
                                    {rol.descripcion}
                                  </span>
                                )}
                              </div>
                            </label>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/30">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn btn-outline-danger"
          >
            Cancelar
          </button>

          <button
            type="submit"
            onClick={onSubmit}
            disabled={loading || isDataLoading}
            className="btn btn-primary"
          >
            Guardar Autorizaciones
          </button>
        </div>
      </div>
    </div>
  )
}
