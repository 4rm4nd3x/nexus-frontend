'use client'
import React, { useEffect, useState } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { Button, Switch, FormControlLabel, Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import { useAlerts, useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { Icono } from '@/components/Icono'
import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'
import { useQuery } from '@tanstack/react-query'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
} from '@/components/form'
import { optionType } from '@/components/form/FormInputDropdown'
import { validarFechaFormato } from '@/utils/fechas'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'

interface FormularioUsuarioProps {
  usuarioId?: string
}

const formSchema = z.object({
  usuario: z.string().min(2, {
    message: 'El nombre de usuario es requerido.',
  }),
  nombres: z.string().min(2, {
    message: 'El nombre es requerido.',
  }),
  primerApellido: z.string().min(2, {
    message: 'El primer apellido es requerido.',
  }),
  segundoApellido: z.string().optional(),
  nroDocumento: z.string().min(5, {
    message: 'El número de documento debe tener al menos 5 caracteres.',
  }),
  tipoDocumento: z.string().min(1, {
    message: 'Seleccione el tipo de documento.',
  }),
  fechaNacimiento: z.string().refine(
    (date) => {
      return validarFechaFormato(date, 'YYYY-MM-DD')
    },
    {
      message: 'Fecha de nacimiento inválida',
      path: ['fechaNacimiento'],
    }
  ),
  correoElectronico: z.string().email({
    message: 'Debe ser un correo electrónico válido.',
  }),
  telefono: z
    .string()
    .nullable()
    .refine(
      (value) => value === null || value === '' || /^[6-7]\d{7}$/.test(value),
      {
        message: 'Debe ser un teléfono válido',
      }
    )
    .optional(),
  ldap: z.boolean().optional(),
  roles: z
    .array(
      z.object({
        idAplicacion: z
          .string()
          .min(1, { message: 'Seleccione una aplicación.' }),
        idEmpresa: z.string().min(1, { message: 'Seleccione una empresa.' }),
        idRol: z.string().min(1, { message: 'Seleccione un rol.' }),
      })
    )
    .min(1, {
      message: 'Debe asignar al menos un rol.',
    }),
})

type FormValues = z.infer<typeof formSchema>

export const FormularioUsuario = ({ usuarioId }: FormularioUsuarioProps) => {
  const [loading, setLoading] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const { rolUsuario } = useAuth()
  const isEmpresaAdmin = rolUsuario?.rol === 'ADMINISTRADOR_EMPRESA'
  const router = useRouter()

  const obtenerUsuario = async () => {
    if (!usuarioId) return null
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuarioId}`,
      })
      return respuesta?.datos || respuesta
    } catch (error) {
      imprimir('Error al obtener usuario:', error)
      return null
    }
  }

  const obtenerAplicaciones = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones`,
      })
      const datos = respuesta?.datos || respuesta
      return datos?.filas || (Array.isArray(datos) ? datos : [])
    } catch (error) {
      imprimir('Error al obtener aplicaciones:', error)
      return []
    }
  }

  const obtenerEmpresas = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas`,
      })
      const datos = respuesta?.datos?.filas || respuesta?.datos || respuesta
      return Array.isArray(datos) ? datos : []
    } catch (error) {
      imprimir('Error al obtener empresas:', error)
      return []
    }
  }

  const obtenerAutorizacionesEmpresa = async () => {
    if (!rolUsuario?.idEmpresa) return []
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas/${rolUsuario.idEmpresa}/autorizaciones`,
      })
      return respuesta?.datos || respuesta || []
    } catch (error) {
      imprimir('Error al obtener autorizaciones de empresa:', error)
      return []
    }
  }

  const obtenerEstado = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/estado`,
      })
      return respuesta?.datos || respuesta
    } catch (error) {
      imprimir('Error al obtener estado:', error)
      return null
    }
  }

  const { data: usuario } = useQuery({
    queryKey: ['usuario', usuarioId],
    queryFn: obtenerUsuario,
    enabled: !!usuarioId,
  })

  const { data: aplicaciones = [] } = useQuery({
    queryKey: ['aplicaciones'],
    queryFn: obtenerAplicaciones,
  })

  const { data: empresas = [] } = useQuery({
    queryKey: ['empresas'],
    queryFn: obtenerEmpresas,
  })

  const { data: autorizaciones = [] } = useQuery({
    queryKey: ['autorizacionesEmpresa', rolUsuario?.idEmpresa],
    queryFn: obtenerAutorizacionesEmpresa,
    enabled:
      !!rolUsuario?.idEmpresa && rolUsuario?.rol === 'ADMINISTRADOR_EMPRESA',
  })

  const { data: estado } = useQuery({
    queryKey: ['estado'],
    queryFn: obtenerEstado,
  })

  const ldapSistemaHabilitado = estado?.ldapEnabled === true

  const hideAppAndCompany = aplicaciones.length === 1 && empresas.length === 1

  const { handleSubmit, watch, control, reset, setValue, getValues } =
    useForm<FormValues>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        usuario: '',
        nombres: '',
        primerApellido: '',
        segundoApellido: '',
        nroDocumento: '',
        tipoDocumento: 'CI',
        fechaNacimiento: '',
        correoElectronico: '',
        telefono: '',
        ldap: false,
        roles: [{ idAplicacion: '', idEmpresa: '', idRol: '' }],
      },
    })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'roles',
  })

  useEffect(() => {
    if (
      hideAppAndCompany &&
      aplicaciones.length === 1 &&
      empresas.length === 1
    ) {
      const currentRoles = getValues('roles') || []
      let changed = false
      const updatedRoles = currentRoles.map((role) => {
        const newRole = { ...role }
        const singleAppId = aplicaciones[0].id.toString()
        const singleEmpresaId = empresas[0].id.toString()
        if (newRole.idAplicacion !== singleAppId) {
          newRole.idAplicacion = singleAppId
          changed = true
        }
        if (newRole.idEmpresa !== singleEmpresaId) {
          newRole.idEmpresa = singleEmpresaId
          changed = true
        }
        return newRole
      })
      if (changed) {
        setValue('roles', updatedRoles)
      }
    }
  }, [hideAppAndCompany, aplicaciones, empresas, fields, setValue, getValues])

  useEffect(() => {
    if (usuario && usuario.persona) {
      imprimir('Datos del usuario para edición:', usuario)
      reset({
        usuario: usuario.usuario || '',
        nombres: usuario.persona.nombres || '',
        primerApellido: usuario.persona.primerApellido || '',
        segundoApellido: usuario.persona.segundoApellido || '',
        nroDocumento: usuario.persona.nroDocumento || '',
        tipoDocumento: usuario.persona.tipoDocumento || 'CI',
        fechaNacimiento: usuario.persona.fechaNacimiento
          ? dayjs(usuario.persona.fechaNacimiento).format('YYYY-MM-DD')
          : '',
        correoElectronico: usuario.correoElectronico || '',
        telefono: usuario.persona.telefono || '',
        ldap: usuario.ldap || false,
        roles: (() => {
          const mapped = usuario.usuarioRol
            ?.map((value: any) => ({
              idAplicacion: value?.idAplicacion || '',
              idEmpresa: value?.idEmpresa || '',
              idRol: value?.rol?.id || '',
            }))
            .filter((r: any) => r.idRol && r.idEmpresa && r.idAplicacion)
            .filter((r: any) => {
              if (isEmpresaAdmin) {
                return String(r.idEmpresa) === String(rolUsuario?.idEmpresa)
              }
              return true
            })
          return mapped && mapped.length > 0
            ? mapped
            : [
                {
                  idAplicacion: '',
                  idEmpresa: isEmpresaAdmin ? rolUsuario?.idEmpresa || '' : '',
                  idRol: '',
                },
              ]
        })(),
      })
    }
  }, [usuario, reset, isEmpresaAdmin, rolUsuario])
  const nroDocumento = watch('nroDocumento')

  useEffect(() => {
    if (isEmpresaAdmin && !usuarioId) {
      setValue('usuario', nroDocumento || '')
    }
  }, [nroDocumento, isEmpresaAdmin, setValue, usuarioId])

  useEffect(() => {
    if (isEmpresaAdmin && !usuarioId && rolUsuario?.idEmpresa) {
      setValue('roles.0.idEmpresa', rolUsuario.idEmpresa.toString())
    }
  }, [isEmpresaAdmin, usuarioId, rolUsuario, setValue])

  const onSubmit = async (values: FormValues) => {
    try {
      setLoading(true)
      const payload: any = {
        correoElectronico: values.correoElectronico,
        persona: {
          nroDocumento: values.nroDocumento,
          tipoDocumento: values.tipoDocumento,
          nombres: values.nombres,
          primerApellido: values.primerApellido,
          segundoApellido: values.segundoApellido,
          fechaNacimiento: values.fechaNacimiento,
          telefono: values.telefono === '' ? null : values.telefono,
          uuidCiudadano: null,
        },
        roles: values.roles,
        ciudadaniaDigital: false,
        ldap: values.ldap || false,
      }

      if (!usuarioId) {
        payload.usuario = values.usuario
      } else if (!isEmpresaAdmin) {
        payload.usuario = values.usuario
      }

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios${usuarioId ? `/${usuarioId}` : ''}`,
        method: usuarioId ? 'patch' : 'post',
        body: payload,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      router.push('/admin/usuarios')
    } catch (e) {
      imprimir(`Error al crear o actualizar usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    router.push('/admin/usuarios')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={usuarioId ? 'Editar Usuario' : 'Nuevo Usuario'}
        subtitle={
          usuarioId
            ? 'Modifique la información personal y los accesos del usuario en el sistema.'
            : 'Registre un nuevo usuario en la plataforma y defina sus permisos.'
        }
        icon={usuarioId ? 'manage_accounts' : 'person_add'}
        variant="h6"
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-6">
          
          {/* Contenedor: Datos personales */}
          <Box
            sx={{
              p: 3,
              border: '1px solid rgb(229, 231, 235)',
              borderRadius: 2,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
            className="dark:border-gray-800 dark:bg-black"
          >
            <h6 className="text-base font-bold dark:text-white-light flex items-center gap-2 border-b pb-2 dark:border-gray-800">
              <Icono className="text-primary">person</Icono> Datos personales
            </h6>

            {/* Fila 1: Documento */}
            <Box sx={{ display: 'flex', gap: 2.5, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="nroDocumento"
                  name="nroDocumento"
                  control={control}
                  label="Nro. Documento *"
                  disabled={loading}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormInputDropdown
                  id="tipoDocumento"
                  name="tipoDocumento"
                  control={control}
                  label="Tipo Documento *"
                  disabled={loading}
                  options={[
                    { id: 'CI', value: 'CI', label: 'Carnet de Identidad' },
                    { id: 'PASAPORTE', value: 'PASAPORTE', label: 'Pasaporte' },
                    { id: 'CEX', value: 'CEX', label: 'Carnet de Extranjero' },
                  ]}
                />
              </Box>
            </Box>

            {/* Fila 2: Nombres y Apellidos */}
            <Box sx={{ display: 'flex', gap: 2.5, flexDirection: { xs: 'column', md: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="nombres"
                  name="nombres"
                  control={control}
                  label="Nombres *"
                  disabled={loading}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="primerApellido"
                  name="primerApellido"
                  control={control}
                  label="Primer Apellido *"
                  disabled={loading}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="segundoApellido"
                  name="segundoApellido"
                  control={control}
                  label="Segundo Apellido"
                  disabled={loading}
                />
              </Box>
            </Box>

            {/* Fila 3: Nacimiento y Contacto */}
            <Box sx={{ display: 'flex', gap: 2.5, flexDirection: { xs: 'column', md: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <FormInputDate
                  id="fechaNacimiento"
                  name="fechaNacimiento"
                  control={control}
                  label="Fecha de nacimiento *"
                  disabled={loading}
                  format="YYYY-MM-DD"
                />
              </Box>
              <Box sx={{ flex: 1.5 }}>
                <FormInputText
                  id="correoElectronico"
                  name="correoElectronico"
                  control={control}
                  label="Correo Electrónico *"
                  disabled={loading}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="telefono"
                  name="telefono"
                  control={control}
                  label="Teléfono"
                  disabled={loading}
                />
              </Box>
            </Box>
          </Box>

          {/* Contenedor: Datos de inicio de sesión */}
          <Box
            sx={{
              p: 3,
              border: '1px solid rgb(229, 231, 235)',
              borderRadius: 2,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
            className="dark:border-gray-800 dark:bg-black"
          >
            <h6 className="text-base font-bold dark:text-white-light flex items-center gap-2 border-b pb-2 dark:border-gray-800">
              <Icono className="text-primary">vpn_key</Icono> Datos de inicio de sesión
            </h6>

            <Box sx={{ display: 'flex', gap: 2.5, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' } }}>
              <Box sx={{ flex: 1 }}>
                <FormInputText
                  id="usuario"
                  name="usuario"
                  control={control}
                  label="Nombre de Usuario *"
                  disabled={loading || isEmpresaAdmin}
                />
              </Box>
              {ldapSistemaHabilitado && !isEmpresaAdmin && (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', pt: { xs: 0, sm: 2.5 } }}>
                  <Controller
                    name="ldap"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            disabled={loading}
                          />
                        }
                        label="Habilitar autenticación LDAP"
                      />
                    )}
                  />
                </Box>
              )}
            </Box>
          </Box>

          {/* Contenedor: Asignación de Roles */}
          <Box
            sx={{
              p: 3,
              border: '1px solid rgb(229, 231, 235)',
              borderRadius: 2,
              bgcolor: 'background.paper',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
            }}
            className="dark:border-gray-800 dark:bg-black"
          >
            <h6 className="text-base font-bold dark:text-white-light flex items-center gap-2 border-b pb-2 dark:border-gray-800">
              <Icono className="text-primary">admin_panel_settings</Icono> Asignación de Roles
            </h6>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {fields.map((field, index) => {
                const currentAppId = watch(`roles.${index}.idAplicacion`)
                const currentApp = aplicaciones.find(
                  (app: any) => app.id === currentAppId
                )
                const rolesForApp = currentApp?.roles || []

                const allowedApps = new Set(
                  autorizaciones.map((a: any) => a.idAplicacion)
                )
                const authEntry = autorizaciones.find(
                  (a: any) => a.idAplicacion === currentAppId
                )
                const allowedRolesForApp = new Set(authEntry?.roles || [])

                const filteredRoles = rolesForApp.filter((r: any) => {
                  if (isEmpresaAdmin) {
                    const isAllowed = allowedRolesForApp.has(r.id)
                    const isSelected = r.id === watch(`roles.${index}.idRol`)
                    return isAllowed || isSelected
                  }
                  return true
                })

                const appRolesOptions: optionType[] = filteredRoles.map(
                  (r: any) => ({
                    id: r.id,
                    value: r.id,
                    label: r.nombre,
                  })
                )

                const rowCompanyId = watch(`roles.${index}.idEmpresa`)
                const isOtherCompanyRole =
                  isEmpresaAdmin &&
                  rowCompanyId &&
                  String(rowCompanyId) !== String(rolUsuario?.idEmpresa)

                return (
                  <Box
                    key={field.id}
                    sx={{
                      p: 2.5,
                      border: '1px solid rgb(229, 231, 235)',
                      borderRadius: 1.5,
                      bgcolor: 'action.hover',
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { xs: 'stretch', sm: 'center' },
                      gap: 2,
                    }}
                    className="dark:border-gray-800"
                  >
                    {/* Aplicación */}
                    <Box
                      sx={{
                        flex: isEmpresaAdmin ? 1.5 : 1,
                        display: hideAppAndCompany ? 'none' : 'block',
                        width: '100%',
                      }}
                    >
                      <FormInputDropdown
                        id={`roles.${index}.idAplicacion`}
                        name={`roles.${index}.idAplicacion`}
                        control={control}
                        label="Aplicación *"
                        disabled={loading || isOtherCompanyRole}
                        options={aplicaciones
                          .filter((app: any) => {
                            if (isEmpresaAdmin) {
                              const isAllowed = allowedApps.has(app.id)
                              const isSelected =
                                app.id === watch(`roles.${index}.idAplicacion`)
                              return isAllowed || isSelected
                            }
                            return true
                          })
                          .map((app: any) => ({
                            id: app.id,
                            value: app.id,
                            label: app.nombre,
                          }))}
                      />
                    </Box>

                    {/* Empresa */}
                    {!isEmpresaAdmin && (
                      <Box
                        sx={{
                          flex: 1,
                          display: hideAppAndCompany ? 'none' : 'block',
                          width: '100%',
                        }}
                      >
                        <FormInputDropdown
                          id={`roles.${index}.idEmpresa`}
                          name={`roles.${index}.idEmpresa`}
                          control={control}
                          label="Empresa *"
                          disabled={loading || isOtherCompanyRole}
                          options={empresas
                            .filter((emp: any) => emp.estado === 'ACTIVO')
                            .filter((emp: any) => {
                              if (isEmpresaAdmin) {
                                const isCurrentEmpresa =
                                  String(emp.id) === String(rolUsuario?.idEmpresa)
                                const isSelected =
                                  String(emp.id) === String(rowCompanyId)
                                return isCurrentEmpresa || isSelected
                              }
                              return true
                            })
                            .map((emp: any) => ({
                              id: emp.id.toString(),
                              value: emp.id.toString(),
                              label: emp.nombre,
                            }))}
                        />
                      </Box>
                    )}

                    {/* Rol */}
                    <Box sx={{ flex: isEmpresaAdmin ? 1.5 : 1, width: '100%' }}>
                      <FormInputDropdown
                        id={`roles.${index}.idRol`}
                        name={`roles.${index}.idRol`}
                        control={control}
                        label="Rol *"
                        disabled={loading || !currentAppId || isOtherCompanyRole}
                        options={appRolesOptions}
                      />
                    </Box>

                    {/* Botón Eliminar */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: { xs: 0, sm: 2.5 } }}>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => remove(index)}
                        disabled={
                          loading || fields.length <= 1 || isOtherCompanyRole
                        }
                        sx={{ minWidth: 'auto', p: 1.5 }}
                      >
                        <Icono>delete</Icono>
                      </Button>
                    </Box>
                  </Box>
                )
              })}
            </Box>

            <Box>
              <Button
                variant="outlined"
                onClick={() =>
                  append({
                    idAplicacion: '',
                    idEmpresa: isEmpresaAdmin
                      ? rolUsuario?.idEmpresa?.toString() || ''
                      : '',
                    idRol: '',
                  })
                }
                disabled={loading}
                startIcon={<Icono>add</Icono>}
              >
                Agregar Asignación de Rol
              </Button>
            </Box>
          </Box>

          {/* BOTONES ACCIONES */}
          <div className="flex gap-2 justify-end mt-2">
            <Button
              variant="outlined"
              disabled={loading}
              onClick={handleCancel}
              startIcon={<Icono>close</Icono>}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              disabled={loading}
              type="submit"
              startIcon={<Icono>save</Icono>}
            >
              {usuarioId ? 'Actualizar' : 'Guardar'}
            </Button>
          </div>
        </div>
      </form>
      <ProgresoLineal mostrar={loading} />
    </div>
  )
}
