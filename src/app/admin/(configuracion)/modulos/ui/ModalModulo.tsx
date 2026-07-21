'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Box } from '@mui/material'
import { Icono } from '@/components/Icono'
import IconX from '@/components/Icon/IconX'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { FormInputDropdown } from '@/components/form/FormInputDropdown'
import FormInput from '@/components/form/FormInput'

import { ModuloCRUDType } from '../types/CrearEditarModulosType'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import FormTextarea from '@/components/form/FormTextarea'

const iconOptions = [
  { id: 'folder', value: 'folder', label: 'Carpeta' },
  { id: 'link', value: 'link', label: 'Link' },
  { id: 'home', value: 'home', label: 'Inicio' },
  { id: 'person', value: 'person', label: 'Persona' },
  { id: 'settings', value: 'settings', label: 'Configuración' },
  { id: 'admin_panel_settings', value: 'admin_panel_settings', label: 'Seguridad' },
  { id: 'description', value: 'description', label: 'Documento' },
  { id: 'assignment', value: 'assignment', label: 'Tarea' },
  { id: 'dashboard', value: 'dashboard', label: 'Tablero' },
  { id: 'analytics', value: 'analytics', label: 'Gráficos' },
  { id: 'history', value: 'history', label: 'Historial' },
  { id: 'badge', value: 'badge', label: 'Badge' },
  { id: 'cake', value: 'cake', label: 'Cumpleaños' },
  { id: 'email', value: 'email', label: 'Correo' },
  { id: 'phone', value: 'phone', label: 'Teléfono' },
  { id: 'location_on', value: 'location_on', label: 'Ubicación' },
  { id: 'shield', value: 'shield', label: 'Escudo' },
  { id: 'verified_user', value: 'verified_user', label: 'Verificado' },
  { id: 'article', value: 'article', label: 'Artículo' },
  { id: 'receipt', value: 'receipt', label: 'Recibo' },
  { id: 'group', value: 'group', label: 'Grupo' },
  { id: 'manage_accounts', value: 'manage_accounts', label: 'Gestionar Cuentas' },
  { id: 'policy', value: 'policy', label: 'Políticas' },
  { id: 'security', value: 'security', label: 'Seguridad' },
]

/* ================= VALIDACIÓN ================= */

const formSchema = z
  .object({
    label: z.string().min(1, 'Label obligatorio'),
    nombre: z.string().min(1, 'Nombre obligatorio'),
    url: z.string().min(1, 'URL obligatoria'),
    orden: z.coerce.number().min(1, 'Orden mínimo 1'),
    descripcion: z.string().min(1, 'Descripción obligatoria'),
    icono: z.string().optional(),
    moduloPadreId: z.string().optional(),
    esSeccion: z.boolean(),
  })
  .refine(
    (data) => {
      if (!data.esSeccion) {
        return !!data.icono && data.icono !== ''
      }
      return true
    },
    {
      path: ['icono'],
      message: 'Debe seleccionar un icono',
    }
  )
  .refine(
    (data) => {
      if (!data.esSeccion) {
        return !!data.moduloPadreId && data.moduloPadreId !== ''
      }
      return true
    },
    {
      path: ['moduloPadreId'],
      message: 'Debe seleccionar una sección',
    }
  )

type FormValues = z.infer<typeof formSchema>

/* ================= PROPS ================= */

interface Props {
  isOpen: boolean
  onClose: () => void
  modulo?: ModuloCRUDType | null
  modulos: ModuloCRUDType[]
  onSuccess: () => void
  tipoNuevo?: 'modulo' | 'seccion'
}

/* ================= COMPONENT ================= */

