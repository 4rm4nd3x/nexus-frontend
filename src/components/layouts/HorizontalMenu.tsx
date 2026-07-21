'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import IconCaretDown from '@/components/Icon/IconCaretDown'
import { Icono } from '@/components/Icono'
import { useState } from 'react'

const AppMenuHorizontal = () => {
  const { rolUsuario } = useAuth()
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState<string>('')

  const modulos = rolUsuario?.modulos || []

  return (
    <>
      {modulos.map((modulo: any) => {
        return (
          <li key={modulo.id} className="menu nav-item relative">
            {/* BOTON PRINCIPAL */}
            <button
              type="button"
              className={`nav-link ${openMenu === modulo.id ? 'active' : ''}`}
              onClick={() =>
                setOpenMenu(openMenu === modulo.id ? '' : modulo.id)
              }
            >
              <div className="flex items-center">
                <Icono className="shrink-0">
                  {modulo.propiedades?.icono || 'folder'}
                </Icono>
                <span className="px-1">{modulo.label}</span>
              </div>

              <div className="right_arrow">
                <IconCaretDown />
              </div>
            </button>

            {/* SUBMENU */}
            <ul
              className={`sub-menu ${
                openMenu === modulo.id ? 'block' : 'hidden'
              }`}
            >
              {modulo.subModulo.map((sub: any) => {
                return (
                  <li key={sub.id}>
                    <Link
                      href={sub.url}
                      className={pathname === sub.url ? 'active' : ''}
                    >
                      <div className="flex items-center">
                        <Icono className="shrink-0">
                          {sub.propiedades?.icono || 'link'}
                        </Icono>
                        <span className="ltr:pl-3 rtl:pr-3">{sub.label}</span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </li>
        )
      })}
    </>
  )
}

export default AppMenuHorizontal
