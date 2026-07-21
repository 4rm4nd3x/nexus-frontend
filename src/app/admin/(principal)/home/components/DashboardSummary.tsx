import React, { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Grid from '@mui/material/Grid2'
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  alpha,
  useTheme,
} from '@mui/material'

import { useAuth } from '@/context/AuthProvider'
import { useSession } from '@/hooks/useSession'
import {
  ModulosResponse,
  RolesResponse,
  UsuariosResponse,
} from '@/app/admin/(principal)/home/types'
import { Constantes } from '@/config/Constantes'
import { Icono } from '@/components/Icono'
import CustomBadge from '@/components/CustomBadge'

export default function DashboardSummary() {
  const { usuario, permisoAccion, getRolUsuario } = useAuth()
  const { sesionPeticion } = useSession()

  const [permissions, setPermissions] = useState({
    usuarios: false,
    roles: false,
    modulos: false,
  })

  /* ---------------- PERMISOS ---------------- */

  useEffect(() => {
    const checkPermissions = async () => {
      const [usuarios, roles, modulos] = await Promise.all([
        permisoAccion('/admin/usuarios', 'read'),
        permisoAccion('/admin/roles', 'read'),
        permisoAccion('/admin/modulos', 'read'),
      ])

      setPermissions({ usuarios, roles, modulos })
    }

    if (usuario) checkPermissions()
  }, [usuario, permisoAccion])

  /* ---------------- DATA ---------------- */

  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users'],
    queryFn: () =>
      sesionPeticion<UsuariosResponse>({
        url: `${Constantes.baseUrl}/usuarios`,
        method: 'get',
        params: { pagina: 1, limite: 10 },
      }),
    enabled: !!usuario && permissions.usuarios,
  })

  const { data: rolesData, isLoading: isLoadingRoles } = useQuery({
    queryKey: ['roles'],
    queryFn: () =>
      sesionPeticion<RolesResponse>({
        url: `${Constantes.baseUrl}/autorizacion/roles/todos`,
        method: 'get',
        params: { pagina: 1, limite: 10 },
      }),
    enabled: !!usuario && permissions.roles,
  })

  const { data: modulesData, isLoading: isLoadingModules } = useQuery({
    queryKey: ['modules', getRolUsuario()?.idRol, getRolUsuario()?.rol],
    queryFn: () =>
      sesionPeticion<ModulosResponse>({
        url: `${Constantes.baseUrl}/autorizacion/modulos/usuario`,
        method: 'get',
      }),
    enabled: !!usuario && permissions.modulos && !!getRolUsuario()?.idRol,
  })

  const theme = useTheme()

  /* ---------------- UI ---------------- */

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {permissions.usuarios && (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: 'none',
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                boxShadow: `0 8px 24px ${alpha(
                  theme.palette.primary.main,
                  0.08
                )}`,
                borderColor: alpha(theme.palette.primary.main, 0.2),
              },
              transition: 'all 0.3s ease',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    display: 'flex',
                  }}
                >
                  <Icono fontSize={32}>groups</Icono>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    Total de Usuarios
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mt: 0.5 }}
                  >
                    <CustomBadge
                      variante="primary"
                      content={isLoadingUsers ? '...' : (usersData?.datos.total ?? 'N/A')}
                    />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      )}

      {permissions.roles && (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: 'none',
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                boxShadow: `0 8px 24px ${alpha(
                  theme.palette.success.main,
                  0.08
                )}`,
                borderColor: alpha(theme.palette.success.main, 0.2),
              },
              transition: 'all 0.3s ease',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    color: 'success.main',
                    display: 'flex',
                  }}
                >
                  <Icono fontSize={32}>verified_user</Icono>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    Total de Roles
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mt: 0.5 }}
                  >
                    <CustomBadge
                      variante="success"
                      content={isLoadingRoles ? '...' : (rolesData?.datos?.total ?? 'N/A')}
                    />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      )}

      {permissions.modulos && (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card
            sx={{
              borderRadius: 4,
              boxShadow: 'none',
              border: `1px solid ${theme.palette.divider}`,
              '&:hover': {
                boxShadow: `0 8px 24px ${alpha(
                  theme.palette.error.main,
                  0.08
                )}`,
                borderColor: alpha(theme.palette.error.main, 0.2),
              },
              transition: 'all 0.3s ease',
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.error.main, 0.1),
                    color: 'error.main',
                    display: 'flex',
                  }}
                >
                  <Icono fontSize={32}>widgets</Icono>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    Total de Módulos
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mt: 0.5 }}
                  >
                    <CustomBadge
                      variante="error"
                      content={
                        isLoadingModules
                          ? '...'
                          : Array.isArray(modulesData?.datos)
                            ? modulesData.datos.length
                            : Array.isArray(modulesData?.datos?.filas)
                              ? modulesData.datos.filas.length
                              : (modulesData?.datos?.total ?? 'N/A')
                      }
                    />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      )}
    </Grid>
  )
}