export const ModalModulo = ({
  isOpen,
  onClose,
  modulo,
  modulos,
  onSuccess,
  tipoNuevo,
}: Props) => {
  const [loading, setLoading] = useState(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()

  const {
    handleSubmit,
    register,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      label: modulo?.label || '',
      nombre: modulo?.nombre || '',
      url: modulo?.url || '',
      orden: modulo?.propiedades?.orden || 1,
      descripcion: modulo?.propiedades?.descripcion || '',
      icono: modulo?.propiedades?.icono || undefined,
      moduloPadreId: modulo?.modulo?.id || undefined,
      esSeccion: tipoNuevo === 'seccion' ? true : modulo?.modulo === null,
    },
  })

  const esSeccionWatch = watch('esSeccion')

  /* ================= SUBMIT ================= */

  const onSubmit = async (values: FormValues) => {
    if (loading) return
    try {
      setLoading(true)

      const payload = {
        label: values.label,
        url: values.url,
        nombre: values.nombre,
        propiedades: {
          orden: values.orden,
          descripcion: values.descripcion,
          icono: values.esSeccion ? undefined : values.icono,
        },
        idModulo: values.esSeccion ? null : values.moduloPadreId,
      }

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/modulos${
          modulo?.id ? `/${modulo.id}` : ''
        }`,
        method: modulo?.id ? 'patch' : 'post',
        body: payload,
      })

      Alerta({
        mensaje: InterpreteMensajes(resp),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error módulo', e)
      Alerta({ mensaje: InterpreteMensajes(e), variant: 'error' })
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
              {modulo?.id
                ? esSeccionWatch
                  ? 'Editar Sección'
                  : 'Editar Módulo'
                : esSeccionWatch
                  ? 'Nueva Sección'
                  : 'Nuevo Módulo'}
            </h2>
            <p className="text-sm text-gray-500">
              {modulo?.id
                ? 'Modifique la información del módulo'
                : 'Complete la información del nuevo módulo'}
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
                  <li><strong>Nombre:</strong> Nombre interno del módulo en el sistema.</li>
                  <li><strong>Label:</strong> Texto visible en el menú lateral para el usuario.</li>
                  <li><strong>URL:</strong> Ruta de navegación del módulo (ej: /admin/configuracion/roles).</li>
                  <li><strong>Orden:</strong> Posición de aparición en el menú (menor número = más arriba).</li>
                  <li><strong>Icono:</strong> Icono de Material Icons que se muestra en el menú.</li>
                  <li><strong>Sección padre:</strong> Menú contenedor. Si es sección, no requiere padre.</li>
                </ul>
              </Box>
            </Box>

            {/* Dos Columnas */}
            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>

              {/* Columna Izquierda */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {!esSeccionWatch && (
                  <Box>
                    <FormInputDropdown
                      id="moduloPadreId"
                      label="Sección"
                      name="moduloPadreId"
                      control={control}
                      options={modulos.map((m) => ({
                        id: m.id,
                        value: m.id,
                        label: m.label,
                      }))}
                      disabled={loading}
                      placeholder="Seleccione una sección"
                    />
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                      Menú contenedor donde se ubicará este módulo.
                    </p>
                  </Box>
                )}

                <Box>
                  <FormInput
                    label="Nombre"
                    name="nombre"
                    register={register}
                    error={errors.nombre?.message}
                    disabled={loading}
                    placeholder="Ej: Gestión de Roles"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Nombre interno para identificar el módulo.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Label"
                    name="label"
                    register={register}
                    error={errors.label?.message}
                    disabled={loading}
                    placeholder="Ej: Roles"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Texto que se muestra en el menú lateral.
                  </p>
                </Box>
              </Box>

              {/* Columna Derecha */}
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                <Box>
                  <FormInput
                    label="URL"
                    name="url"
                    register={register}
                    error={errors.url?.message}
                    disabled={loading}
                    placeholder="Ej: /admin/configuracion/roles"
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Ruta de navegación completa del módulo.
                  </p>
                </Box>

                <Box>
                  <FormInput
                    label="Orden"
                    name="orden"
                    type="number"
                    register={register}
                    error={errors.orden?.message}
                    disabled={loading}
                  />
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                    Número de posición en el menú. Mínimo 1.
                  </p>
                </Box>

                {!esSeccionWatch && (
                  <Box>
                    <FormInputDropdown
                      id="icono"
                      label="Icono"
                      name="icono"
                      control={control}
                      options={iconOptions}
                      disabled={loading}
                      placeholder="Seleccione un icono"
                    />
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                      Icono de Material Icons para el menú.
                    </p>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Descripción - Ancho completo */}
            <Box>
              <FormTextarea
                label="Descripción"
                name="descripcion"
                rows={3}
                placeholder="Ingrese descripción del módulo"
                register={register}
                error={errors.descripcion?.message}
                disabled={loading}
              />
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 pl-1">
                Explique brevemente la función de este módulo.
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
