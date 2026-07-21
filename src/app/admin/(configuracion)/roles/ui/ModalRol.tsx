'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Box } from '@mui/material'
import { RolCRUDType } from '../types/rolCRUDType'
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
  rol: z.string().min(1, 'Rol obligatorio'),
  nombre: z.string().min(1, 'Nombre obligatorio'),
  descripcion: z.string().min(1, 'Descripción obligatoria'),
})

type FormValues = z.infer<typeof formSchema>

/* ================= PROPS ================= */

interface Props {
  isOpen: boolean
  onClose: () => void
  rol?: RolCRUDType | null
  onSuccess: () => void
}

/* ================= COMPONENT ================= */

export const ModalRol = ({ isOpen, onClose, rol, onSuccess }: Props) => {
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
      rol: rol?.rol || '',
      nombre: rol?.nombre || '',
      descripcion: rol?.descripcion || '',
    },
  })

  /* ================= SUBMIT ================= */

  const onSubmit = async (values: FormValues) => {
    if (loading) return

    try {
      setLoading(true)

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/roles${
          rol ? `/${rol.id}` : ''
        }`,
        method: rol ? 'patch' : 'post',
        body: values,
      })

      Alerta({
        mensaje: InterpreteMensajes(resp),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error rol', e)
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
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
              {rol ? 'Editar rol' : 'Nuevo rol'}
            </h2>
            <p className="text-sm text-gray-500">
              {rol
                ? 'Modifique la información del rol'
                : 'Complete la información del nuevo rol'}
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
                  <li><strong>Rol:</strong> Identificador único del rol (ej: ADMINISTRADOR, USUARIO). Se usa en políticas de control de acceso.</li>
                  <li><strong>Nombre:</strong> Nombre descriptivo para mostrar en la interfaz.</li>
                  <li><strong>Descripción:</strong> Propósito o funciones que engloba este rol.</li>
                </ul>
              </Box>
            </Box>

            {/* Campos */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box>
                <FormInput
                  label="Rol"
                  name="rol"
                  register={register}
                  error={errors.rol?.message}
                  disabled={loading}
                  placeholder="Ej: ADMINISTRADOR"
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                  Identificador único. Se recomienda en MAYÚSCULAS sin espacios.
                </p>
              </Box>

              <Box>
                <FormInput
                  label="Nombre"
                  name="nombre"
                  register={register}
                  error={errors.nombre?.message}
                  disabled={loading}
                  placeholder="Ej: Administrador del Sistema"
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                  Nombre legible que se muestra en la UI.
                </p>
              </Box>

              <Box>
                <FormTextarea
                  label="Descripción"
                  name="descripcion"
                  rows={3}
                  placeholder="Ingrese descripción del rol"
                  register={register}
                  error={errors.descripcion?.message}
                  disabled={loading}
                />
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                  Explique brevemente las funciones y alcance de este rol.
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
