'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Box } from '@mui/material'
import { ParametroCRUDType } from '@/app/admin/(configuracion)/parametros/types/parametrosCRUDTypes'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import IconX from '@/components/Icon/IconX'
import FormInput from '@/components/form/FormInput'
import FormTextarea from '@/components/form/FormTextarea'

/* ================= VALIDACIÓN ================= */

const formSchema = z.object({
  codigo: z.string().min(1, 'Código obligatorio'),
  nombre: z.string().min(1, 'Nombre obligatorio'),
  grupo: z.string().min(1, 'Grupo obligatorio'),
  descripcion: z.string().min(1, 'Descripción obligatoria'),
})

type FormValues = z.infer<typeof formSchema>

/* ================= PROPS ================= */

interface Props {
  isOpen: boolean
  onClose: () => void
  parametro?: ParametroCRUDType | null
  onSuccess: () => void
}

/* ================= COMPONENT ================= */

export const ModalParametros = ({
  isOpen,
  onClose,
  parametro,
  onSuccess,
}: Props) => {
  const [loading, setLoading] = useState(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      codigo: parametro?.codigo || '',
      nombre: parametro?.nombre || '',
      grupo: parametro?.grupo || '',
      descripcion: parametro?.descripcion || '',
    },
  })

  /* ================= SUBMIT ================= */

  const onSubmit = async (values: FormValues) => {
    if (loading) return
    try {
      setLoading(true)

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros${
          parametro ? `/${parametro.id}` : ''
        }`,
        method: parametro ? 'patch' : 'post',
        body: values,
      })

      Alerta({
        mensaje: InterpreteMensajes(resp),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error parámetro', e)
      Alerta({ mensaje: InterpreteMensajes(e), variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  /* ================= JSX ================= */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-black w-full max-w-2xl rounded-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-5 py-4 border-b dark:border-gray-700 flex-shrink-0">
          <div>
            <h2 className="font-bold text-lg">
              {parametro ? 'Editar parámetro' : 'Nuevo parámetro'}
            </h2>
            <p className="text-sm text-gray-500">
              {parametro
                ? 'Modifique la información del parámetro'
                : 'Complete la información del nuevo parámetro'}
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
                  <li><strong>Código:</strong> Identificador único del parámetro. Se usa para referenciarlo en el sistema.</li>
                  <li><strong>Grupo:</strong> Categoría a la que pertenece el parámetro (ej: TIPO_DOCUMENTO, ESTADO).</li>
                  <li><strong>Nombre:</strong> Nombre descriptivo para mostrar en la interfaz.</li>
                  <li><strong>Descripción:</strong> Explicación del propósito y uso de este parámetro.</li>
                </ul>
              </Box>
            </Box>

            {/* Dos Columnas */}
            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>

              {/* Columna Izquierda */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="Código"
                    name="codigo"
                    register={register}
                    error={errors.codigo?.message}
                    disabled={loading}
                    placeholder="Ej: TIP_DOC"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Identificador único. Se recomienda en MAYÚSCULAS.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Nombre"
                    name="nombre"
                    register={register}
                    error={errors.nombre?.message}
                    disabled={loading}
                    placeholder="Ej: Tipo de Documento"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Nombre visible para el usuario en la UI.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="Grupo"
                    name="grupo"
                    register={register}
                    error={errors.grupo?.message}
                    disabled={loading}
                    placeholder="Ej: DOCUMENTOS"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Categoría para agrupar parámetros relacionados.
                  </p>
                </Box>

                <Box>
                  <FormTextarea
                    label="Descripción"
                    name="descripcion"
                    rows={3}
                    placeholder="Ingrese descripción"
                    register={register}
                    error={errors.descripcion?.message}
                    disabled={loading}
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Explique brevemente el propósito de este parámetro.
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
