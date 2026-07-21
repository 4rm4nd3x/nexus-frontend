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
import { AplicacionType } from '../types/AplicacionType'

type Props = {
  isOpen: boolean
  aplicacion?: AplicacionType | null
  onClose: () => void
  onSuccess: () => void
}

const formSchema = z.object({
  id: z.string().uuid('Debe ser un UUID válido').optional().or(z.literal('')),
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  descripcion: z.string().optional(),
  rutaAplicacion: z.string().min(1, 'La ruta de aplicación es obligatoria'),
  rutaServicio: z.string().min(1, 'La ruta de servicio es obligatoria'),
})

type FormValues = z.infer<typeof formSchema>

export function ModalAplicacion({
  isOpen,
  aplicacion,
  onClose,
  onSuccess,
}: Props) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState(false)
  const [logo, setLogo] = useState<File | null>(null)

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id: '',
      nombre: '',
      descripcion: '',
      rutaAplicacion: '',
      rutaServicio: '',
    },
  })

  useEffect(() => {
    if (isOpen) {
      reset({
        id: aplicacion?.id || '',
        nombre: aplicacion?.nombre || '',
        descripcion: aplicacion?.descripcion || '',
        rutaAplicacion: aplicacion?.rutaAplicacion || '',
        rutaServicio: aplicacion?.rutaServicio || '',
      })
      setLogo(null)
    }
  }, [aplicacion, isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    if (loading) return

    const formData = new FormData()
    if (values.id && !aplicacion) {
      formData.append('id', values.id)
    }
    formData.append('nombre', values.nombre)
    formData.append('descripcion', values.descripcion || '')
    formData.append('rutaAplicacion', values.rutaAplicacion)
    formData.append('rutaServicio', values.rutaServicio)
    if (logo) {
      formData.append('logo', logo)
    }

    try {
      setLoading(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones${
          aplicacion ? `/${aplicacion.id}` : ''
        }`,
        method: aplicacion ? 'patch' : 'post',
        body: formData as any,
      })

      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      onSuccess()
      onClose()
    } catch (error) {
      imprimir('Error aplicación', error)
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
              {aplicacion ? 'Editar aplicación' : 'Nueva aplicación'}
            </h2>
            <p className="text-sm text-gray-500">
              Complete la información de la aplicación
            </p>
          </div>

          <button type="button" onClick={onClose} disabled={loading}>
            <IconX />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3, overflowY: 'auto', flex: 1 }}>
            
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
                  <li><strong>Ruta aplicación:</strong> Enlace base de acceso del usuario al frontend (ej: https://app.dominio.gob.bo).</li>
                  <li><strong>Ruta servicio:</strong> URL base de conexión a la API del backend.</li>
                  <li><strong>ID (UUID):</strong> Código de intercambio requerido en flujos SSO para intercomunicación.</li>
                </ul>
              </Box>
            </Box>

            {/* Dos Columnas con Flexbox */}
            <Box
              sx={{
                display: 'flex',
                gap: 3,
                flexDirection: { xs: 'column', md: 'row' },
              }}
            >
              {/* Columna Izquierda: Identificación */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="ID (UUID opcional)"
                    name="id"
                    register={register}
                    error={errors.id?.message}
                    disabled={loading || !!aplicacion}
                    placeholder={
                      aplicacion
                        ? 'No se puede modificar el ID'
                        : 'Autogenerado si se deja vacío'
                    }
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Identificador único para SSO. No editable después.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Nombre"
                    name="nombre"
                    register={register}
                    error={errors.nombre?.message}
                    disabled={loading}
                    placeholder="Ingrese el nombre"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Nombre oficial o comercial de la aplicación.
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
                    placeholder="Ingrese la descripción"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Explicación breve de las funciones del sistema.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha: Enlaces y Assets */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="Ruta aplicación"
                    name="rutaAplicacion"
                    register={register}
                    error={errors.rutaAplicacion?.message}
                    disabled={loading}
                    placeholder="Ingrese la ruta de la aplicación"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    URL de acceso para el usuario (ej: https://app.dominio.com).
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Ruta servicio"
                    name="rutaServicio"
                    register={register}
                    error={errors.rutaServicio?.message}
                    disabled={loading}
                    placeholder="Ingrese la ruta del servicio"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    URL de la API backend (ej: https://api.dominio.com/api).
                  </p>
                </Box>

                <Box className="flex flex-col gap-1">
                  <label className="form-label mb-1">Logo</label>
                  <div className="flex items-center gap-3">
                    <label className="btn btn-outline-primary cursor-pointer flex items-center gap-2 mb-0 py-1.5 px-3 text-xs">
                      <Icono>image</Icono>
                      Seleccionar
                      <input
                        type="file"
                        className="hidden"
                        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/svg+xml"
                        onChange={(event) =>
                          setLogo(event.target.files?.[0] || null)
                        }
                        disabled={loading}
                      />
                    </label>
                    <span className="text-xs text-gray-500 truncate max-w-[150px]">
                      {logo?.name || 'Ninguno'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                    Formatos recomendados: PNG, SVG o JPG.
                  </p>
                </Box>
              </Box>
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
