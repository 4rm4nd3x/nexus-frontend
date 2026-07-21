'use client'

import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Stack,
  CircularProgress,
  alpha,
  useTheme,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import CustomBadge from '@/components/CustomBadge'

interface HealthCheckDetail {
  status: 'up' | 'down'
  [key: string]: any
}

interface HealthResponse {
  overallStatus: 'ok' | 'error' | 'shutting_down'
  checks: Record<string, HealthCheckDetail>
}

const getServiceIcon = (name: string) => {
  const n = name.toLowerCase()
  if (n.includes('database')) return 'database'
  if (n.includes('ciudadanía')) return 'account_circle'
  if (n.includes('firma')) return 'verified_user'
  return 'settings'
}

export default function ServiceHealthMonitor() {
  const { sesionPeticion } = useSession()
  const theme = useTheme()

  const { data, isLoading, isError, refetch } = useQuery<HealthResponse>({
    queryKey: ['service-health'],
    queryFn: async () => {
      return await sesionPeticion({
        url: `${Constantes.baseUrl}/health.services`,
      })
    },
    refetchInterval: 30000, // Refrescar cada 30 segundos
  })

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !data) {
    return (
      <Box sx={{ p: 5, textAlign: 'center' }}>
        <Typography color="error">
          Error al cargar el estado de los servicios.
        </Typography>
        <button onClick={() => refetch()} className="btn btn-primary mt-4">
          Reintentar
        </button>
      </Box>
    )
  }

  return (
    <Box sx={{ mt: 2, mb: 8 }}>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
        Estado de Servicios del Sistema
      </Typography>
      <Typography
        variant="caption"
        sx={{
          mt: 4,
          mb: 2,
          display: 'block',
          color: 'text.secondary',
          textAlign: 'left',
        }}
      >
        Estado global:{' '}
        <strong>
          {data.overallStatus === 'ok' ? 'SALUDABLE' : 'CON PROBLEMAS'}
        </strong>{' '}
        • Última actualización: {new Date().toLocaleTimeString()}
      </Typography>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(data.checks).map(([name, details]) => (
          <Card
            key={name}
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
                    bgcolor:
                      details.status === 'up'
                        ? alpha(theme.palette.success.main, 0.1)
                        : alpha(theme.palette.error.main, 0.1),
                    color:
                      details.status === 'up' ? 'success.main' : 'error.main',
                    display: 'flex',
                  }}
                >
                  <Icono fontSize={32}>{getServiceIcon(name)}</Icono>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {name}
                  </Typography>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mt: 0.5 }}
                  >
                    <CustomBadge
                      variante={details.status === 'up' ? 'success' : 'error'}
                      content={
                        details.status === 'up'
                          ? 'OPERATIVO'
                          : 'FUERA DE SERVICIO'
                      }
                    />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </div>
    </Box>
  )
}
