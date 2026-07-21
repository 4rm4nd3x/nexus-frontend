'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import {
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
  IconButton,
  Tooltip,
  Avatar,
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
import { CustomSwitch } from '@/components/botones/CustomSwitch'
import {
  ClienteApiType,
  ClienteApiConsumoType,
} from '../types/ClienteApiType'
import { ModalClienteApi } from './ModalClienteApi'

export function ClientesApiDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario } = useAuth()
  const { Alerta } = useAlerts()
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [pagina, setPagina] = useState(1)
  const [limite, setLimite] = useState(25)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<ClienteApiType | null>(null)
  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openToken, setOpenToken] = useState(false)
  const [tokenGenerado, setTokenGenerado] = useState('')
  const [openConsumos, setOpenConsumos] = useState(false)
  const [consumosPagina, setConsumosPagina] = useState(1)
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

  const obtenerClientesApi = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/clientes-api`,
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
    queryKey: ['clientes-api', pagina, limite, search, sortModel],
    queryFn: obtenerClientesApi,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  const generarToken = async (row: ClienteApiType) => {
    try {
      setLoadingAction(true)
      const resp = await sesionPeticion<any>({
        url: `${Constantes.baseUrl}/clientes-api/${row.id}/token`,
        method: 'post',
      })
      setSelected(row)
      setTokenGenerado(resp?.datos?.token || '')
      setOpenToken(true)
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
    } catch (error) {
      imprimir('Error generando token', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const revocarToken = async (row: ClienteApiType) => {
    if (
      !window.confirm(
        `¿Está seguro de revocar el token del cliente ${row.nombre}? El cliente no podrá consumir la API hasta que se le genere un nuevo token.`
      )
    )
      return

    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/clientes-api/${row.id}/token/revocar`,
        method: 'post',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error revocando token', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const cambiarEstado = async (row: ClienteApiType) => {
    const nuevoEstado = row.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    if (
      !window.confirm(
        `¿Está seguro de cambiar el estado del cliente ${row.nombre} a ${nuevoEstado}?`
      )
    )
      return

    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/clientes-api/${row.id}/${
          row.estado === 'ACTIVO' ? 'inactivar' : 'activar'
        }`,
        method: 'patch',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error al cambiar estado del cliente API', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const columns: ColumnDef<ClienteApiType>[] = [
    {
      field: 'icon',
      headerName: '',
      width: 56,
      sortable: false,
      renderCell: () => (
        <Avatar variant="rounded" sx={{ bgcolor: 'primary.main' }}>
          <Icono>api</Icono>
        </Avatar>
      ),
    },
    { field: 'id', headerName: 'Id', flex: 0.7, minWidth: 80 },
    { field: 'nombre', headerName: 'Nombre', flex: 1.2, minWidth: 170 },
    {
      field: 'descripcion',
      headerName: 'Descripción',
      flex: 1,
      minWidth: 180,
      renderCell: ({ row }) => row.descripcion || '-',
    },
    {
      field: 'consumoHabilitado',
      headerName: 'Consumo',
      width: 100,
      renderCell: ({ row }) => (
        <Chip
          label={row.consumoHabilitado ? 'Habilitado' : 'Deshabilitado'}
          color={row.consumoHabilitado ? 'success' : 'error'}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: 'tokenExpiracion',
      headerName: 'Expiración Token',
      flex: 1,
      minWidth: 150,
      renderCell: ({ row }) => {
        if (!row.tokenExpiracion) {
          return (
            <Chip label="Indefinido" color="info" size="small" variant="outlined" />
          )
        }
        const exp = new Date(row.tokenExpiracion)
        const ahora = new Date()
        const expirado = exp < ahora
        return (
          <Chip
            label={exp.toLocaleDateString('es-BO')}
            color={expirado ? 'error' : 'warning'}
            size="small"
            variant="outlined"
          />
        )
      },
    },
    {
      field: 'ultimoConsumo',
      headerName: 'Último Consumo',
      flex: 1,
      minWidth: 140,
      renderCell: ({ row }) => {
        if (!row.ultimoConsumo) return '-'
        return new Date(row.ultimoConsumo).toLocaleString('es-BO')
      },
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 100,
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
      width: 280,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5} alignItems="center">
          {permisos.update && (
            <CustomSwitch
              id={`cambiarEstado-${row.id}`}
              titulo={row.estado === 'ACTIVO' ? 'Inactivar' : 'Activar'}
              accion={() => cambiarEstado(row)}
              name={
                row.estado === 'ACTIVO'
                  ? 'Inactivar Cliente'
                  : 'Activar Cliente'
              }
              color={row.estado === 'ACTIVO' ? 'success' : 'error'}
              marcado={row.estado === 'ACTIVO'}
              desactivado={loadingAction}
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={`view-${row.id}`}
              name="Ver cliente"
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
              name="Editar cliente"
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
              id={`token-${row.id}`}
              name="Generar token"
              titulo="Generar Token"
              icono="vpn_key"
              desactivado={loadingAction}
              accion={() => generarToken(row)}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`revoke-${row.id}`}
              name="Revocar token"
              titulo="Revocar Token"
              icono="block"
              desactivado={loadingAction}
              accion={() => revocarToken(row)}
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={`consumos-${row.id}`}
              name="Ver consumos"
              titulo="Consumos"
              icono="analytics"
              accion={() => {
                setSelected(row)
                setConsumosPagina(1)
                setOpenConsumos(true)
              }}
            />
          )}
        </Stack>
      ),
    },
  ]

  return (
    <Box>
      <PageHeader
        title="Gestión de Clientes API"
        subtitle="Administración de clientes externos y tokens de acceso a la API."
        icon="api"
        variant="h6"
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {permisos.create && (
              <Button
                variant="contained"
                size="small"
                startIcon={<Icono>add</Icono>}
                onClick={() => {
                  setSelected(null)
                  setOpenForm(true)
                }}
              >
                Agregar
              </Button>
            )}
          </Stack>
        }
        onRefresh={refetch}
        search={
          <TextField
            size="small"
            placeholder="Buscar..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPagina(1)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icono>search</Icono>
                </InputAdornment>
              ),
            }}
            sx={{
              width: isMobile ? '100%' : 350,
              '& .MuiInputBase-root': { height: 31 },
            }}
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
        emptyIcon="api"
        emptyTitle="No hay clientes API"
        emptyDescription="Aquí aparecerán los clientes API registrados."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nuevo Cliente API"
      />

      {openForm && (
        <ModalClienteApi
          isOpen
          cliente={selected}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            refetch()
          }}
        />
      )}

      {/* Modal Detalle */}
      <Dialog
        open={openDetalle}
        onClose={() => setOpenDetalle(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            m: 0,
            p: 2.5,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Avatar
            variant="rounded"
            sx={{ width: 52, height: 52, bgcolor: 'primary.main' }}
          >
            <Icono>api</Icono>
          </Avatar>
          <Box>
            <Typography
              variant="h6"
              component="div"
              sx={{ fontWeight: 'bold', lineHeight: 1.2 }}
            >
              {selected?.nombre}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 0.5 }}
            >
              Detalles del cliente API
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box
              sx={{
                display: 'flex',
                gap: 3,
                flexDirection: { xs: 'column', sm: 'row' },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    letterSpacing: '0.05em',
                  }}
                >
                  <Icono sx={{ fontSize: '1rem' }}>fingerprint</Icono> ID
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'monospace',
                    bgcolor: 'action.hover',
                    p: 1,
                    borderRadius: 1,
                    wordBreak: 'break-all',
                    mt: 0.5,
                  }}
                >
                  {selected?.id}
                </Typography>
              </Box>
              <Box sx={{ flex: 0.8 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    letterSpacing: '0.05em',
                  }}
                >
                  <Icono sx={{ fontSize: '1rem' }}>toggle_on</Icono> ESTADO
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={selected?.estado}
                    color={
                      selected?.estado === 'ACTIVO' ? 'success' : 'error'
                    }
                    size="small"
                  />
                </Box>
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                gap: 3,
                flexDirection: { xs: 'column', sm: 'row' },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    letterSpacing: '0.05em',
                  }}
                >
                  <Icono sx={{ fontSize: '1rem' }}>vpn_key</Icono> CONSUMO
                </Typography>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    label={
                      selected?.consumoHabilitado
                        ? 'Habilitado'
                        : 'Deshabilitado'
                    }
                    color={
                      selected?.consumoHabilitado ? 'success' : 'error'
                    }
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    letterSpacing: '0.05em',
                  }}
                >
                  <Icono sx={{ fontSize: '1rem' }}>schedule</Icono>{' '}
                  EXPIRACIÓN TOKEN
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                  {selected?.tokenExpiracion
                    ? new Date(selected.tokenExpiracion).toLocaleString('es-BO')
                    : 'Indefinido'}
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  letterSpacing: '0.05em',
                }}
              >
                <Icono sx={{ fontSize: '1rem' }}>description</Icono>{' '}
                DESCRIPCIÓN
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  mt: 0.5,
                  bgcolor: 'action.hover',
                  p: 1.5,
                  borderRadius: 1,
                  minHeight: 60,
                  lineHeight: 1.5,
                }}
              >
                {selected?.descripcion || 'Sin descripción registrada.'}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  letterSpacing: '0.05em',
                  mb: 1,
                }}
              >
                <Icono sx={{ fontSize: '1rem' }}>route</Icono>{' '}
                RUTAS PERMITIDAS
              </Typography>
              <Stack
                direction="row"
                spacing={0.5}
                flexWrap="wrap"
                useFlexGap
                sx={{ mt: 0.5 }}
              >
                {selected?.rutasPermitidas?.length ? (
                  selected.rutasPermitidas.map((ruta, index) => (
                    <Chip
                      key={index}
                      label={ruta}
                      color="primary"
                      variant="outlined"
                      size="small"
                      sx={{ m: '2px !important' }}
                    />
                  ))
                ) : (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontStyle: 'italic' }}
                  >
                    Sin restricción de rutas
                  </Typography>
                )}
              </Stack>
            </Box>

            {selected?.ultimoConsumo && (
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    letterSpacing: '0.05em',
                  }}
                >
                  <Icono sx={{ fontSize: '1rem' }}>history</Icono>{' '}
                  ÚLTIMO CONSUMO
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {new Date(selected.ultimoConsumo).toLocaleString('es-BO')}
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setOpenDetalle(false)}
            variant="outlined"
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Token Generado */}
      <Dialog
        open={openToken}
        onClose={() => {
          setOpenToken(false)
          setTokenGenerado('')
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Token generado exitosamente</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Copie y guarde este token. No volverá a mostrarse.
          </Typography>
          <TextField
            value={tokenGenerado}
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
              await navigator.clipboard.writeText(tokenGenerado)
              Alerta({ mensaje: 'Token copiado al portapapeles', variant: 'success' })
            }}
          >
            Copiar
          </Button>
          <Button
            onClick={() => {
              setOpenToken(false)
              setTokenGenerado('')
            }}
          >
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Consumos */}
      <Dialog
        open={openConsumos}
        onClose={() => setOpenConsumos(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <Icono>analytics</Icono>
          Consumos de {selected?.nombre}
        </DialogTitle>
        <DialogContent dividers>
          <ConsumosTabla
            clienteApiId={selected?.id || ''}
            pagina={consumosPagina}
            setPagina={setConsumosPagina}
            sesionPeticion={sesionPeticion}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConsumos(false)}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

function ConsumosTabla({
  clienteApiId,
  pagina,
  setPagina,
  sesionPeticion,
}: {
  clienteApiId: string
  pagina: number
  setPagina: (p: number) => void
  sesionPeticion: any
}) {
  const [limite, setLimite] = useState(10)

  const obtenerConsumos = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/clientes-api/${clienteApiId}/consumos`,
      params: { pagina, limite },
    })
    return {
      filas: extraerFilas(res, ['datos.filas', 'datos.data']),
      total: (res as any)?.datos?.total || 0,
    }
  }

  const { data, isFetching } = useQuery({
    queryKey: ['consumos-cliente-api', clienteApiId, pagina, limite],
    queryFn: obtenerConsumos,
    placeholderData: keepPreviousData,
    enabled: !!clienteApiId,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  const columns: ColumnDef<ClienteApiConsumoType>[] = [
    { field: 'fechaConsumo', headerName: 'Fecha', flex: 1, minWidth: 160,
      renderCell: ({ row }) => new Date(row.fechaConsumo).toLocaleString('es-BO')
    },
    { field: 'metodo', headerName: 'Método', width: 90,
      renderCell: ({ row }) => (
        <Chip label={row.metodo} size="small" color="primary" variant="outlined" />
      )
    },
    { field: 'ruta', headerName: 'Ruta', flex: 2, minWidth: 250 },
    { field: 'statusCode', headerName: 'Status', width: 80,
      renderCell: ({ row }) => {
        if (!row.statusCode) return '-'
        const color = row.statusCode < 400 ? 'success' : row.statusCode < 500 ? 'warning' : 'error'
        return <Chip label={row.statusCode} size="small" color={color} variant="outlined" />
      }
    },
    { field: 'ip', headerName: 'IP', width: 130, renderCell: ({ row }) => row.ip || '-' },
  ]

  return (
    <CustomDatagrid
      rows={filas}
      columns={columns}
      loading={isFetching}
      paginationModel={{ page: pagina - 1, pageSize: limite }}
      rowCount={total}
      onPaginationModelChange={(model) => {
        setPagina(model.page + 1)
        setLimite(model.pageSize)
      }}
      sortModel={[{ field: 'fechaConsumo', sort: 'desc' }]}
      onSortModelChange={() => {}}
      emptyIcon="analytics"
      emptyTitle="Sin consumos"
      emptyDescription="Este cliente aún no ha realizado consumos a la API."
    />
  )
}
