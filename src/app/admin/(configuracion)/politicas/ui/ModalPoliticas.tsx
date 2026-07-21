'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { PoliticaCRUDType } from '@/app/admin/(configuracion)/politicas/types/PoliticasCRUDTypes'
import { RolType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'
import { useAlerts, useSession } from '@/hooks'
import { InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { Box } from '@mui/material'
import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import IconX from '@/components/Icon/IconX'
import { FormInputDropdown } from '@/components/form/FormInputDropdown'
import FormInput from '@/components/form/FormInput'
import { MultiSelect } from '@/components/form/FormMultiSelect'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

/* ================= VALIDACIÓN ================= */

const formSchema = z.object({
  sujeto: z.string().min(1, { message: 'El sujeto es requerido' }),
  objeto: z.string().min(1, { message: 'El objeto es requerido' }),
  acciones: z
    .array(z.string())
    .min(1, { message: 'Al menos una acción es requerida' }),
  app: z.enum(['frontend', 'backend'], { message: 'La App es requerida' }),
})

type FormValues = z.infer<typeof formSchema>

/* ================= PROPS ================= */

export interface Props {
  isOpen: boolean
  onClose: () => void
  politica?: PoliticaCRUDType | null
  roles: RolType[]
  onSuccess: () => void
}

/* ================= COMPONENT ================= */

export const ModalPolitica = ({
  isOpen,
  onClose,
  politica,
  roles,
  onSuccess,
}: Props) => {
  const [loading, setLoading] = useState(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  /* ================= OPCIONES ================= */

  const opcionesRoles = roles.map((r) => ({
    id: r.rol,
    value: r.rol,
    label: r.rol,
  }))

  const opcionesApp = ['frontend', 'backend'].map((app) => ({
    id: app,
    value: app,
    label: app,
  }))

  const opcionesAccionesFrontend = ['create', 'read', 'update', 'delete']
  const opcionesAccionesBackend = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

  /* ================= FORM ================= */

  const {
    handleSubmit,
    register,
    control,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sujeto: politica?.sujeto || '',
      objeto: politica?.objeto || '',
      acciones: politica?.accion ? politica.accion.split('|') : [],
      app: (politica?.app as 'frontend' | 'backend') || 'frontend',
    },
  })

  /* ================= WATCH ================= */

  const valorAcciones = watch('acciones')
  const valorApp = watch('app')

  /* ================= ACCIONES SEGÚN APP ================= */

  const opcionesAcciones = (
    valorApp === 'frontend'
      ? opcionesAccionesFrontend
      : valorApp === 'backend'
        ? opcionesAccionesBackend
        : []
  ).map((accion) => ({
    value: accion,
    label: accion,
  }))

  /* ================= SUBMIT ================= */

  const onSubmit = async (values: FormValues) => {
    if (loading) return
    try {
      setLoading(true)

      const submitData = {
        ...values,
        accion: values.acciones.join('|'),
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/politicas`,
        method: politica ? 'patch' : 'post',
        body: submitData,
        params: politica,
      })

      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error al crear o actualizar política', e)
      Alerta({ mensaje: InterpreteMensajes(e), variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  /* ================= JSX ================= */

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-black w-full max-w-2xl rounded-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-5 py-4 border-b dark:border-gray-700 flex-shrink-0">
          <div>
            <h2 className="font-bold text-lg">
              {politica ? 'Editar política' : 'Nueva política'}
            </h2>
            <p className="text-sm text-gray-500">
              Complete la información de la política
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
                  <li><strong>Sujeto:</strong> Rol al que se le aplicará esta política de acceso.</li>
                  <li><strong>Objeto:</strong> Recurso o ruta que se desea proteger (ej: /api/usuarios).</li>
                  <li><strong>App:</strong> Define si la política es para rutas del frontend o del backend.</li>
                  <li><strong>Acciones:</strong> Operaciones permitidas sobre el recurso.</li>
                </ul>
              </Box>
            </Box>

            {/* Dos Columnas */}
            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>

              {/* Columna Izquierda */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInputDropdown
                    id="sujeto"
                    label="Sujeto"
                    name="sujeto"
                    control={control}
                    options={opcionesRoles}
                    disabled={loading}
                    placeholder="Seleccione un rol"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Rol que tendrá los permisos definidos.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Objeto"
                    name="objeto"
                    register={register}
                    error={errors.objeto?.message}
                    disabled={loading}
                    placeholder="Ej: /api/usuarios"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Ruta o recurso al que se aplica la política.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInputDropdown
                    id="app"
                    label="App"
                    name="app"
                    control={control}
                    options={opcionesApp}
                    disabled={loading}
                    placeholder="Seleccione una opción"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">frontend</code> para rutas del cliente, <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">backend</code> para API.
                  </p>
                </Box>

                <Box>
                  <MultiSelect
                    label="Acción"
                    options={opcionesAcciones}
                    value={valorAcciones}
                    isDisabled={loading}
                    error={errors.acciones?.message}
                    onChange={(values) => {
                      setValue('acciones', values)
                      if (values.length > 0) clearErrors('acciones')
                    }}
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Operaciones permitidas. Frontend: create, read, update, delete. Backend: GET, POST, PUT, PATCH, DELETE.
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
