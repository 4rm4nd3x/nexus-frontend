'use client'

import { useEffect, useRef, useState } from 'react'
import LoginContainer from '@/app/login/ui/LoginContainer'
import LoginCoverVristo from '@/app/login/ui/LoginCoverVristo'
import { Constantes, CatalogoErrores } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { useAlerts } from '@/hooks'
import { useFullScreenLoading } from '@/context/FullScreenLoadingProvider'
import { delay, InterpreteMensajes } from '@/utils'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { Servicios } from '@/services'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'

export default function LoginPage() {
  const { Alerta } = useAlerts()
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const { ingresarConCodigo } = useAuth()
  const searchParams = useSearchParams()
  const procesadoRef = useRef(false)
  const [verificandoCodigo, setVerificandoCodigo] = useState(
    !!searchParams.get('codigo')
  )

  const obtenerEstado = async () => {
    await delay(800)

    const respuesta = await Servicios.get({
      url: `${Constantes.baseUrl}/estado`,
      body: {},
      headers: {
        accept: 'application/json',
      },
    })

    imprimir('Estado backend OK', respuesta)
    return respuesta
  }

  const { isLoading, error } = useQuery({
    queryKey: ['estado'],
    queryFn: obtenerEstado,
    retry: false,
  })

  useEffect(() => {
    if (isLoading) {
      mostrarFullScreen()
    } else if (!verificandoCodigo) {
      ocultarFullScreen()
    }
  }, [isLoading, verificandoCodigo, mostrarFullScreen, ocultarFullScreen])

  useEffect(() => {
    if (error) {
      imprimir('Error estado', error)
      Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
    }
  }, [error, Alerta])

  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam && !procesadoRef.current) {
      procesadoRef.current = true
      const mensaje = CatalogoErrores[errorParam] || `Error: ${errorParam}`
      Alerta({
        mensaje,
        variant: 'error',
      })
    }
  }, [searchParams, Alerta])

  useEffect(() => {
    const codigoParam = searchParams.get('codigo')
    if (codigoParam && !procesadoRef.current) {
      procesadoRef.current = true
      setVerificandoCodigo(true)
      mostrarFullScreen('Verificando código...')
      ingresarConCodigo(codigoParam)
        .catch(imprimir)
        .finally(() => {
          setVerificandoCodigo(false)
          ocultarFullScreen()
        })
    }
  }, [searchParams, ingresarConCodigo, mostrarFullScreen, ocultarFullScreen])

  if (verificandoCodigo) {
    return <FullScreenLoading mensaje="Verificando código..." opaco />
  }

  return (
    <LoginCoverVristo>
      <LoginContainer />
    </LoginCoverVristo>
  )
}
