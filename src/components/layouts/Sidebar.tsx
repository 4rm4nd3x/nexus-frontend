import PerfectScrollbar from 'react-perfect-scrollbar'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import Link from 'next/link'
import {
  toggleSidebar,
  toggleSidebarSecondary,
  setSidebarSecondary,
} from '@/store/themeConfigSlice'
import AnimateHeight from 'react-animate-height'
import { IRootState } from '@/store'
import { useState, useEffect, useMemo, useRef } from 'react'
import IconCaretsDown from '@/components/Icon/IconCaretsDown'
import IconCaretDown from '@/components/Icon/IconCaretDown'
import { usePathname } from 'next/navigation'
import { Icono } from '@/components/Icono'
import { Tooltip } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'
import { useIsMobile } from '@/hooks/useIsMobile'

const Sidebar = () => {
  const { isMobile, isTablet } = useIsMobile()
  const { sesionPeticion } = useSession()
  const { permisoAccion, getRolUsuario, enforcerListo } = useAuth()
  const pathname = usePathname()

  const [modulosFiltrados, setModulosFiltrados] = useState<any[]>([])
  const [cargandoPermisos, setCargandoPermisos] = useState(true)
  const [yaFiltrado, setYaFiltrado] = useState(false)
  const [selectedParent, setSelectedParent] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const secondaryCollapsed = useSelector(
    (state: IRootState) => state.themeConfig.sidebarSecondaryCollapsed
  )

  useEffect(() => {
    // Buscar el padre de la ruta actual para establecer selectedParent al cargar
    if (modulosFiltrados.length > 0) {
      const padre = modulosFiltrados.find((m) =>
        m.subModulo?.some((sub: any) => sub.url === pathname)
      )
      if (padre) {
        setSelectedParent(padre.id)
        setCurrentMenu(padre.id)
      }
    }
  }, [modulosFiltrados, pathname])

  useEffect(() => {
    console.log(
      '👤 Rol del usuario:',
      getRolUsuario()?.rol,
      '| Enforcer listo:',
      enforcerListo
    )
    if (enforcerListo) {
      setYaFiltrado(false)
      setCargandoPermisos(true)
    }
  }, [getRolUsuario, enforcerListo])

  const {
    data: modulosData,
    isSuccess,
    isError,
    error: modulosError,
    refetch,
  } = useQuery({
    queryKey: ['modulos-sidebar', getRolUsuario()?.idRol, getRolUsuario()?.rol],
    queryFn: async () => {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/modulos/usuario`,
      })
      return respuesta.datos?.filas || respuesta.datos || []
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 0, // No cacheamos módulos entre roles
    enabled: !!getRolUsuario()?.idRol,
    onError: (error) => {
      console.error('❌ Error cargando módulos:', error)
    },
  })

  useEffect(() => {
    if (isError) {
      console.error('Error en query de módulos:', modulosError)
      setCargandoPermisos(false)
      setModulosFiltrados([])
    }
  }, [isError, modulosError])

  const modulosSinFiltrar = useMemo(() => {
    const modulosBackend =
      modulosData && Array.isArray(modulosData) ? modulosData : []

    const construirArbol = (padreId: string | null = null): any[] => {
      return modulosBackend
        .filter((m: any) =>
          padreId === null ? !m.modulo : m.modulo?.id === padreId
        )
        .map((m: any) => ({
          ...m,
          subModulo: construirArbol(m.id),
        }))
        .sort(
          (a, b) => (a.propiedades?.orden || 0) - (b.propiedades?.orden || 0)
        )
    }

    return construirArbol(null)
  }, [modulosData])

  useEffect(() => {
    let cancelado = false

    const filtrarModulos = async () => {
      if (!modulosSinFiltrar.length) {
        if (!cancelado) {
          setModulosFiltrados([])
          setCargandoPermisos(false)
        }
        return
      }

      if (!enforcerListo || !getRolUsuario()?.rol) {
        return
      }

      try {
        const filtrarRecursivo = async (modulos: any[]): Promise<any[]> => {
          const filtrados = await Promise.all(
            modulos.map(async (m) => {
              if (cancelado) return { ...m, tieneAcceso: false }

              const hijosFiltrados = await filtrarRecursivo(m.subModulo || [])
              const urlOriginal = m.url || m.propiedades?.url || ''

              let tieneAccesoPropio = false
              if (urlOriginal) {
                try {
                  tieneAccesoPropio = await permisoAccion(urlOriginal, 'read')
                } catch (error) {
                  console.error(`❌ Error verificando ${urlOriginal}:`, error)
                }
              }

              // Tiene acceso si tiene permiso propio O si alguno de sus hijos tiene acceso
              const tieneAcceso = tieneAccesoPropio || hijosFiltrados.length > 0

              return {
                ...m,
                url: urlOriginal,
                subModulo: hijosFiltrados,
                tieneAcceso,
              }
            })
          )
          return filtrados.filter((m) => m.tieneAcceso)
        }

        const filtrados = await filtrarRecursivo(modulosSinFiltrar)

        if (!cancelado) {
          setModulosFiltrados(filtrados)
        }
      } catch (err) {
        console.error('Error al filtrar módulos:', err)
        if (!cancelado) setModulosFiltrados(modulosSinFiltrar)
      } finally {
        if (!cancelado) setCargandoPermisos(false)
      }
    }

    if (isSuccess && !yaFiltrado) {
      if (enforcerListo && getRolUsuario()?.rol) {
        setYaFiltrado(true)
        filtrarModulos()
      }
    }

    return () => {
      cancelado = true
    }
  }, [
    modulosSinFiltrar,
    isSuccess,
    yaFiltrado,
    permisoAccion,
    enforcerListo,
    getRolUsuario,
  ])

  useEffect(() => {
    setYaFiltrado(false)
    setCargandoPermisos(true)
  }, [modulosData])

  // Timeout de seguridad para evitar carga infinita
  useEffect(() => {
    if (!cargandoPermisos) return

    const timeout = setTimeout(() => {
      console.warn('⚠️ Timeout de carga de módulos alcanzado')
      setCargandoPermisos(false)
      setModulosFiltrados(modulosSinFiltrar)
    }, 10000) // 10 segundos máximo

    return () => clearTimeout(timeout)
  }, [cargandoPermisos, modulosSinFiltrar])

  const [currentMenu, setCurrentMenu] = useState<string>('')
  const themeConfig = useSelector((state: IRootState) => state.themeConfig)
  const semidark = useSelector(
    (state: IRootState) => state.themeConfig.semidark
  )

  const dispatch = useDispatch()
  const { t } = useTranslation()

  const toggleMenu = (value: string) => {
    setCurrentMenu((oldValue) => (oldValue === value ? '' : value))
  }

  useEffect(() => {
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]'
    )
    if (selector) {
      selector.classList.add('active')
      const ul: any = selector.closest('ul.sub-menu')
      if (ul) {
        const ele: any =
          ul.closest('li.menu')?.querySelectorAll('.nav-link') || []
        if (ele.length) {
          setTimeout(() => ele[0]?.click())
        }
      }
    }
  }, [])

  useEffect(() => {
    setActiveRoute()
    if (window.innerWidth < 1024 && themeConfig.sidebar) {
      dispatch(toggleSidebar())
    }
  }, [pathname])

  const sidebarRef = useRef(themeConfig.sidebar)
  sidebarRef.current = themeConfig.sidebar

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && sidebarRef.current) {
        dispatch(toggleSidebar())
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [dispatch])

  const setActiveRoute = () => {
    document
      .querySelectorAll('.sidebar ul a.active')
      .forEach((el) => el.classList.remove('active'))
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]'
    )
    selector?.classList.add('active')
  }

  const renderSubModulos = (subModulos: any[], level: number = 0) => {
    return (
      <ul
        className={`${level === 0 ? 'space-y-1' : 'ml-4 mt-1 space-y-1 border-l border-gray-100 dark:border-gray-800'}`}
      >
        {subModulos.map((sub: any) => {
          const hasChildren = sub.subModulo && sub.subModulo.length > 0
          const isOpen = currentMenu === sub.id
          const isActive =
            pathname === sub.url ||
            sub.subModulo?.some((child: any) => pathname === child.url)

          return (
            <li key={sub.id}>
              {hasChildren ? (
                <>
                  <button
                    type="button"
                    onClick={() => toggleMenu(sub.id)}
                    className={`flex items-start w-full px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                      isOpen || isActive
                        ? 'bg-gray-50 dark:bg-gray-900/50 text-primary'
                        : 'text-gray-600 dark:text-[#506690] hover:bg-gray-50 dark:hover:bg-[#181f32]'
                    }`}
                  >
                    <Icono
                      fontSize="20px"
                      className={`shrink-0 mt-0.5 ${isOpen || isActive ? 'text-primary' : 'text-gray-400 group-hover:text-primary'}`}
                    >
                      {sub.propiedades?.icono}
                    </Icono>
                    <span className="ltr:pl-3 rtl:pr-3 text-sm flex-1 text-left break-words py-0.5">
                      {sub.label}
                    </span>
                    <IconCaretDown
                      className={`transition-transform duration-200 shrink-0 mt-1 ${isOpen ? '' : '-rotate-90'}`}
                    />
                  </button>
                  <AnimateHeight duration={300} height={isOpen ? 'auto' : 0}>
                    {renderSubModulos(sub.subModulo, level + 1)}
                  </AnimateHeight>
                </>
              ) : (
                <Link
                  href={sub.url}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      dispatch(toggleSidebar())
                    }
                  }}
                  className={`flex items-start px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                    pathname === sub.url
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-gray-600 dark:text-[#506690] hover:bg-gray-50 dark:hover:bg-[#181f32] hover:text-black dark:hover:text-white-dark'
                  }`}
                >
                  <Icono
                    fontSize="20px"
                    className={`shrink-0 mt-0.5 ${
                      pathname === sub.url
                        ? 'text-primary'
                        : 'text-gray-400 group-hover:text-primary'
                    }`}
                  >
                    {sub.propiedades?.icono}
                  </Icono>
                  <span className="ltr:pl-3 rtl:pr-3 text-sm break-words flex-1 py-0.5">
                    {sub.label}
                  </span>
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    )
  }

  const renderSkeletons = (count: number, type: 'parent' | 'sub') => {
    return Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className={`animate-pulse ${type === 'parent' ? 'w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800' : 'w-full h-9 rounded-lg bg-gray-50 dark:bg-gray-900/50'}`}
      />
    ))
  }

  return (
    <div className={semidark ? 'dark' : ''}>
      <nav
        className={`sidebar fixed bottom-0 top-0 lg:top-[60px] z-[101] lg:z-[50] h-full lg:h-[calc(100vh-60px)] ${secondaryCollapsed ? 'w-[260px] lg:w-[140px]' : 'w-[260px]'} shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] transition-all duration-300 ${semidark ? 'text-white-dark' : ''}`}
      >
        <div className="flex h-full bg-white dark:bg-black relative">
          {/* Botón flotante para colapsar/expandir barra secundaria - Movido fuera del contenedor overflow-hidden */}
          <div
            className="absolute top-1/2 z-[70] -translate-y-1/2 hidden lg:block transition-all duration-300"
            style={{
              left: secondaryCollapsed ? '128px' : '248px',
            }}
          >
            <Tooltip
              title={secondaryCollapsed ? 'Expandir' : 'Colapsar'}
              placement="right"
              arrow
              disableInteractive
            >
              <button
                type="button"
                onClick={() => dispatch(toggleSidebarSecondary())}
                className="w-6 h-6 flex items-center justify-center rounded-full bg-white dark:bg-black border border-gray-200 dark:border-gray-700 text-gray-400 hover:text-primary shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] transition-all duration-200"
              >
                <IconCaretsDown
                  className={`w-3 h-3 transition-transform duration-300 ${secondaryCollapsed ? '-rotate-90' : 'rotate-90'}`}
                />
              </button>
            </Tooltip>
          </div>

          {/* BARRA PRIMARIA (Slim Sidebar) - Módulos Padre */}
          <div className="flex-none w-[70px] h-full border-r border-gray-100 dark:border-gray-800 flex flex-col items-center py-6 bg-white dark:bg-black z-10">
            <div className="flex-1 flex flex-col items-center space-y-3 overflow-y-auto no-scrollbar w-full px-2">
              {cargandoPermisos && modulosFiltrados.length === 0
                ? renderSkeletons(6, 'parent')
                : modulosFiltrados.map((modulo: any) => (
                    <Tooltip
                      key={modulo.id}
                      title={modulo.label}
                      placement="right"
                      arrow
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedParent(modulo.id)
                          if (secondaryCollapsed)
                            dispatch(setSidebarSecondary(false))
                        }}
                        className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-200 ${
                          selectedParent === modulo.id
                            ? 'bg-primary text-white shadow-lg shadow-primary/30'
                            : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-primary'
                        }`}
                      >
                        <Icono fontSize="24px">
                          {modulo.propiedades?.icono}
                        </Icono>
                      </button>
                    </Tooltip>
                  ))}
            </div>
          </div>

          {/* BARRA SECUNDARIA - Submódulos */}
          <div
            className={`relative flex-1 h-full bg-white dark:bg-black flex flex-col overflow-hidden transition-all duration-300 ${secondaryCollapsed ? 'w-[70px]' : 'w-[190px]'}`}
          >
            <div
              className={`p-4 border-b border-gray-50 dark:border-gray-900 flex items-center ${secondaryCollapsed ? 'justify-center' : 'justify-between'}`}
            >
              {!secondaryCollapsed && (
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 truncate">
                  {modulosFiltrados.find((m) => m.id === selectedParent)
                    ?.label || 'Menú'}
                </h2>
              )}
              <button
                type="button"
                className="lg:hidden p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => dispatch(toggleSidebar())}
              >
                <IconCaretsDown className="rotate-90" />
              </button>
              {secondaryCollapsed && (
                <Icono fontSize="18px" className="text-gray-400">
                  menu
                </Icono>
              )}
            </div>

            {(() => {
              const content = (
                <div
                  className={
                    secondaryCollapsed
                      ? 'p-2 flex flex-col items-center space-y-2'
                      : 'p-3'
                  }
                >
                  {cargandoPermisos && modulosFiltrados.length === 0 ? (
                    <div className="space-y-2 mt-2">
                      {renderSkeletons(8, 'sub')}
                    </div>
                  ) : !selectedParent ? (
                    <div className="text-gray-400 text-xs p-2 italic text-center mt-4">
                      {!secondaryCollapsed && 'Seleccione un módulo'}
                    </div>
                  ) : secondaryCollapsed ? (
                    // Vista colapsada: Solo iconos con Tooltips
                    modulosFiltrados
                      .find((m) => m.id === selectedParent)
                      ?.subModulo.map((sub: any) => (
                        <Tooltip
                          key={sub.id}
                          title={sub.label}
                          placement="right"
                          arrow
                        >
                          <Link
                            href={sub.url || '#'}
                            className={`w-10 h-10 flex items-center justify-center rounded-lg transition-all duration-200 ${
                              pathname === sub.url
                                ? 'bg-primary/10 text-primary'
                                : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-[#181f32] hover:text-primary'
                            }`}
                          >
                            <Icono fontSize="20px">
                              {sub.propiedades?.icono}
                            </Icono>
                          </Link>
                        </Tooltip>
                      ))
                  ) : (
                    // Vista expandida: Lista completa recursiva
                    renderSubModulos(
                      modulosFiltrados.find((m) => m.id === selectedParent)
                        ?.subModulo || []
                    )
                  )}
                </div>
              )

              if (mounted && (isMobile || isTablet)) {
                return <div className="flex-1 overflow-y-auto">{content}</div>
              }

              return <PerfectScrollbar className="flex-1">{content}</PerfectScrollbar>
            })()}
          </div>
        </div>
      </nav>
    </div>
  )
}

export default Sidebar
