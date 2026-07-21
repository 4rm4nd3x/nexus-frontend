'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import IconCaretDown from '@/components/Icon/IconCaretDown'
import { Icono } from '@/components/Icono'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'

interface Props {
  orientation?: 'vertical' | 'horizontal'
}

interface ModuloBackend {
  id: string
  label: string
  url: string
  nombre: string
  propiedades: {
    icono?: string
    orden: number
  }
  modulo?: {
    id: string
  } | null
}

interface ModuloConSubModulos extends ModuloBackend {
  subModulos?: ModuloBackend[]
}

export const AppMenu = ({ orientation = 'vertical' }: Props) => {
  const { sesionPeticion } = useSession()
  const { getRolUsuario } = useAuth()

  const { data: modulosData } = useQuery({
    queryKey: ['modulos-menu', getRolUsuario()?.idRol, getRolUsuario()?.rol],
    queryFn: async () => {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/modulos/usuario`,
      })
      return respuesta.datos?.filas || (respuesta.datos as ModuloBackend[])
    },
    staleTime: 5 * 60 * 1000,
    enabled: !!getRolUsuario()?.idRol,
  })

  if (!Array.isArray(modulosData) || modulosData.length === 0) return null

  const secciones = modulosData.filter((m) => !m.modulo)
  const modulos = modulosData.filter((m) => m.modulo)

  const modulosAgrupados = secciones.map((seccion) => ({
    ...seccion,
    subModulos: modulos.filter((m) => m.modulo?.id === seccion.id),
  }))

  return (
    <>
      {modulosAgrupados.map((modulo: any) => {
        const icono = modulo.propiedades?.icono || 'folder'

        return (
          <li
            key={modulo.id}
            className={`menu nav-item relative ${
              orientation === 'horizontal' ? 'px-1' : ''
            }`}
          >
            {/* MODULO */}
            <button type="button" className="nav-link">
              <div className="flex items-center">
                <Icono className="shrink-0">{icono}</Icono>
                <span className="px-1">{modulo.label}</span>
              </div>

              {modulo.subModulos?.length > 0 && (
                <div className="right_arrow">
                  <IconCaretDown />
                </div>
              )}
            </button>

            {/* SUBMODULOS */}
            {modulo.subModulos?.length > 0 && (
              <ul className="sub-menu">
                {modulo.subModulos.map((sub: any) => (
                  <li key={sub.id}>
                    <Link href={sub.url}>{sub.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </>
  )
}
