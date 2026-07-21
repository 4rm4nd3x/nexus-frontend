'use client'
import { useEffect } from 'react'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { useRouter, useSearchParams } from 'next/navigation'
import { imprimir } from '@/utils/imprimir'
import { delay, InterpreteMensajes, siteName } from '@/utils'
import { Servicios } from '@/services'
import { Constantes } from '@/config/Constantes'
import { Box, Card, Typography, Stack, Button } from '@mui/material'
import { Icono } from '@/components/Icono'
import { useQuery } from '@tanstack/react-query'

export default function DesbloqueoPage() {
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const router = useRouter()
  const searchParams = useSearchParams()

  const codigoDesbloqueo = searchParams.get('q') || ''

  const desbloquearCuenta = async () => {
    await delay(1000)
    return await Servicios.get({
      url: `${Constantes.baseUrl}/usuarios/cuenta/desbloqueo`,
      params: {
        id: codigoDesbloqueo,
      },
    })
  }

  const { data, error, isLoading } = useQuery({
    queryKey: ['desbloquearCuenta', codigoDesbloqueo],
    queryFn: desbloquearCuenta,
    enabled: !!codigoDesbloqueo,
    retry: false,
  })

  useEffect(() => {
    if (error) {
      router.replace('/login')
    }
  }, [error, router])

  useEffect(() => {
    if (isLoading) {
      mostrarFullScreen()
    } else {
      ocultarFullScreen()
    }
  }, [isLoading, mostrarFullScreen, ocultarFullScreen])

  useEffect(() => {
    imprimir(`codigoDesbloqueo`, codigoDesbloqueo)
  }, [codigoDesbloqueo])

  const redireccionarInicio = async () => {
    mostrarFullScreen()
    await delay(1000)
    router.replace('/login')
    ocultarFullScreen()
  }

  const mensaje = error
    ? InterpreteMensajes(error)
    : data
      ? InterpreteMensajes(data)
      : ''

  if (isLoading) {
    return null
  }

  return (
    <>
      <title>{`Desbloqueo tu cuenta - ${siteName()}`}</title>
      <Box
        sx={{
          mt: 6,
          minHeight: '80vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Card
          variant="outlined"
          sx={{ maxWidth: 450, width: '100%', p: 4, borderRadius: 2 }}
        >
          <Stack alignItems="center" spacing={3}>
            <Icono fontSize={'large'}> lock_open</Icono>
            <Typography variant="h6" fontWeight={600}>
              {error ? 'Error al desbloquear cuenta' : 'Cuenta desbloqueada'}
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              {mensaje}
            </Typography>
            <Button
              fullWidth
              variant="contained"
              onClick={() => {
                redireccionarInicio().finally()
              }}
            >
              Ir al inicio
            </Button>
          </Stack>
        </Card>
      </Box>
    </>
  )
}
