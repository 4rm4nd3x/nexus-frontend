'use client'
import React, { useCallback, useState, useEffect, useRef } from 'react'
import {
  useMediaQuery,
  useTheme,
  Button, // Keep for AlertDialog
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import IconUser from '@/components/Icon/IconUser'
import { NavbarLogo } from './NavbarUser/NavbarLogo'
import { NavbarMenuButton } from './NavbarUser/NavbarMenuButton'
import { UserMenuItems } from './NavbarUser/UserMenuItems'
import { AlertDialog } from '../modales/AlertDialog'
import { useSession } from '@/hooks'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { AppBoxDropdown } from './NavbarUser/AppBoxDropdown'
import { Constantes } from '@/config/Constantes'
import Image from 'next/image'

export const NavbarUser: React.FC = () => {
  const { usuario, rolUsuario } = useAuth()
  const router = useRouter()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)

  const [mostrarAlertaCerrarSesion, setMostrarAlertaCerrarSesion] =
    useState(false)
  const { cerrarSesion } = useSession()

  const cerrarMenu = useCallback(() => setIsUserMenuOpen(false), [])

  const desplegarMenu = useCallback(() => {
    setIsUserMenuOpen((prev) => !prev)
  }, [])

  const cerrarMenuSesion = useCallback(async () => {
    cerrarMenu()
    await cerrarSesion()
  }, [cerrarMenu, cerrarSesion])

  const accionMostrarAlertaCerrarSesion = useCallback(() => {
    cerrarMenu()
    setMostrarAlertaCerrarSesion(true)
  }, [cerrarMenu])

  // Click outside listener for UserMenu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      {/* Alert Dialog using MUI for now - consider migrating to modal */}
      <AlertDialog
        isOpen={mostrarAlertaCerrarSesion}
        titulo={'Alerta'}
        texto={`¿Está seguro de cerrar sesión?`}
      >
        <Button
          variant={'outlined'}
          onClick={() => setMostrarAlertaCerrarSesion(false)}
        >
          Cancelar
        </Button>
        <Button
          variant={'contained'}
          onClick={async () => {
            setMostrarAlertaCerrarSesion(false)
            await cerrarMenuSesion()
          }}
        >
          Aceptar
        </Button>
      </AlertDialog>

      {/* Main Header */}
      <header
        className={`z-40 fixed top-0 left-0 right-0 bg-white dark:bg-[#0e1726] shadow-s transition-all duration-300`}
      >
        <div className="flex items-center justify-between px-5 py-2.5">
          <div className="flex items-center">
            <NavbarMenuButton />
            <NavbarLogo />
          </div>

          <div className="flex items-center gap-2">
            <ThemeSwitcherButton />
            <AppBoxDropdown />

            {/* User Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={desplegarMenu}
                className="flex items-center rounded-full overflow-hidden border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none transition-all p-1"
              >
                <div className="w-[30px] h-[30px] rounded-full overflow-hidden bg-secondary relative">
                  {usuario?.urlFoto ? (
                    <Image
                      src={
                        usuario.urlFoto.startsWith('blob:')
                          ? usuario.urlFoto
                          : `${Constantes.baseUrl}/usuarios/${usuario.id}/foto`
                      }
                      alt={'Foto de perfil'}
                      fill
                      sizes="100vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full text-white">
                      <IconUser className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 z-50">
                  <UserMenuItems
                    cerrarMenu={cerrarMenu}
                    accionMostrarAlertaCerrarSesion={
                      accionMostrarAlertaCerrarSesion
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
