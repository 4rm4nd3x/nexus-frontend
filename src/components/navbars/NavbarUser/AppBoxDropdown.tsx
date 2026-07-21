'use client'
import React, { useState, useEffect, useRef, useCallback } from 'react'
import IconLayoutGrid from '@/components/Icon/IconLayoutGrid'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { useAlerts } from '@/hooks'
import Image from 'next/image'
import { imprimir } from '@/utils/imprimir'
import IconBuilding from '@/components/Icon/IconBuilding'

interface AplicacionPermitida {
  id: string
  nombre: string
  descripcion: string
  rutaAplicacion: string
  logoUrl: string
}

export const AppBoxDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [apps, setApps] = useState<AplicacionPermitida[]>([])
  const [loading, setLoading] = useState(false)
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({})
  const { sesionPeticion } = useSession()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const { Alerta } = useAlerts()
  const dropdownRef = useRef<HTMLDivElement>(null)

  const getLogoUrl = useCallback((logoUrl: string) => {
    if (!logoUrl) return ''
    if (logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
      return logoUrl
    }
    const base = Constantes.baseUrl.replace(/\/api\/?$/, '')
    return `${base}${logoUrl}`
  }, [])

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev)
  }

  const fetchApps = useCallback(async () => {
    try {
      setLoading(true)
      const res = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones/usuario-permitidas`,
        method: 'get',
      })
      if (res && res.datos) {
        setApps(res.datos)
      }
    } catch (err) {
      imprimir('Error al cargar aplicaciones permitidas:', err)
    } finally {
      setLoading(false)
    }
  }, [sesionPeticion])

  useEffect(() => {
    if (isOpen) {
      fetchApps()
    }
  }, [isOpen, fetchApps])

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleAppClick = async (app: AplicacionPermitida) => {
    const currentUrl = typeof window !== 'undefined' ? window.location.origin : ''
    const cleanAppRuta = app.rutaAplicacion.replace(/\/+$/, '')
    const cleanCurrentUrl = currentUrl.replace(/\/+$/, '')

    if (cleanAppRuta === cleanCurrentUrl) {
      setIsOpen(false)
      return
    }

    try {
      setIsOpen(false)
      mostrarFullScreen()
      const res = await sesionPeticion({
        url: `${Constantes.baseUrl}/auth/cambiar-aplicacion`,
        method: 'post',
        body: { idAplicacion: app.id },
      })
      if (res?.datos?.redirectUrl) {
        window.location.href = res.datos.redirectUrl
      } else {
        throw new Error('No se recibió la URL de redirección')
      }
    } catch (err: any) {
      imprimir('Error al cambiar de aplicación:', err)
      Alerta({
        mensaje: err?.mensaje || 'No se pudo cambiar de aplicación o no tiene los permisos necesarios.',
        variant: 'error',
      })
    } finally {
      ocultarFullScreen()
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        title="Aplicaciones"
        className="flex items-center justify-center p-2 rounded-full text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all focus:outline-none"
      >
        <IconLayoutGrid className="h-5 w-5" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 z-50 w-[320px] bg-white dark:bg-[#1b2e4b] rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 transition-all duration-300">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100 dark:border-gray-700">
            <h4 className="text-sm font-semibold text-gray-800 dark:text-white-dark uppercase tracking-wider">
              Mis Aplicaciones
            </h4>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : apps.length === 0 ? (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
              No hay otras aplicaciones disponibles.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {apps.map((app) => (
                <div
                  key={app.id}
                  onClick={() => handleAppClick(app)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all cursor-pointer text-center group"
                >
                  <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm group-hover:shadow transition-shadow mb-2">
                    {app.logoUrl && !failedLogos[app.id] ? (
                      <Image
                        src={getLogoUrl(app.logoUrl)}
                        alt={app.nombre}
                        fill
                        sizes="44px"
                        className="object-contain p-1.5"
                        unoptimized
                        onError={() => {
                          setFailedLogos((prev) => ({ ...prev, [app.id]: true }))
                        }}
                      />
                    ) : (
                      <IconBuilding className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    )}
                  </div>
                  <span
                    className="text-[11px] font-medium text-gray-700 dark:text-white-dark line-clamp-2 w-full group-hover:text-primary transition-colors leading-tight min-h-[2.2rem] flex items-center justify-center"
                    title={app.nombre}
                  >
                    {app.nombre}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
