'use client'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Link from 'next/link'
import { IRootState } from '@/store'
import { toggleTheme, toggleSidebar } from '@/store/themeConfigSlice'
import Dropdown from './Dropdown'
import IconMenu from '@/components/Icon/IconMenu'
import IconSun from '@/components/Icon/IconSun'
import IconMoon from '@/components/Icon/IconMoon'
import IconLaptop from '@/components/Icon/IconLaptop'
import IconUser from '@/components/Icon/IconUser'
import IconLogout from '@/components/Icon/IconLogout'
import { useSession } from '@/hooks'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import AppMenuHorizontal from './HorizontalMenu'
import { RolEnum } from '@/config/Roles'
import { Constantes } from '@/config/Constantes'
import { AppBoxDropdown } from '@/components/navbars/NavbarUser/AppBoxDropdown'
import { Chip } from '@mui/material'

const Header = () => {
  const router = useRouter()
  const pathname = usePathname()
  const { rolUsuario, usuario, setRolUsuario } = useAuth()
  const { cerrarSesion } = useSession()

  const handleLogout = async () => {
    await cerrarSesion()
    router.push('/login')
  }

  useEffect(() => {
    const selector = document.querySelector(
      'ul.horizontal-menu a[href="' + window.location.pathname + '"]'
    )
    if (selector) {
      const all: any = document.querySelectorAll(
        'ul.horizontal-menu .nav-link.active'
      )
      for (let i = 0; i < all.length; i++) {
        all[0]?.classList.remove('active')
      }

      let allLinks = document.querySelectorAll('ul.horizontal-menu a.active')
      for (let i = 0; i < allLinks.length; i++) {
        const element = allLinks[i]
        element?.classList.remove('active')
      }
      selector?.classList.add('active')

      const ul: any = selector.closest('ul.sub-menu')
      if (ul) {
        let ele: any = ul.closest('li.menu').querySelectorAll('.nav-link')
        if (ele) {
          ele = ele[0]
          setTimeout(() => {
            ele?.classList.add('active')
          })
        }
      }
    }
  }, [pathname])

  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl'
      ? true
      : false

  const themeConfig = useSelector((state: IRootState) => state.themeConfig)

  const secondaryCollapsed = useSelector(
    (state: IRootState) => state.themeConfig.sidebarSecondaryCollapsed
  )

  const dispatch = useDispatch()

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[50] ${themeConfig.semidark ? 'dark' : ''}`}
    >
      <div className="shadow-sm">
        <div className="relative flex w-full h-[60px] items-center bg-white dark:bg-black border-b border-gray-100 dark:border-gray-800">
          {/* Botón de Menú para Móvil */}
          <button
            type="button"
            className="lg:hidden flex flex-none h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 ml-4 mr-2"
            onClick={() => dispatch(toggleSidebar())}
          >
            <IconMenu className="h-6 w-6" />
          </button>

          {/* Contenedor del Logo - Alineado con el Sidebar (Desktop) */}
          <div
            className="flex-none h-full flex items-center px-4 transition-all duration-300 border-r border-gray-100 dark:border-gray-800 hidden lg:flex"
            style={{
              width: secondaryCollapsed ? '140px' : '260px',
            }}
          >
            <Link href="/" className="flex items-center justify-center w-full">
              <img
                className="max-h-[40px] w-auto transition-all duration-300 object-contain"
                src={Constantes.logoUrl}
                alt={Constantes.siteName || 'logo'}
              />
            </Link>
          </div>

          {/* Logo para móvil */}
          <div className="flex lg:hidden items-center px-4 flex-none border-r border-gray-100 dark:border-gray-800 h-full">
            <Link href="/" className="flex items-center justify-center">
              <img
                className="max-h-[35px] w-auto"
                src={Constantes.logoUrl}
                alt={Constantes.siteName || 'logo'}
              />
            </Link>
          </div>

          <div className="flex-1 flex items-center px-5 h-full">
            <div className="flex items-center space-x-1.5 ltr:ml-auto rtl:mr-auto rtl:space-x-reverse dark:text-[#d0d2d6] sm:flex-1 ltr:sm:ml-0 sm:rtl:mr-0 lg:space-x-2">
              <div className="sm:ltr:mr-auto sm:rtl:ml-auto"></div>

              {/* Rol Activo */}
              <div className="hidden lg:flex flex-col items-end ltr:mr-4 rtl:ml-4 flex-shrink-0">                
                <span className="text-xs font-bold text-primary leading-none uppercase whitespace-nowrap">
                  <Chip
                    label={rolUsuario?.nombre}
                    color="primary"
                    size="small"
                  />
                </span>
                {rolUsuario?.empresa && (
                  <span className="text-[10px] text-primary/80 leading-tight mt-1 font-semibold italic text-right max-w-[250px]">
                    {rolUsuario.empresa}
                  </span>
                )}                
              </div>

              <div>
                {themeConfig.theme === 'light' ? (
                  <button
                    className="flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text-primary dark:bg-dark/40 dark:hover:bg-dark/60"
                    onClick={() => dispatch(toggleTheme('dark'))}
                  >
                    <IconSun />
                  </button>
                ) : themeConfig.theme === 'dark' ? (
                  <button
                    className="flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text-primary dark:bg-dark/40 dark:hover:bg-dark/60"
                    onClick={() => dispatch(toggleTheme('system'))}
                  >
                    <IconMoon />
                  </button>
                ) : (
                  <button
                    className="flex items-center rounded-full bg-white-light/40 p-2 hover:bg-white-light/90 hover:text-primary dark:bg-dark/40 dark:hover:bg-dark/60"
                    onClick={() => dispatch(toggleTheme('light'))}
                  >
                    <IconLaptop />
                  </button>
                )}
              </div>

              <AppBoxDropdown />

              <div className="dropdown flex shrink-0">
                <Dropdown
                  offset={[0, 8]}
                  placement={`${isRtl ? 'bottom-start' : 'bottom-end'}`}
                  btnClassName="relative group block"
                  button={
                    <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center overflow-hidden">
                      {usuario?.urlFoto ? (
                        <img
                          className="h-full w-full object-cover"
                          src={
                            usuario.urlFoto.startsWith('blob:')
                              ? usuario.urlFoto
                              : `${Constantes.baseUrl}/usuarios/${usuario.id}/foto`
                          }
                          alt="Profile"
                        />
                      ) : (
                        <IconUser className="h-5 w-5" />
                      )}
                    </div>
                  }
                >
                  <ul className="w-[230px] !py-0 font-semibold text-dark dark:text-white-dark dark:text-white-light/90 bg-white dark:bg-[#060818] shadow-[0_0_15px_1px_rgba(113,106,202,0.2)] dark:shadow-none border border-[#e0e6ed] dark:border-[#1b2e4b] rounded">
                    <li>
                      <div className="flex items-center px-4 py-4">
                        {usuario?.urlFoto ? (
                          <img
                            className="h-9 w-9 rounded-full object-cover"
                            src={
                              usuario.urlFoto.startsWith('blob:')
                                ? usuario.urlFoto
                                : `${Constantes.baseUrl}/usuarios/${usuario.id}/foto`
                            }
                            alt="userProfile"
                          />
                        ) : (
                          <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center">
                            <IconUser className="h-5 w-5" />
                          </div>
                        )}

                        <div className="truncate ltr:pl-4 rtl:pr-4">
                          <h4 className="text-base">
                            {usuario?.persona?.nombres}
                          </h4>
                          <button
                            type="button"
                            className="text-black/60 hover:text-primary dark:text-dark-light/60 dark:hover:text-white"
                          >
                            {usuario?.correoElectronico}
                          </button>
                        </div>
                      </div>
                    </li>
                    <li>
                      <Link
                        href="/admin/perfil"
                        className="flex items-center px-4 py-3 hover:text-primary dark:hover:text-white transition-colors"
                      >
                        <IconUser className="h-4.5 w-4.5 shrink-0 ltr:mr-2 rtl:ml-2" />
                        Perfil
                      </Link>
                    </li>
                    {usuario?.roles && usuario.roles.length > 1 && (
                      <li className="border-t border-white-light dark:border-white-light/10">
                        <div className="px-4 py-3 text-xs font-bold text-gray-500 uppercase">
                          Cambiar Rol
                        </div>
                        <div className="max-h-48 overflow-y-auto pb-2">
                          {usuario.roles.map((rol) => (
                            <button
                              key={`${rol.idRol}-${rol.idEmpresa || ''}`}
                              onClick={() => {
                                setRolUsuario({
                                  idRol: rol.idRol,
                                  idEmpresa: rol.idEmpresa,
                                })
                              }}
                              className={`flex w-full items-center justify-between px-4 py-2.5 text-sm hover:bg-white-light/40 dark:hover:bg-white-light/10 transition-colors ${
                                rolUsuario?.idRol === rol.idRol &&
                                rolUsuario?.idEmpresa === rol.idEmpresa
                                  ? 'text-primary font-bold'
                                  : 'text-dark dark:text-white-dark'
                              }`}
                            >
                              <div className="flex flex-col text-left truncate">
                                <span className="truncate">{rol.nombre}</span>
                                {rol.empresa && (
                                  <span className="text-[10px] text-gray-400 dark:text-gray-500 font-normal truncate mt-0.5">
                                    {rol.empresa}
                                  </span>
                                )}
                              </div>
                              {rolUsuario?.idRol === rol.idRol &&
                                rolUsuario?.idEmpresa === rol.idEmpresa && (
                                  <span className="flex-shrink-0 ml-2 h-2 w-2 rounded-full bg-primary shadow-[0_0_5px_rgba(67,97,238,0.5)]"></span>
                                )}
                            </button>
                          ))}
                        </div>
                      </li>
                    )}
                    <li className="border-t border-white-light dark:border-white-light/10">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-3 text-danger hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      >
                        <IconLogout className="h-4.5 w-4.5 shrink-0 rotate-90 ltr:mr-2 rtl:ml-2" />
                        Cerrar sesión
                      </button>
                    </li>
                  </ul>
                </Dropdown>
              </div>
            </div>
          </div>
        </div>

        {themeConfig.menu === 'horizontal' && (
          <ul className="horizontal-menu hidden border-t border-[#ebedf2] bg-white px-6 py-1.5 font-semibold text-black rtl:space-x-reverse dark:border-[#191e3a] dark:bg-black dark:text-white-dark lg:flex lg:space-x-1.5 xl:space-x-8">
            <AppMenuHorizontal />
          </ul>
        )}
      </div>
    </header>
  )
}

export default Header
