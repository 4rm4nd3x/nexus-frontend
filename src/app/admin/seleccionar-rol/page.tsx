'use client'

import React, { useState } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { RoleType } from '@/app/login/types/loginTypes'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Container,
  Chip,
  CircularProgress,
  useTheme,
  alpha,
  Stack,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import BlankLayout from '@/components/layouts/BlankLayout'
import { titleCase } from '@/utils'

export default function SeleccionarRolPage() {
  const { usuario, setRolUsuario } = useAuth()
  const roles = usuario?.roles || []
  const [selectingRoleId, setSelectingRoleId] = useState<string | null>(null)

  const handleRoleSelect = async (rol: RoleType) => {
    const uniqueId = `${rol.idRol}-${rol.idEmpresa || ''}`
    setSelectingRoleId(uniqueId)
    try {
      await setRolUsuario({ idRol: rol.idRol, idEmpresa: rol.idEmpresa })
    } catch (error) {
      setSelectingRoleId(null)
    }
  }

  const getRoleIcon = (nombre: string) => {
    const n = nombre.toLowerCase()
    if (n.includes('admin')) return 'admin_panel_settings'
    if (n.includes('opera') || n.includes('tecnic')) return 'engineering'
    if (n.includes('consult') || n.includes('auditor')) return 'insights'
    if (n.includes('supervi')) return 'supervisor_account'
    return 'person'
  }

  const getRoleColor = (nombre: string): 'primary' | 'success' | 'warning' | 'error' => {
    const n = nombre.toLowerCase()
    if (n.includes('admin')) return 'error'
    if (n.includes('opera') || n.includes('tecnic')) return 'warning'
    if (n.includes('supervi')) return 'success'
    return 'primary'
  }

  const theme = useTheme()

  return (
    <BlankLayout>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 6,
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? '#060818' : '#fafafa',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Box
              sx={{
                display: 'inline-flex',
                p: 2,
                borderRadius: '50%',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main',
                mb: 2,
              }}
            >
              <Icono fontSize="large" sx={{ fontSize: 40 }}>
                vpn_key
              </Icono>
            </Box>
            <Typography variant="h4" fontWeight="800" sx={{ letterSpacing: -0.5, mb: 1 }}>
              Seleccionar Rol y Empresa
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxW: 600, mx: 'auto' }}>
              ¡Hola, <strong>{titleCase(usuario?.persona?.nombres?.toLowerCase() ?? '')}</strong>! Por favor selecciona el rol y la empresa con la que deseas trabajar hoy.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: roles.length === 1 ? '1fr' : 'repeat(2, 1fr)',
                md: roles.length === 1 ? '1fr' : roles.length === 2 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
              },
              gap: 3,
              justifyContent: 'center',
              alignItems: 'stretch',
              maxWidth: roles.length === 1 ? 380 : roles.length === 2 ? 760 : 'none',
              mx: 'auto',
              mb: 5,
            }}
          >
            {roles.map((rol: RoleType) => {
              const uniqueId = `${rol.idRol}-${rol.idEmpresa || ''}`
              const isSelecting = selectingRoleId === uniqueId
              const isDisabled = selectingRoleId !== null && !isSelecting
              const roleColor = getRoleColor(rol.nombre)

              return (
                <Card
                  key={uniqueId}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    opacity: isDisabled ? 0.6 : 1,
                    transition: 'all 0.3s ease',
                    borderRadius: 4,
                    border: '1px solid',
                    borderColor: isSelecting ? `${roleColor}.main` : 'divider',
                    boxShadow: 'none',
                    '&:hover': isDisabled
                      ? {}
                      : {
                          transform: 'translateY(-6px)',
                          boxShadow: `0 12px 28px ${alpha(theme.palette[roleColor].main, 0.12)}`,
                          borderColor: `${roleColor}.main`,
                        },
                  }}
                  onClick={() => !isDisabled && handleRoleSelect(rol)}
                >
                  <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', flexGrow: 1 }}>
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 3,
                        backgroundColor: alpha(theme.palette[roleColor].main, 0.1),
                        color: `${roleColor}.main`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mb: 2.5,
                      }}
                    >
                      <Icono sx={{ fontSize: 32 }}>{getRoleIcon(rol.nombre)}</Icono>
                    </Box>

                    <Typography variant="h6" align="center" fontWeight="800" sx={{ mb: 1 }}>
                      {rol.nombre}
                    </Typography>

                    {rol.empresa && (
                      <Box
                        sx={{
                          mb: 2,
                          px: 2,
                          py: 0.75,
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: (theme) => alpha(theme.palette[roleColor].main, 0.3),
                          bgcolor: (theme) => alpha(theme.palette[roleColor].main, 0.05),
                          color: `${roleColor}.main`,
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textAlign: 'center',
                          lineHeight: 1.4,
                          width: '100%',
                          wordBreak: 'break-word',
                        }}
                      >
                        {rol.empresa}
                      </Box>
                    )}

                    <Typography
                      variant="body2"
                      align="center"
                      color="text.secondary"
                      sx={{ mb: 3, flexGrow: 1 }}
                    >
                      {rol.descripcion || 'Sin descripción disponible para este rol.'}
                    </Typography>

                    <Button
                      variant={isSelecting ? 'contained' : 'outlined'}
                      color={roleColor}
                      fullWidth
                      disabled={isDisabled}
                      sx={{
                        borderRadius: 2.5,
                        py: 1,
                        fontWeight: 700,
                        transition: 'all 0.2s',
                      }}
                    >
                      {isSelecting ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        'Seleccionar'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </Box>

          {/* Mensajes de ayuda / Notas informativas */}
          <Box
            sx={{
              mt: 4,
              p: 3,
              borderRadius: 4,
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? alpha(theme.palette.info.main, 0.05)
                  : alpha(theme.palette.info.main, 0.03),
              border: '1px solid',
              borderColor: alpha(theme.palette.info.main, 0.2),
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Box sx={{ color: 'info.main', display: 'flex', mt: 0.5 }}>
                <Icono fontSize="medium">info</Icono>
              </Box>
              <Box>
                <Typography variant="subtitle2" fontWeight="700" color="info.main" sx={{ mb: 0.5 }}>
                  Guía de Acceso Rápido
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.5 }}>
                  Tu cuenta posee múltiples accesos autorizados. Cada combinación de rol y empresa define los módulos y permisos habilitados para operar en la plataforma.
                </Typography>
                <Typography variant="caption" display="block" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  💡 <strong>Tip:</strong> Puedes cambiar tu rol activo en cualquier momento sin cerrar sesión haciendo clic en tu foto de perfil en el menú superior.
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Container>
      </Box>
    </BlankLayout>
  )
}
