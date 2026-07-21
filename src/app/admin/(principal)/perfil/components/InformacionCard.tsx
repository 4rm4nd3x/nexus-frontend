import { useState, useEffect, useMemo } from 'react'
import { formatoFecha } from '@/utils/fechas'
import { UsuarioType } from '@/app/login/types/loginTypes'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'

// Hook personalizado para detectar mobile
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768) // Equivalente a 'sm' de MUI
    }

    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)

    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  return isMobile
}

interface InformacionCardProps {
  usuario: UsuarioType | null
}

interface InfoItem {
  icon: string
  label: string
  value: string | undefined
  tooltip?: string
}

export const InformacionCard = ({ usuario }: InformacionCardProps) => {
  const isMobile = useIsMobile()
  const { setRolUsuario, rolUsuario } = useAuth()
  const [loadingRol, setLoadingRol] = useState<string | null>(null)

  const activeRole = rolUsuario || usuario?.roles[0]

  /* ---------------- INFO ---------------- */

  const infoItems: InfoItem[] = [
    {
      icon: 'person',
      label: 'Usuario',
      value: usuario?.usuario,
    },
    {
      icon: 'badge',
      label: 'Documento',
      value: `${usuario?.persona.tipoDocumento} ${usuario?.persona.nroDocumento}`,
    },
    {
      icon: 'cake',
      label: 'Nacimiento',
      value: usuario?.persona.fechaNacimiento
        ? formatoFecha(usuario.persona.fechaNacimiento, 'DD/MM/YYYY')
        : 'No disponible',
    },
    {
      icon: 'email',
      label: 'Correo',
      value: usuario?.correoElectronico || 'No disponible',
    },
    {
      icon: 'phone',
      label: 'Teléfono',
      value: usuario?.persona.telefono || 'No disponible',
    },
  ]

  /* ---------------- ROLES ---------------- */

  const handleRolChange = async (idRol: string, idEmpresa?: string) => {
    const roleKey = `${idRol}-${idEmpresa || ''}`
    try {
      setLoadingRol(roleKey)
      await setRolUsuario({ idRol, idEmpresa })
    } finally {
      setLoadingRol(null)
    }
  }

  const rolesByCompany = useMemo(() => {
    const groups: {
      [empresaNombre: string]: NonNullable<typeof usuario>['roles']
    } = {}
    if (!usuario?.roles) return groups

    usuario.roles.forEach((role) => {
      const empresaKey = role.empresa || 'Sin Empresa'
      if (!groups[empresaKey]) {
        groups[empresaKey] = []
      }
      groups[empresaKey].push(role)
    })
    return groups
  }, [usuario?.roles])

  /* ---------------- UI ---------------- */

  return (
    <div className="panel">
      {/* HEADER */}
      <div className="mb-5">
        <h5 className="text-lg font-semibold dark:text-white-light">
          Información del Usuario
        </h5>
        <p className="text-sm text-white-dark">
          Datos personales y accesos asignados
        </p>
      </div>

      {/* DATOS */}
      <div className="space-y-1">
        {infoItems.map((item, index) => {
          return (
            <div
              key={index}
              className="flex items-center p-3 rounded-md transition hover:bg-gray-100 dark:hover:bg-[#1b2e4b]"
            >
              <div className="mr-4">
                <div className="grid h-9 w-9 place-content-center rounded-md bg-primary-light text-primary dark:bg-primary dark:text-primary-light">
                  <Icono>{item.icon}</Icono>
                </div>
              </div>

              <div className="flex-1">
                <div className="text-xs text-white-dark">{item.label}</div>
                <div className="text-sm font-medium">{item.value}</div>
              </div>
            </div>
          )
        })}
      </div>

      <hr className="my-6 border-gray-200 dark:border-gray-700" />

      {/* ROLES */}
      <div className="mb-4">
        <h6 className="text-sm font-semibold dark:text-white-light">
          Roles asignados
        </h6>
      </div>

      <div className="space-y-4 mb-6">
        {Object.entries(rolesByCompany).map(([empresaNombre, companyRoles]) => (
          <div
            key={empresaNombre}
            className="p-3 border rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/10"
          >
            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Icono className="text-sm">business</Icono>
              {empresaNombre}
            </div>
            <div className="flex flex-wrap gap-2">
              {companyRoles.map((role) => {
                const isActive =
                  role.idRol == rolUsuario?.idRol &&
                  role.idEmpresa == rolUsuario?.idEmpresa
                const roleKey = `${role.idRol}-${role.idEmpresa || ''}`
                const isLoading = loadingRol === roleKey

                return (
                  <span
                    key={roleKey}
                    onClick={() => handleRolChange(role.idRol, role.idEmpresa)}
                    className={`
                      px-3 py-1.5 text-xs font-medium rounded-full cursor-pointer transition-all duration-200 flex items-center gap-1.5
                      ${
                        isActive
                          ? 'bg-primary text-white shadow-sm'
                          : 'bg-primary/10 text-primary hover:bg-primary/20'
                      }
                      ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}
                      ${!!loadingRol ? 'pointer-events-none' : ''}
                    `}
                  >
                    {role.aplicacion && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'}`}
                      >
                        {role.aplicacion}
                      </span>
                    )}
                    <span>{role.nombre}</span>
                  </span>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* MODULOS */}
      {!isMobile && activeRole?.modulos && (
        <>
          <hr className="mb-6 border-gray-200 dark:border-gray-700" />

          <div className="mb-4">
            <h6 className="text-sm font-semibold dark:text-white-light">
              Módulos accesibles
            </h6>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {activeRole.modulos.map((modulo, index) => {
              return (
                <div key={index}>
                  <div className="panel hover:-translate-y-1 transition-all duration-200">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-content-center rounded-md bg-info-light text-info dark:bg-info dark:text-info-light">
                        <Icono>{modulo.icon || 'folder'}</Icono>
                      </div>

                      <div>
                        <p className="font-medium">{modulo.label}</p>
                        <p className="text-xs text-white-dark">
                          {modulo.subModulo.length} submódulo
                          {modulo.subModulo.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
