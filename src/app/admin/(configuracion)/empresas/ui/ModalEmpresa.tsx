'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Box } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { extraerFilas, InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { Icono } from '@/components/Icono'
import IconX from '@/components/Icon/IconX'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import FormInput from '@/components/form/FormInput'
import FormTextarea from '@/components/form/FormTextarea'
import { FormInputDropdown } from '@/components/form/FormInputDropdown'
import { EmpresaType } from '../types/EmpresaType'

type Props = {
  isOpen: boolean
  empresa?: EmpresaType | null
  onClose: () => void
  onSuccess: () => void
}

const formSchema = z.object({
  sigla: z.string().min(1, 'La sigla es obligatoria'),
  codigo: z.string().min(1, 'El código es obligatorio'),
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  descripcion: z.string().min(1, 'La descripción es obligatoria'),
  tipoEmpresa: z.string().min(1, 'El tipo de empresa es obligatorio'),
})

type FormValues = z.infer<typeof formSchema>

export function ModalEmpresa({ isOpen, empresa, onClose, onSuccess }: Props) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState(false)
  const [logo, setLogo] = useState<File | null>(null)

  const {
    handleSubmit,
    register,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sigla: '',
      codigo: '',
      nombre: '',
      descripcion: '',
      tipoEmpresa: 'GENERAL',
    },
  })

  const [tiposEmpresa, setTiposEmpresa] = useState<
    { id: string; value: string; label: string }[]
  >([])

  useEffect(() => {
    const cargarTiposEmpresa = async () => {
      try {
        const resp = await sesionPeticion({
          url: `${Constantes.baseUrl}/tipos-empresa`,
          params: {
            limite: 100,
            pagina: 1,
          },
        })
        const rows = extraerFilas(resp,['datos.filas'])
        setTiposEmpresa(
          rows
            .filter((item: any) => item.estado === 'ACTIVO')
            .map((item: any) => ({
              id: item.nombre,
              value: item.nombre,
              label: item.nombre,
            }))
        )
      } catch (error) {
        imprimir('Error al cargar tipos de empresa', error)
      }
    }

    if (isOpen) {
      cargarTiposEmpresa()
    }
  }, [isOpen, sesionPeticion])

  useEffect(() => {
    if (isOpen) {
      reset({
        sigla: empresa?.sigla || '',
        codigo: empresa?.codigo || '',
        nombre: empresa?.nombre || '',
        descripcion: empresa?.descripcion || '',
        tipoEmpresa: empresa?.tipoEmpresa || 'GENERAL',
      })
      setLogo(null)
    }
  }, [empresa, isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    if (loading) return

    const formData = new FormData()
    formData.append('sigla', values.sigla)
    formData.append('codigo', values.codigo)
    formData.append('nombre', values.nombre)
    formData.append('descripcion', values.descripcion)
    formData.append('tipoEmpresa', values.tipoEmpresa)
    if (logo) {
      formData.append('logo', logo)
    }

    try {
      setLoading(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas${empresa ? `/${empresa.id}` : ''}`,
        method: empresa ? 'patch' : 'post',
        body: formData as any,
      })

      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      onSuccess()
      onClose()
    } catch (error) {
      imprimir('Error empresa', error)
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
              {empresa ? 'Editar empresa' : 'Nueva empresa'}
            </h2>
            <p className="text-sm text-gray-500">
              Complete la información de la empresa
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
                  <li><strong>Sigla:</strong> Abreviación corta oficial de la entidad (ej: ENTEL, YPFB).</li>
                  <li><strong>Código:</strong> Código numérico o identificador institucional asignado.</li>
                  <li><strong>Tipo de empresa:</strong> Categoría de clasificación según la base de datos de empresas.</li>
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
              {/* Columna Izquierda: Códigos y Estructura */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="Sigla"
                    name="sigla"
                    register={register}
                    error={errors.sigla?.message}
                    disabled={loading}
                    placeholder="Ingrese la sigla"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Abreviación de la empresa.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Código"
                    name="codigo"
                    register={register}
                    error={errors.codigo?.message}
                    disabled={loading}
                    placeholder="Ingrese el código"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Código de identificación único.
                  </p>
                </Box>

                <Box>
                  <FormInputDropdown
                    id="tipoEmpresa"
                    label="Tipo de Empresa"
                    name="tipoEmpresa"
                    control={control}
                    options={tiposEmpresa}
                    disabled={loading}
                    placeholder="Seleccione un tipo"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Clasificación administrativa.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha: Información y Logo */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
                    Nombre oficial completo de la empresa.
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
                    Breve descripción de la entidad.
                  </p>
                </Box>

                <Box className="flex flex-col gap-1">
                  <label className="form-label mb-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Logo
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="btn btn-outline-primary cursor-pointer flex items-center gap-2 mb-0 py-1.5 px-3 text-xs">
                      <Icono>upload</Icono>
                      Seleccionar
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) =>
                          setLogo(event.target.files?.[0] || null)
                        }
                      />
                    </label>
                    <span className="text-xs text-gray-500 truncate max-w-[150px]">
                      {logo?.name || 'Ninguno'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                    Formatos recomendados: PNG o JPG.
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
