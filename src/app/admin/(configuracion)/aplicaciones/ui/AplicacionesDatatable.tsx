'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'
import { useAlerts, useSession } from '@/hooks'
import { CasbinTypes } from '@/types'
import { extraerFilas, InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { Icono } from '@/components/Icono'
import { PageHeader } from '@/components/ui/PageHeader'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDatagrid, ColumnDef } from '@/components/datagrid/CustomDataGrid'
import { AplicacionType } from '../types/AplicacionType'
import { ModalAplicacion } from './ModalAplicacion'
import { CustomSwitch } from '@/components/botones/CustomSwitch'

const logoUrl = (id: string) => `${Constantes.baseUrl}/aplicaciones/${id}/logo`

export function AplicacionesDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario } = useAuth()
  const { Alerta } = useAlerts()
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [pagina, setPagina] = useState(1)
  const [limite, setLimite] = useState(25)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<AplicacionType | null>(null)
  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [loadingAction, setLoadingAction] = useState(false)

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([{ field: 'nombre', sort: 'asc' }])

  const definirPermisos = useCallback(async () => {
    const p = await permisoUsuario(pathname)
    setPermisos(p)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos()
  }, [definirPermisos])

  const obtenerAplicaciones = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/aplicaciones`,
      params: {
        pagina,
        limite,
        filtro: search || undefined,
        orden:
          sortModel[0]?.sort === 'desc'
            ? `-${sortModel[0]?.field || 'nombre'}`
            : sortModel[0]?.field || 'nombre',
      },
    })

    return {
      filas: extraerFilas(res, ['datos.filas', 'datos.data']),
      total: (res as any)?.datos?.total || 0,
    }
  }

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['aplicaciones', pagina, limite, search, sortModel],
    queryFn: obtenerAplicaciones,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  const generarApiKey = async (row: AplicacionType) => {
    try {
      setLoadingAction(true)
      const resp = await sesionPeticion<any>({
        url: `${Constantes.baseUrl}/aplicaciones/${row.id}/api-key`,
        method: 'post',
      })
      setSelected(row)
      setApiKey(resp?.datos?.apiKey || '')
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
    } catch (error) {
      imprimir('Error API key', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const sincronizar = async (row: AplicacionType) => {
    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones/${row.id}/sincronizar`,
        method: 'post',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error sincronización', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const sincronizarUsuarios = async (row: AplicacionType) => {
    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones/${row.id}/sincronizar/usuarios`,
        method: 'post',
      })
      const mensaje = InterpreteMensajes(resp)
      if (mensaje.includes('segundo plano') || mensaje.includes('segundo_plano')) {
        Alerta({ mensaje: mensaje, variant: 'info' })
        
        // Abrir conexión SSE para escuchar la finalización
        const eventSource = new EventSource(`${Constantes.baseUrl}/aplicaciones/${row.id}/sincronizar/stream`, {
          withCredentials: true
        });
        
        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.status === 'COMPLETED') {
              Alerta({ mensaje: `Sincronización de usuarios de ${row.nombre} finalizada con éxito.`, variant: 'success' });
              refetch();
              eventSource.close();
              setLoadingAction(false);
            } else if (data.status === 'ERROR') {
              Alerta({ mensaje: `Error al sincronizar usuarios de ${row.nombre}: ${data.message}`, variant: 'error' });
              eventSource.close();
              setLoadingAction(false);
            }
          } catch (err) {
            imprimir('Error al analizar los datos del evento', err);
          }
        };

        eventSource.onerror = (err) => {
          imprimir('Error en EventSource', err);
          eventSource.close();
          setLoadingAction(false);
        };
      } else {
        Alerta({ mensaje: mensaje, variant: 'success' })
        refetch()
        setLoadingAction(false)
      }
    } catch (error) {
      imprimir('Error sincronización de usuarios', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
      setLoadingAction(false)
    }
  }

  const cambiarEstado = async (row: AplicacionType) => {
    const nuevoEstado = row.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    if (
      !window.confirm(
        `¿Está seguro de cambiar el estado de la aplicación ${row.nombre} a ${nuevoEstado}?`
      )
    )
      return

    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/aplicaciones/${row.id}/${
          row.estado === 'ACTIVO' ? 'inactivar' : 'activar'
        }`,
        method: 'patch',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error al cambiar estado de aplicación', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const columns: ColumnDef<AplicacionType>[] = [
    {
      field: 'logo',
      headerName: '',
      width: 72,
      sortable: false,
      renderCell: ({ row }) => (
        <Avatar
          src={row.logoPath ? logoUrl(row.id) : undefined}
          variant="rounded"
        >
          <Icono>apps</Icono>
        </Avatar>
      ),
    },
    { field: 'id', headerName: 'Id', flex: 1, minWidth: 170 },
    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 170 },
    {
      field: 'descripcion',
      headerName: 'Descripción',
      flex: 1,
      minWidth: 220,
      renderCell: ({ row }) => row.descripcion || '-',
    },
    {
      field: 'roles',
      headerName: 'Roles',
      flex: 1.5,
      minWidth: 220,
      sortable: false,
      renderCell: ({ row }: { row: AplicacionType }) => {
        const activeRoles =
          row.roles?.filter((item) => item.estado === 'ACTIVO') || []
        if (!activeRoles.length) return '-'
        return (
          <Stack
            direction="row"
            spacing={0.5}
            flexWrap="wrap"
            useFlexGap
            sx={{
              py: 0.5,
              alignItems: 'center',
            }}
          >
            {activeRoles.map((rol) => (
              <Chip
                key={rol.id}
                label={rol.nombre}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))}
          </Stack>
        )
      },
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      renderCell: ({ row }) => (
        <Chip
          label={row.estado}
          color={row.estado === 'ACTIVO' ? 'success' : 'error'}
          size="small"
        />
      ),
    },
    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 270,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5} alignItems="center">
          {permisos.update && (
            <CustomSwitch
              id={`cambiarEstadoApp-${row.id}`}
              titulo={row.estado === 'ACTIVO' ? 'Inactivar' : 'Activar'}
              accion={() => cambiarEstado(row)}
              name={
                row.estado === 'ACTIVO'
                  ? 'Inactivar Aplicación'
                  : 'Activar Aplicación'
              }
              color={row.estado === 'ACTIVO' ? 'success' : 'error'}
              marcado={row.estado === 'ACTIVO'}
              desactivado={loadingAction}
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={`view-${row.id}`}
              name="Ver aplicación"
              titulo="Ver"
              icono="visibility"
              accion={() => {
                setSelected(row)
                setOpenDetalle(true)
              }}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`edit-${row.id}`}
              name="Editar aplicación"
              titulo="Editar"
              icono="edit"
              desactivado={loadingAction}
              accion={() => {
                setSelected(row)
                setOpenForm(true)
              }}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`key-${row.id}`}
              name="Generar API key"
              titulo="Generar API-KEY"
              icono="vpn_key"
              desactivado={loadingAction}
              accion={() => generarApiKey(row)}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`sync-${row.id}`}
              name="Sincronizar aplicación"
              titulo="Sincronizar"
              icono="sync"
              desactivado={loadingAction}
              accion={() => sincronizar(row)}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`sync-users-${row.id}`}
              name="Sincronizar usuarios"
              titulo="Sincronizar Usuarios"
              icono="group_add"
              desactivado={loadingAction}
              accion={() => sincronizarUsuarios(row)}
            />
          )}
        </Stack>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Gestión de Aplicaciones"
        subtitle="Administración de las aplicaciones registradas en el ecosistema."
        icon='apps'
        variant="h6"
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {permisos.create && (
              <Button variant="contained" size="small" startIcon={<Icono>add</Icono>}
                onClick={() => { setSelected(null); setOpenForm(true) }}>Agregar</Button>
            )}
          </Stack>
        }
        onRefresh={refetch}
        search={
          <TextField
            size="small" placeholder="Buscar..." value={search}
            onChange={(event) => { setSearch(event.target.value); setPagina(1) }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Icono>search</Icono></InputAdornment> }}
            sx={{ width: isMobile ? '100%' : 350, '& .MuiInputBase-root': { height: 31 } }}
          />
        }
      />

      <CustomDatagrid
        rows={filas}
        columns={columns}
        loading={isFetching || loadingAction}
        paginationModel={{ page: pagina - 1, pageSize: limite }}
        rowCount={total}
        onPaginationModelChange={(model) => {
          setPagina(model.page + 1)
          setLimite(model.pageSize)
        }}
        sortModel={sortModel}
        onSortModelChange={(model) => setSortModel(model as any)}
        emptyIcon="apps"
        emptyTitle="No hay aplicaciones"
        emptyDescription="Aquí aparecerán las aplicaciones registradas."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nueva Aplicación"
      />

      {openForm && (
        <ModalAplicacion
          isOpen
          aplicacion={selected}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            refetch()
          }}
        />
      )}

      <Dialog
        open={openDetalle}
        onClose={() => setOpenDetalle(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ m: 0, p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={selected?.logoPath ? logoUrl(selected.id) : undefined}
            variant="rounded"
            sx={{ width: 52, height: 52, bgcolor: 'primary.main' }}
          >
            <Icono>settings_applications</Icono>
          </Avatar>
          <Box>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
              {selected?.nombre}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Detalles e información técnica de la aplicación
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            
            {/* Fila 1: ID & Estado */}
            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ flex: 1.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                  <Icono sx={{ fontSize: '1rem' }}>fingerprint</Icono> ID DE INTEGRACIÓN (UUID)
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'action.hover', p: 1, borderRadius: 1, wordBreak: 'break-all', mt: 0.5 }}>
                  {selected?.id}
                </Typography>
              </Box>
              
              <Box sx={{ flex: 0.8 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                  <Icono sx={{ fontSize: '1rem' }}>toggle_on</Icono> ESTADO
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={selected?.estado}
                    color={selected?.estado === 'ACTIVO' ? 'success' : 'error'}
                    size="small"
                  />
                </Box>
              </Box>
            </Box>

            {/* Fila 2: Ruta Aplicación & Ruta Servicio */}
            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                  <Icono sx={{ fontSize: '1rem' }}>web</Icono> RUTA APLICACIÓN (FRONTEND)
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                  {selected?.rutaAplicacion}
                </Typography>
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                  <Icono sx={{ fontSize: '1rem' }}>api</Icono> RUTA SERVICIO (BACKEND)
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                  {selected?.rutaServicio}
                </Typography>
              </Box>
            </Box>

            {/* Fila 3: Descripción */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>description</Icono> DESCRIPCIÓN
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, bgcolor: 'action.hover', p: 1.5, borderRadius: 1, minHeight: 60, lineHeight: 1.5 }}>
                {selected?.descripcion || 'Sin descripción registrada.'}
              </Typography>
            </Box>

            {/* Fila 4: Roles */}
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em', mb: 1 }}>
                <Icono sx={{ fontSize: '1rem' }}>admin_panel_settings</Icono> ROLES ASOCIADOS
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 0.5 }}>
                {selected?.roles?.length ? (
                  selected.roles.map((rol) => (
                    <Chip
                      key={rol.id}
                      label={rol.nombre}
                      color={rol.estado === 'ACTIVO' ? 'primary' : 'default'}
                      variant={rol.estado === 'ACTIVO' ? 'filled' : 'outlined'}
                      size="small"
                      sx={{ m: '2px !important' }}
                    />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    Sin roles sincronizados
                  </Typography>
                )}
              </Stack>
            </Box>

          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenDetalle(false)} variant="outlined">Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(apiKey)}
        onClose={() => setApiKey('')}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>API-KEY generada</DialogTitle>
        <DialogContent>
          <TextField
            value={apiKey}
            fullWidth
            multiline
            minRows={3}
            InputProps={{ readOnly: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button
            startIcon={<Icono>content_copy</Icono>}
            onClick={async () => {
              await navigator.clipboard.writeText(apiKey)
              Alerta({ mensaje: 'API-KEY copiada', variant: 'success' })
            }}
          >
            Copiar
          </Button>
          <Button onClick={() => setApiKey('')}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
