'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardActionArea,
  CardContent,
  Stack,
  alpha,
  useTheme,
} from '@mui/material'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'

export default function UserModules() {
  const { usuario, rolUsuario } = useAuth()
  const router = useRouter()
  const theme = useTheme()

  const rolSeleccionado = usuario?.roles.find(
    (itemRol) => itemRol.idRol === usuario?.idRol
  )

  const modulos = rolSeleccionado?.modulos ?? []

  if (modulos.length === 0) {
    return (
      <Box
        sx={{
          p: 8,
          textAlign: 'center',
          bgcolor: alpha(theme.palette.background.paper, 0.5),
          border: `1px dashed ${theme.palette.divider}`,
          borderRadius: 4,
          mt: 4,
        }}
      >
        <Icono fontSize={64} color="disabled" sx={{ mb: 2 }}>
          sentiment_dissatisfied
        </Icono>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Sin acceso a módulos
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ maxWidth: 400, mx: 'auto' }}
        >
          Actualmente no tienes módulos asignados a tu cuenta. Por favor,
          solicita los permisos necesarios a soporte técnico.
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ pb: 8 }}>
      {/* --- MODULES LIST --- */}
      <Stack spacing={6}>
        {modulos.map((modulo) => (
          <Box key={modulo.id}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ mb: 3 }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icono fontSize="medium">
                  {modulo.propiedades?.icono || 'apps'}
                </Icono>
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="text.primary"
                  sx={{ letterSpacing: -0.5, textTransform: 'uppercase' }}
                >
                  {modulo.label}
                </Typography>
              </Box>
            </Stack>

            <Grid container spacing={3}>
              {(modulo.subModulo || []).map((sub) => (
                <Grid item xs={12} sm={6} md={4} key={sub.id}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: 4,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      bgcolor: theme.palette.background.paper,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: `0 20px 40px -12px ${alpha(theme.palette.primary.main, 0.12)}`,
                        borderColor: theme.palette.primary.main,
                        '& .icon-box': {
                          bgcolor: 'primary.main',
                          color: 'white',
                          transform: 'scale(1.1)',
                        },
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => router.push(sub.url)}
                      sx={{ height: '100%' }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack spacing={2}>
                          <Box
                            className="icon-box"
                            sx={{
                              width: 48,
                              height: 48,
                              borderRadius: 3,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: alpha(theme.palette.primary.main, 0.06),
                              color: 'primary.main',
                              transition: 'all 0.3s ease',
                            }}
                          >
                            <Icono fontSize="medium">
                              {sub.propiedades?.icono || 'chevron_right'}
                            </Icono>
                          </Box>

                          <Box>
                            <Typography
                              variant="subtitle1"
                              fontWeight={700}
                              sx={{ mb: 0.5, lineHeight: 1.2 }}
                            >
                              {sub.label}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                fontSize: '0.8rem',
                                lineHeight: 1.4,
                              }}
                            >
                              {sub.propiedades?.descripcion ||
                                `Accede a la gestión de ${sub.label.toLowerCase()}.`}
                            </Typography>
                          </Box>

                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={0.5}
                            color="primary.main"
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 700,
                                textTransform: 'uppercase',
                              }}
                            >
                              Ingresar
                            </Typography>
                            <Icono sx={{ fontSize: 14 }}>arrow_forward</Icono>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        ))}
      </Stack>

      {/* --- HELP FOOTER --- */}
      <Box
        sx={{
          mt: 8,
          p: 3,
          borderRadius: 3,
          bgcolor: alpha(theme.palette.secondary.main, 0.03),
          textAlign: 'center',
          border: `1px solid ${alpha(theme.palette.secondary.main, 0.08)}`,
        }}
      >
        <Typography variant="body2" color="text.secondary" fontSize="0.8rem">
          ¿Necesitas ayuda con algún módulo? Revisa la{' '}
          <Typography
            component="span"
            variant="body2"
            color="primary.main"
            fontWeight={700}
            sx={{ cursor: 'pointer', fontSize: '0.8rem' }}
          >
            documentación del sistema
          </Typography>{' '}
          o contacta a soporte técnico.
        </Typography>
      </Box>
    </Box>
  )
}
