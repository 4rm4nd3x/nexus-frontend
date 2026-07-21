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
import { TipoEmpresaType } from '../types/TipoEmpresaType'

type Props = {
  isOpen: boolean
  tipoEmpresa?: TipoEmpresaType | null
  onClose: () => void
  onSuccess: () => void
}

const formSchema = z.object({
  nombre: z
    .string()
    .min(1, 'El nombre es obligatorio')
    .max(50, 'El nombre no puede tener más de 50 caracteres')
    .toUpperCase(),
  descripcion: z
    .string()
    .min(1, 'La descripción es obligatoria')
    .max(500, 'La descripción no puede tener más de 500 caracteres'),
})

type FormValues = z.infer<typeof formSchema>

export function ModalTipoEmpresa({
  isOpen,
  tipoEmpresa,
  onClose,
  onSuccess,
}: Props) {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [loading, setLoading] = useState(false)

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
    },
  })

  useEffect(() => {
    if (isOpen) {
      reset({
        nombre: tipoEmpresa?.nombre || '',
        descripcion: tipoEmpresa?.descripcion || '',
      })
    }
  }, [tipoEmpresa, isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    if (loading) return

    try {
      setLoading(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/tipos-empresa${
          tipoEmpresa ? `/${tipoEmpresa.id}` : ''
        }`,
        method: tipoEmpresa ? 'patch' : 'post',
        body: values,
      })

      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      onSuccess()
      onClose()
    } catch (error) {
      imprimir('Error tipo empresa', error)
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
              {tipoEmpresa ? 'Editar tipo de empresa' : 'Nuevo tipo de empresa'}
            </h2>
            <p className="text-sm text-gray-500">
              {tipoEmpresa
                ? 'Modifique la información del tipo de empresa'
                : 'Complete la información del nuevo tipo de empresa'}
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
                  <li><strong>Nombre:</strong> Denominación del tipo de empresa. Se guardará en mayúsculas automáticamente (máx. 50 caracteres).</li>
                  <li><strong>Descripción:</strong> Explicación del contexto o uso de este tipo de empresa (máx. 500 caracteres).</li>
                </ul>
              </Box>
            </Box>

            {/* Campos */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <FormInput
                  label="Nombre"
                  name="nombre"
                  register={register}
                  error={errors.nombre?.message}
                  disabled={loading}
                  placeholder="Ej. GENERAL"
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                  Se convertirá a mayúsculas. Máximo 50 caracteres.
                </p>
              </Box>

              <Box>
                <FormTextarea
                  label="Descripción"
                  name="descripcion"
                  register={register}
                  error={errors.descripcion?.message}
                  disabled={loading}
                  rows={3}
                  placeholder="Ingrese la descripción"
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                  Contexto o propósito de este tipo de empresa. Máximo 500 caracteres.
                </p>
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

            <button type="submit" disabled={loading} className="btn btn-primary">
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
