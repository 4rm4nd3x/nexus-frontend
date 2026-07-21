'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { useSession, useAlerts } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { CasbinTypes } from '@/types'
import {
  Box,
  Button,
  Chip,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  Card,
  alpha,
  TextField,
  InputAdornment,
} from '@mui/material'
import { InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { usePathname, useRouter } from 'next/navigation'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { PageHeader } from '@/components/ui/PageHeader'
import { CustomDatagrid, ColumnDef } from '@/components/datagrid/CustomDataGrid'
import { CustomSwitch } from '@/components/botones/CustomSwitch'
import CustomMensajeEstado from '@/components/estados/CustomMensajeEstado'
import { Icono } from '@/components/Icono'
import { ErrorDisplay } from '@/components/datagrid/ErrorDisplay'
import { UsuarioCRUDType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'
import { FiltroUsuarios } from '@/app/admin/(configuracion)/usuarios/ui/FiltroUsuarios'

import { AlertaEstadoUsuario } from '@/app/admin/(configuracion)/usuarios/ui/AlertaEstadoUsuario'
import { AlertaRestablecerContrasena } from './AlertaRestablecerContrasena'
import { AlertaReenvioCorreo } from './AlertaReenvioCorreo'
import { AlertaLdapUsuario } from './AlertaLdapUsuario'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ModalUsuarioDetalle } from './ModalUsuarioDetalle'

export const UsuariosDatatable: React.FC = () => {
  const { sesionPeticion } = useSession()
  const { permisoUsuario, rolUsuario, usuario: usuarioAutenticado } = useAuth()
  const router = useRouter()
  const isEmpresaAdmin = rolUsuario?.rol === 'ADMINISTRADOR_EMPRESA'

  const [modalUsuarioDetalleOpen, setModalUsuarioDetalleOpen] = useState(false)
  const [alertaEstadoOpen, setAlertaEstadoOpen] = useState(false)
  const [usuarioSeleccionado, setUsuarioSeleccionado] =
    useState<UsuarioCRUDType | null>(null)
  const [alertaRestablecerContrasenaOpen, setAlertaRestablecerContrasenaOpen] =
    useState(false)
  const [alertaReenvioCorreoOpen, setAlertaReenvioCorreoOpen] = useState(false)
  const [alertaLdapOpen, setAlertaLdapOpen] = useState(false)

  const [rowSelectionModel, setRowSelectionModel] = useState<any[]>([])
  const [ldapValue, setLdapValue] = useState(false)
  const [alertaBulkEstadoOpen, setAlertaBulkEstadoOpen] = useState(false)
  const [estadoValue, setEstadoValue] = useState<'ACTIVO' | 'INACTIVO'>('ACTIVO')

  const { Alerta } = useAlerts()

  const [limite, setLimite] = useState<number>(25)
  const [pagina, setPagina] = useState<number>(1)
  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([])

  const [filtroUsuario, setFiltroUsuario] = useState<string>('')
  const [mostrarFiltroUsuarios, setMostrarFiltroUsuarios] = useState(false)
  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const pathname = usePathname()

  const obtenerUsuarios = async () => {
    let ordenQuery = ''
    if (sortModel.length > 0) {
      ordenQuery =
        (sortModel[0].sort === 'desc' ? '-' : '') + sortModel[0].field
    }
    const respuesta = await sesionPeticion({
      url: `${Constantes.baseUrl}/usuarios`,
      params: {
        pagina: pagina,
        limite: limite,
        ...(filtroUsuario.length == 0 ? {} : { filtro: filtroUsuario }),
        ...(ordenQuery ? { orden: ordenQuery } : {}),
      },
    })
    return respuesta.datos
  }

  const obtenerEstado = async () => {
    const respuesta = await sesionPeticion({
      url: `${Constantes.baseUrl}/estado`,
    })
    return respuesta?.datos || respuesta
  }

  const { data: estado } = useQuery({
    queryKey: ['estado'],
    queryFn: obtenerEstado,
  })

  const ldapSistemaHabilitado = estado?.ldapEnabled === true

  const {
    data: usuariosData,
    error: errorUsuarios,
    isLoading: loadingUsuarios,
    refetch: refetchUsuarios,
  } = useQuery({
    queryKey: ['usuarios', pagina, limite, filtroUsuario, sortModel],
    queryFn: obtenerUsuarios,
    placeholderData: keepPreviousData,
  })

  const definirPermisos = useCallback(async () => {
    const permisosObtenidos = await permisoUsuario(pathname)
    setPermisos(permisosObtenidos)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos().catch(imprimir)
  }, [definirPermisos])

  const resetFiltros = () => {
    setFiltroUsuario('')
    setPagina(1)
    setLimite(25)
  }

  const toggleFiltroUsuarios = () => {
    setMostrarFiltroUsuarios((prev) => !prev)
    resetFiltros()
  }

  const abrirModalVerDetallesDeUsuario = (usuario: UsuarioCRUDType) => {
    setUsuarioSeleccionado(usuario)
    setModalUsuarioDetalleOpen(true)
  }

  const navegarANuevoUsuario = () => {
    router.push('/admin/usuarios/nuevo')
  }

  const navegarAEditarUsuario = (usuario: UsuarioCRUDType) => {
    router.push(`/admin/usuarios/editar/${usuario.id}`)
  }

  const abrirAlertaEstado = (usuario: UsuarioCRUDType) => {
    setUsuarioSeleccionado(usuario)
    setAlertaEstadoOpen(true)
  }

  const abrirAlertaRestablecerContrasena = (usuario: UsuarioCRUDType) => {
    setUsuarioSeleccionado(usuario)
    setAlertaRestablecerContrasenaOpen(true)
  }

  const abrirAlertaReenvioCorreo = (usuario: UsuarioCRUDType) => {
    setUsuarioSeleccionado(usuario)
    setAlertaReenvioCorreoOpen(true)
  }

  const abrirAlertaLdap = (usuario: UsuarioCRUDType) => {
    setUsuarioSeleccionado(usuario)
    setAlertaLdapOpen(true)
  }

  const abrirConfirmacionBulkLdap = (val: boolean) => {
    setLdapValue(val)
    setAlertaBulkLdapOpen(true)
  }

  const abrirConfirmacionBulkEstado = (val: 'ACTIVO' | 'INACTIVO') => {
    setEstadoValue(val)
    setAlertaBulkEstadoOpen(true)
  }

  const ejecutarBulkLdap = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/masivo/ldap`,
        method: 'patch',
        body: {
          ids: rowSelectionModel,
          ldap: ldapValue,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      setRowSelectionModel([])
      refetchUsuarios()
    } catch (e) {
      imprimir('Error bulk LDAP', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setAlertaBulkLdapOpen(false)
    }
  }

  const ejecutarBulkEstado = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/masivo/estado`,
        method: 'patch',
        body: {
          ids: rowSelectionModel,
          estado: estadoValue,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      setRowSelectionModel([])
      refetchUsuarios()
    } catch (e) {
      imprimir('Error bulk estado', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setAlertaBulkEstadoOpen(false)
    }
  }

  const handleSortModelChange = (newSortModel: any) => {
    setSortModel(newSortModel)
  }

  const columns: ColumnDef<UsuarioCRUDType>[] = [
    {
      field: 'nroDocumento',
      headerName: 'Nro. Documento',
      flex: 1,
      maxWidth: 150,
      sortable: true,
      renderCell: ({ row }) => <Box>{row.persona?.nroDocumento ?? ''}</Box>,
    },
    {
      field: 'nombres',
      headerName: 'Nombres',
      flex: 1,
      sortable: true,
      renderCell: ({ row }) => (
        <Box>
          {`${row.persona?.nombres ?? ''} ${row.persona?.primerApellido ?? ''} ${row.persona?.segundoApellido ?? ''}`}
        </Box>
      ),
    },
    { field: 'usuario', headerName: 'Usuario', flex: 0.7, sortable: true },
    {
      field: 'estado',
      headerName: 'Estado',
      flex: 1,
      minWidth: 70,
      maxWidth: 100,
      sortable: true,
      renderCell: ({ value }) => (
        <CustomMensajeEstado
          titulo={value}
          descripcion={value}
          color={
            value == 'ACTIVO'
              ? 'success'
              : value == 'INACTIVO'
                ? 'error'
                : 'info'
          }
        />
      ),
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 250,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction={'row'} alignItems={'center'}>
          {permisos.update && (
            <CustomSwitch
              id={`cambiarEstadoUsuario-${row.id}`}
              titulo={row.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
              accion={() => abrirAlertaEstado(row)}
              name={
                row.estado == 'ACTIVO' ? 'Inactivar Usuario' : 'Activar Usuario'
              }
              color={row.estado == 'ACTIVO' ? 'success' : 'error'}
              marcado={row.estado == 'ACTIVO'}
              desactivado={
                row.estado == 'PENDIENTE' ||
                String(row.id) === String(usuarioAutenticado?.id)
              }
            />
          )}
          {permisos.update && ldapSistemaHabilitado && !isEmpresaAdmin && (
            <CustomSwitch
              id={`cambiarLdapUsuario-${row.id}`}
              titulo={row.ldap ? 'Inhabilitar LDAP' : 'Habilitar LDAP'}
              accion={() => abrirAlertaLdap(row)}
              name={row.ldap ? 'Inhabilitar LDAP' : 'Habilitar LDAP'}
              color={'info'}
              marcado={!!row.ldap}
              desactivado={
                row.estado !== 'ACTIVO' ||
                String(row.id) === String(usuarioAutenticado?.id)
              }
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={`detallesUsuario-${row.id}`}
              name={'Detalle'}
              titulo={'Ver detalle'}
              color={'primary'}
              icono={'visibility'}
              accion={() => abrirModalVerDetallesDeUsuario(row)}
            />
          )}
          {(row.estado == 'ACTIVO' || row.estado == 'INACTIVO') && (
            <IconoTooltip
              id={`restablecerContrasena-${row.id}`}
              titulo={
                'Restablecer contraseña'
              }
              color={'info'}
              accion={() => abrirAlertaRestablecerContrasena(row)}
              desactivado={                
                String(row.id) === String(usuarioAutenticado?.id)
              }
              icono={'vpn_key'}
              name={'Restablecer contraseña'}
            />
          )}
          {row.estado == 'PENDIENTE' && (
            <IconoTooltip
              id={`reenviarCorreoActivacion-${row.id}`}
              titulo={'Reenviar correo de activación'}
              color={'info'}
              accion={() => abrirAlertaReenvioCorreo(row)}              
              desactivado={                
                String(row.id) === String(usuarioAutenticado?.id)
              }
              icono={'forward_to_inbox'}
              name={'Reenviar correo de activación'}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`editarUsuario-${row.id}`}
              name={'Usuario'}
              titulo={'Editar'}
              color={'primary'}
              icono={'edit'}
              desactivado={String(row.id) === String(usuarioAutenticado?.id)}
              accion={() => navegarAEditarUsuario(row)}
            />
          )}
        </Stack>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        icon='manage_accounts'
        title="Gestión de usuarios"
        subtitle="Gestión de cuentas de usuario y control de acceso al sistema."
        variant="h6"
        action={
          <Stack direction="row" spacing={1} alignItems="center">
            {permisos.create && (
              <Button id="agregarUsuario" variant="contained" size="small"
                startIcon={<Icono>add</Icono>} onClick={navegarANuevoUsuario}>
                Agregar
              </Button>
            )}
          </Stack>
        }
        onRefresh={refetchUsuarios}
        search={
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              size="small"
              placeholder="Buscar usuario..."
              value={filtroUsuario}
              onChange={(e) => { setFiltroUsuario(e.target.value); setPagina(1) }}
              sx={{ width: isMobile ? '100%' : 350, '& .MuiInputBase-root': { height: 31 } }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Icono>search</Icono></InputAdornment>,
              }}
            />
            <Button
              id="accionFiltrarUsuarioToggle"
              variant="outlined"
              size="small"
              startIcon={<Icono>filter_list</Icono>}
              onClick={() => toggleFiltroUsuarios()}
              title="Filtros avanzados"
            >
              Filtros
            </Button>
          </Stack>
        }
      />
      {rowSelectionModel.length > 0 && (
        <Card sx={{ p: 2, mb: 2, bgcolor: (theme) => alpha(theme.palette.primary.main, 0.05), border: (theme) => `1px solid ${theme.palette.primary.main}` }}>
          <Stack direction={isMobile ? 'column' : 'row'} justifyContent="space-between" alignItems="center" spacing={2}>
            <Typography variant="body1" fontWeight="bold">
              {rowSelectionModel.length} usuarios seleccionados
            </Typography>
            <Stack direction="row" spacing={1}>
              {ldapSistemaHabilitado && !isEmpresaAdmin && (
                <>
                  <Button
                    variant="outlined"
                    color="primary"
                    size="small"
                    startIcon={<Icono>vpn_key</Icono>}
                    onClick={() => abrirConfirmacionBulkLdap(true)}
                  >
                    Habilitar LDAP
                  </Button>
                  <Button
                    variant="outlined"
                    color="warning"
                    size="small"
                    startIcon={<Icono>vpn_key_off</Icono>}
                    onClick={() => abrirConfirmacionBulkLdap(false)}
                  >
                    Inhabilitar LDAP
                  </Button>
                </>
              )}
              <Button
                variant="outlined"
                color="success"
                size="small"
                startIcon={<Icono>check_circle</Icono>}
                onClick={() => abrirConfirmacionBulkEstado('ACTIVO')}
              >
                Activar
              </Button>
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<Icono>cancel</Icono>}
                onClick={() => abrirConfirmacionBulkEstado('INACTIVO')}
              >
                Inactivar
              </Button>
            </Stack>
          </Stack>
        </Card>
      )}
      {mostrarFiltroUsuarios && (
        <FiltroUsuarios
          filtroUsuario={filtroUsuario}
          accionCorrecta={(filtros) => {
            setPagina(1)
            setLimite(25)
            setFiltroUsuario(filtros.usuario)
          }}
          accionCerrar={() => {
            setMostrarFiltroUsuarios(false)
            setFiltroUsuario('')
          }}
        />
      )}
      {errorUsuarios ? (
        <Box sx={{ mt: 2 }}>
          <ErrorDisplay
            message={InterpreteMensajes(errorUsuarios)}
            onRetry={() => refetchUsuarios()}
          />
        </Box>
      ) : (
        <CustomDatagrid
          rows={usuariosData?.filas || []}
          columns={columns}
          loading={loadingUsuarios}
          paginationModel={{
            page: pagina - 1,
            pageSize: limite,
          }}
          rowCount={usuariosData?.total || 0}
          onPaginationModelChange={(model) => {
            setPagina(model.page + 1)
            setLimite(model.pageSize)
          }}
          sortModel={sortModel}
          onSortModelChange={handleSortModelChange}
          emptyIcon="manage_accounts"
          emptyTitle="No hay usuarios"
          emptyDescription="Aquí aparecerán los usuarios registrados en el sistema."
          canAdd={permisos.create}
          onAdd={() => router.push('/admin/usuarios/nuevo')}
          addLabel="Nuevo Usuario"
          checkboxSelection={permisos.update}
          onRowSelectionModelChange={(newSelectionModel) => {
            setRowSelectionModel(newSelectionModel as any[])
          }}
          rowSelectionModel={rowSelectionModel}
        />
      )}
      {modalUsuarioDetalleOpen && (
        <ModalUsuarioDetalle
          isOpen={modalUsuarioDetalleOpen}
          onClose={() => setModalUsuarioDetalleOpen(false)}
          usuario={usuarioSeleccionado}
        />
      )}
      {alertaEstadoOpen && (
        <AlertaEstadoUsuario
          isOpen={alertaEstadoOpen}
          onClose={() => setAlertaEstadoOpen(false)}
          usuario={usuarioSeleccionado}
          onSuccess={() => refetchUsuarios()}
        />
      )}
      {alertaRestablecerContrasenaOpen && (
        <AlertaRestablecerContrasena
          isOpen={alertaRestablecerContrasenaOpen}
          onClose={() => setAlertaRestablecerContrasenaOpen(false)}
          usuario={usuarioSeleccionado}
          onSuccess={() => refetchUsuarios()}
        />
      )}
      {alertaReenvioCorreoOpen && (
        <AlertaReenvioCorreo
          isOpen={alertaReenvioCorreoOpen}
          onClose={() => setAlertaReenvioCorreoOpen(false)}
          usuario={usuarioSeleccionado}
          onSuccess={() => refetchUsuarios()}
        />
      )}
      {alertaLdapOpen && (
        <AlertaLdapUsuario
          isOpen={alertaLdapOpen}
          onClose={() => setAlertaLdapOpen(false)}
          usuario={usuarioSeleccionado}
          onSuccess={() => refetchUsuarios()}
        />
      )}
      {alertaBulkLdapOpen && (
        <ConfirmDialog
          isOpen={alertaBulkLdapOpen}
          title="Confirmar acción masiva LDAP"
          message={`¿Está seguro de ${
            ldapValue ? 'habilitar' : 'deshabilitar'
          } la autenticación LDAP para los ${rowSelectionModel.length} usuarios seleccionados?`}
          onConfirm={ejecutarBulkLdap}
          onCancel={() => setAlertaBulkLdapOpen(false)}
          confirmText="Confirmar"
        />
      )}
      {alertaBulkEstadoOpen && (
        <ConfirmDialog
          isOpen={alertaBulkEstadoOpen}
          title="Confirmar acción masiva de estado"
          message={`¿Está seguro de cambiar el estado a ${
            estadoValue === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO'
          } para los ${rowSelectionModel.length} usuarios seleccionados?`}
          onConfirm={ejecutarBulkEstado}
          onCancel={() => setAlertaBulkEstadoOpen(false)}
          confirmText="Confirmar"
        />
      )}
    </>
  )
}
