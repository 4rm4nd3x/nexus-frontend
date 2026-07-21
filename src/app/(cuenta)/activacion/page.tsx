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
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useQuery } from '@tanstack/react-query'

export default function ActivacionPage() {
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const router = useRouter()
  const searchParams = useSearchParams()

  const codigoActivar = searchParams.get('q') || ''

  const activarCuenta = async () => {
    await delay(1000)
    return await Servicios.patch({
      url: `${Constantes.baseUrl}/usuarios/cuenta/activacion`,
      body: {
        codigo: codigoActivar,
      },
    })
  }

  const { data, error, isLoading } = useQuery({
    queryKey: ['activarCuenta', codigoActivar],
    queryFn: activarCuenta,
    enabled: !!codigoActivar,
  })

  useEffect(() => {
    if (isLoading) {
      mostrarFullScreen()
    } else {
      ocultarFullScreen()
    }
  }, [isLoading, mostrarFullScreen, ocultarFullScreen])

  useEffect(() => {
    imprimir(`codigoActivar`, codigoActivar)
  }, [codigoActivar])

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

  return (
    <>
      <title>{`Activación de cuenta - ${siteName()}`}</title>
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
            {!error && !isLoading && (
              <>
                <Icono fontSize={'large'} color={'success'}>
                  check_circle
                </Icono>
                <Typography variant="h6" fontWeight={600}>
                  Cuenta Activa
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  align="center"
                >
                  {mensaje}
                </Typography>
              </>
            )}
            {error && !isLoading && (
              <>
                <Icono fontSize={'large'} color={'error'}>
                  cancel
                </Icono>
                <Typography variant="h6" fontWeight={600}>
                  Error al activar cuenta
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  align="center"
                >
                  {mensaje}
                </Typography>
              </>
            )}
            {isLoading && (
              <Box>
                <Typography variant="body2">procesando..</Typography>
                <ProgresoLineal mostrar={isLoading} />
              </Box>
            )}
            {!isLoading && (
              <Button
                fullWidth
                variant="contained"
                onClick={() => {
                  redireccionarInicio().finally()
                }}
              >
                Ir al inicio
              </Button>
            )}
          </Stack>
        </Card>
      </Box>
    </>
  )
}
