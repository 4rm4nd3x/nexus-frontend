'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Box } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { Icono } from '@/components/Icono'
import IconX from '@/components/Icon/IconX'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import FormInput from '@/components/form/FormInput'
import FormTextarea from '@/components/form/FormTextarea'
import { ClienteApiType } from '../types/ClienteApiType'

type Props = {
  isOpen: boolean
  cliente?: ClienteApiType | null
  onClose: () => void
  onSuccess: () => void
}

const formSchema = z.object({
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  descripcion: z.string().optional(),
  tokenIndefinido: z.boolean(),
  tokenExpiracionFecha: z.string().optional(),
  tokenExpiracionHora: z.string().optional(),
  consumoHabilitado: z.boolean(),
})

type FormValues = z.infer<typeof formSchema>

export function ModalClienteApi({
  isOpen,
  cliente,
  onClose,
  onSuccess,
}: Props) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState(false)
  const [rutasPermitidas, setRutasPermitidas] = useState<string[]>([])
  const [nuevaRuta, setNuevaRuta] = useState('')

  const {
    handleSubmit,
    register,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
      tokenIndefinido: true,
      tokenExpiracionFecha: '',
      tokenExpiracionHora: '',
      consumoHabilitado: true,
    },
  })

  const tokenIndefinido = watch('tokenIndefinido')

  useEffect(() => {
    if (isOpen) {
      const indefinido = !cliente?.tokenExpiracion
      let fecha = ''
      let hora = ''
      if (cliente?.tokenExpiracion) {
        const exp = new Date(cliente.tokenExpiracion)
        fecha = exp.toISOString().slice(0, 10)
        hora = exp.toISOString().slice(11, 16)
      }
      reset({
        nombre: cliente?.nombre || '',
        descripcion: cliente?.descripcion || '',
        tokenIndefinido: indefinido,
        tokenExpiracionFecha: fecha,
        tokenExpiracionHora: hora,
        consumoHabilitado: cliente?.consumoHabilitado ?? true,
      })
      setRutasPermitidas(cliente?.rutasPermitidas || [])
      setNuevaRuta('')
    }
  }, [cliente, isOpen, reset])

  const agregarRuta = () => {
    if (nuevaRuta.trim() && !rutasPermitidas.includes(nuevaRuta.trim())) {
      setRutasPermitidas([...rutasPermitidas, nuevaRuta.trim()])
      setNuevaRuta('')
    }
  }

  const eliminarRuta = (ruta: string) => {
    setRutasPermitidas(rutasPermitidas.filter((r) => r !== ruta))
  }

  const onSubmit = async (values: FormValues) => {
    if (loading) return

    try {
      setLoading(true)

      const payload: any = {
        nombre: values.nombre,
        descripcion: values.descripcion || undefined,
        consumoHabilitado: values.consumoHabilitado,
        rutasPermitidas: rutasPermitidas.length > 0 ? rutasPermitidas : undefined,
      }

      if (!values.tokenIndefinido && values.tokenExpiracionFecha) {
        const hora = values.tokenExpiracionHora || '23:59'
        payload.tokenExpiracion = new Date(
          `${values.tokenExpiracionFecha}T${hora}:00`
        ).toISOString()
      } else {
        payload.tokenExpiracion = null
      }

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/clientes-api${
          cliente ? `/${cliente.id}` : ''
        }`,
        method: cliente ? 'patch' : 'post',
        body: payload,
      })

      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      onSuccess()
      onClose()
    } catch (error) {
      imprimir('Error cliente API', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-black w-full max-w-2xl rounded-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-5 py-4 border-b dark:border-gray-700 flex-shrink-0">
          <div>
            <h2 className="font-bold text-lg">
              {cliente ? 'Editar Cliente API' : 'Nuevo Cliente API'}
            </h2>
            <p className="text-sm text-gray-500">
              {cliente
                ? 'Modifique la información del cliente API'
                : 'Complete la información del nuevo cliente API'}
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={loading}>
            <IconX />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <Box
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              overflowY: 'auto',
              flex: 1,
            }}
          >
            {/* Banner de Ayuda */}
            <Box
              sx={{
                bgcolor: 'rgb(243, 244, 246)',
                p: 2,
                borderRadius: 1.5,
                border: '1px solid rgb(229, 231, 235)',
                color: 'rgb(55, 65, 81)',
                display: 'flex',
                gap: 1.5,
                alignItems: 'flex-start',
              }}
              className="dark:bg-[#1b2e4b] dark:border-gray-700 dark:text-gray-300"
            >
              <Icono className="text-gray-500 mt-0.5">info</Icono>
              <Box sx={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                <strong>Ayuda para la configuración:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-1 text-gray-600 dark:text-gray-400">
                  <li>
                    <strong>Token indefinido:</strong> El token no tendrá fecha
                    de expiración. Si se desactiva, deberá indicar fecha y hora
                    de expiración.
                  </li>
                  <li>
                    <strong>Rutas permitidas:</strong> Si se dejan vacías, el
                    cliente podrá acceder a todas las rutas de la API.
                  </li>
                  <li>
                    <strong>Consumo habilitado:</strong> Controla si el cliente
                    puede realizar peticiones a la API.
                  </li>
                </ul>
              </Box>
            </Box>

            {/* Dos Columnas */}
            <Box
              sx={{
                display: 'flex',
                gap: 3,
                flexDirection: { xs: 'column', md: 'row' },
              }}
            >
              {/* Columna Izquierda */}
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                }}
              >
                <Box>
                  <FormInput
                    label="Nombre"
                    name="nombre"
                    register={register}
                    error={errors.nombre?.message}
                    disabled={loading}
                    placeholder="Ingrese el nombre del cliente"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Nombre descriptivo para identificar al cliente API.
                  </p>
                </Box>

                <Box>
                  <FormTextarea
                    label="Descripción"
                    name="descripcion"
                    register={register}
                    error={errors.descripcion?.message}
                    disabled={loading}
                    rows={2}
                    placeholder="Ingrese una descripción (opcional)"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Propósito o contexto del consumo de este cliente.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha */}
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2.5,
                }}
              >
                {/* Switches */}
                <Box className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={tokenIndefinido}
                        onChange={(e) => {
                          setValue('tokenIndefinido', e.target.checked)
                          if (e.target.checked) {
                            setValue('tokenExpiracionFecha', '')
                            setValue('tokenExpiracionHora', '')
                          }
                        }}
                        disabled={loading}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary dark:bg-gray-600"></div>
                    </label>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Token indefinido
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 pl-14 -mt-2">
                    Si está activo, el token no expirará.
                  </p>

                  <div className="flex items-center gap-3">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={watch('consumoHabilitado')}
                        onChange={(e) =>
                          setValue('consumoHabilitado', e.target.checked)
                        }
                        disabled={loading}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary dark:bg-gray-600"></div>
                    </label>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Consumo habilitado
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 pl-14 -mt-2">
                    Permite o bloquea el consumo de la API.
                  </p>
                </Box>

                {/* Campos de expiración condicionales */}
                {!tokenIndefinido && (
                  <Box className="flex flex-col gap-2.5">
                    <Box>
                      <FormInput
                        label="Fecha expiración"
                        name="tokenExpiracionFecha"
                        type="date"
                        register={register}
                        error={errors.tokenExpiracionFecha?.message}
                        disabled={loading}
                      />
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                        Fecha en que expirará el token.
                      </p>
                    </Box>
                    <Box>
                      <FormInput
                        label="Hora expiración"
                        name="tokenExpiracionHora"
                        type="time"
                        register={register}
                        disabled={loading || !watch('tokenExpiracionFecha')}
                      />
                      <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                        Hora de expiración (por defecto 23:59).
                      </p>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Rutas Permitidas - Ancho completo */}
            <Box>
              <label className="form-label mb-1 font-semibold text-gray-700 dark:text-gray-300">
                Rutas Permitidas
              </label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  className="form-input flex-1"
                  placeholder="Ej: /api/usuarios, /api/empresas/*"
                  value={nuevaRuta}
                  onChange={(e) => setNuevaRuta(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      agregarRuta()
                    }
                  }}
                  disabled={loading}
                />
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={agregarRuta}
                  disabled={loading || !nuevaRuta.trim()}
                >
                  Agregar
                </button>
              </div>
              {rutasPermitidas.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {rutasPermitidas.map((ruta) => (
                    <span
                      key={ruta}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary dark:bg-primary/20"
                    >
                      {ruta}
                      <button
                        type="button"
                        onClick={() => eliminarRuta(ruta)}
                        className="hover:text-danger ml-0.5"
                        disabled={loading}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-gray-400 dark:text-gray-500 italic">
                  Sin restricciones: el cliente podrá acceder a todas las rutas.
                </p>
              )}
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                Use <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">{'/*'}</code> al final para incluir subrutas. Separadas por cada ruta individual.
              </p>
            </Box>
          </Box>

          <ProgresoLineal mostrar={loading} />

          {/* FOOTER */}
          <div className="flex justify-end gap-3 px-5 py-4 border-t dark:border-gray-700 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn btn-outline-danger"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
