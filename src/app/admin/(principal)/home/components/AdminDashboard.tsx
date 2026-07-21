'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthProvider'
import DashboardHeader from './DashboardHeader'
import DashboardSummary from './DashboardSummary'
import UserRoleDistribution from './graphs/UserRoleDistribution'
import AccessPoliciesByRole from './graphs/AccessPoliciesByRole'
import UserGrowth from './graphs/UserGrowth'
import ModulesByRole from './graphs/ModulesByRole'
import RecentActivities from './graphs/RecentActivities'
import UserModules from './UserModules'
import ServiceHealthMonitor from './ServiceHealthMonitor'
import { imprimir } from '@/utils/imprimir'
import { Box, Button, Typography, alpha, useTheme } from '@mui/material'
import { titleCase } from '@/utils'
import { useRouter } from 'next/navigation'
import { Icono } from '@/components/Icono'
import { RolEnum } from '@/config/Roles'

export default function AdminDashboard() {
  const { usuario, rolUsuario, permisoAccion } = useAuth()
  const theme = useTheme()
  const router = useRouter()

  const [tab, setTab] = useState<'modules' | 'charts' | 'activity' | 'health'>(
    'modules'
  )

  const [permissions, setPermissions] = useState({
    getUsers: false,
    getPolicies: false,
    getModules: false,
    getActivity: true, // Asumimos acceso a actividades por defecto o podrías validar
  })

  /* ---------------- PERMISOS ---------------- */

  useEffect(() => {
    let cancelado = false
    const fetchPermissions = async () => {
      const [getUsers, getPolicies, getModules] = await Promise.all([
        permisoAccion('/admin/usuarios', 'read'),
        permisoAccion('/admin/politicas', 'read'),
        permisoAccion('/admin/modulos', 'read'),
      ])

      if (!cancelado) {
        const hasAdminPerms = getUsers || getPolicies || getModules
        setPermissions((prev) => ({
          ...prev,
          getUsers,
          getPolicies,
          getModules,
        }))

        if (hasAdminPerms) {
          setTab('charts')
        } else {
          setTab('modules')
        }
      }
    }

    if (usuario) {
      fetchPermissions().catch(imprimir)
    }

    return () => {
      cancelado = true
    }
  }, [usuario, permisoAccion])

  const hasAdminPermission =
    permissions.getUsers || permissions.getPolicies || permissions.getModules
  const esAdministrador = rolUsuario?.nombre === RolEnum.ADMINISTRADOR

  /* ---------------- UI ---------------- */

  return (
    <div className="container mx-auto px-2 sm:px-4 mt-2 sm:mt-6">
      {/* --- HERO WELCOME (SIEMPRE ARRIBA) --- */}
      <Box
        sx={{
          position: 'relative',
          borderRadius: { xs: 4, md: 5 },
          overflow: 'hidden',
          mb: 4,
          background:
            theme.palette.mode === 'dark'
              ? `linear-gradient(135deg, ${theme.palette.grey} 0%, ${theme.palette.primary.dark} 100%)`
              : `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          p: { xs: 3, md: 5 },
          boxShadow:
            theme.palette.mode === 'dark'
              ? `0 15px 35px ${alpha(theme.palette.secondary.main, 0.2)}`
              : `0 15px 35px ${alpha(theme.palette.primary.main, 0.2)}`,
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Typography
            variant="h4"
            fontWeight={900}
            gutterBottom
            sx={{
              fontSize: { xs: '1.5rem', md: '2.2rem' },
              letterSpacing: -0.5,
            }}
          >
            ¡Hola, {titleCase(usuario?.persona.nombres?.toLowerCase() ?? '')}!
          </Typography>
          <Typography
            variant="h6"
            sx={{
              opacity: 0.9,
              fontWeight: 400,
              maxWidth: 600,
              lineHeight: 1.4,
              mb: 2.5,
              fontSize: { xs: '0.9rem', md: '1.1rem' },
            }}
          >
            Bienvenido al sistema. Tienes acceso como{' '}
            <strong>{rolUsuario?.nombre}</strong>.
          </Typography>
          <Button
            variant="contained"
            size="small"
            sx={{
              bgcolor:
                theme.palette.mode === 'dark'
                  ? alpha(theme.palette.primary.dark, 0.9)
                  : 'white',
              color: theme.palette.mode === 'dark' ? '#fff' : 'primary.main',
              fontWeight: 700,
              px: 3,
              py: 1,
              borderRadius: 2,
              '&:hover': {
                bgcolor:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.primary.dark, 0.9)
                    : alpha('#fff', 0.9),
              },
            }}
            onClick={() => router.push('/admin/perfil')}
          >
            Ver Mi Perfil
          </Button>
        </Box>

        <Box
          sx={{
            position: 'absolute',
            right: -10,
            top: -10,
            opacity: 0.1,
            transform: 'rotate(15deg)',
            display: { xs: 'none', md: 'block' },
          }}
        >
          <Icono fontSize={220}>admin_panel_settings</Icono>
        </Box>
      </Box>

      <DashboardSummary />
      {hasAdminPermission && <ServiceHealthMonitor />}

      {/* -------- TABS (SOLO SI TIENE PERMISOS) -------- */}
      <div className="mb-6 border-b border-gray-200 flex gap-4 overflow-x-auto whitespace-nowrap">
        {!hasAdminPermission && (
          <button
            onClick={() => setTab('modules')}
            className={`pb-2 font-semibold transition text-sm sm:text-base
            ${
              tab === 'modules'
                ? 'border-b-2 border-primary text-primary'
                : 'text-gray-500 hover:text-primary'
            }`}
          >
            Mis Módulos
          </button>
        )}

        {hasAdminPermission && (
          <button
            onClick={() => setTab('charts')}
            className={`pb-2 font-semibold transition text-sm sm:text-base
              ${
                tab === 'charts'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500 hover:text-primary'
              }`}
          >
            Gráficos de Sistema
          </button>
        )}

        {hasAdminPermission && (
          <button
            onClick={() => setTab('activity')}
            className={`pb-2 font-semibold transition text-sm sm:text-base
              ${
                tab === 'activity'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500 hover:text-primary'
              }`}
          >
            Actividades Recientes
          </button>
        )}
      </div>

      {/* -------- CONTENIDO -------- */}

      {tab === 'modules' && !hasAdminPermission && <UserModules />}

      {tab === 'charts' && hasAdminPermission && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {permissions.getUsers && <UserRoleDistribution />}
          {permissions.getPolicies && <AccessPoliciesByRole />}
          {permissions.getUsers && <UserGrowth />}
          {permissions.getModules && <ModulesByRole />}
        </div>
      )}

      {tab === 'activity' && hasAdminPermission && <RecentActivities />}
    </div>
  )
}
