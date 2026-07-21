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
import { EmpresaType } from '../types/EmpresaType'
import { ModalEmpresa } from './ModalEmpresa'
import { CustomSwitch } from '@/components/botones/CustomSwitch'
import { ModalAutorizarEmpresa } from './ModalAutorizarEmpresa'

const logoUrl = (id: string) => `${Constantes.baseUrl}/empresas/${id}/logo`

export function EmpresasDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario } = useAuth()
  const { Alerta } = useAlerts()
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [pagina, setPagina] = useState(1)
  const [limite, setLimite] = useState(25)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<EmpresaType | null>(null)
  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openAutorizar, setOpenAutorizar] = useState(false)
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

  const obtenerEmpresas = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/empresas`,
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
    queryKey: ['empresas-crud', pagina, limite, search, sortModel],
    queryFn: obtenerEmpresas,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  const cambiarEstado = async (row: EmpresaType) => {
    const nuevoEstado = row.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    if (
      !window.confirm(
        `¿Está seguro de cambiar el estado de la empresa ${row.nombre} a ${nuevoEstado}?`
      )
    )
      return

    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/empresas/${row.id}/${
          row.estado === 'ACTIVO' ? 'inactivar' : 'activar'
        }`,
        method: 'patch',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error al cambiar estado de empresa', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const columns: ColumnDef<EmpresaType>[] = [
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
          <Icono>business</Icono>
        </Avatar>
      ),
    },
    { field: 'codigo', headerName: 'Código', width: 100, sortable: true },
    { field: 'sigla', headerName: 'Sigla', width: 100, sortable: true },
    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 170 },
    {
      field: 'descripcion',
      headerName: 'Descripción',
      flex: 1.5,
      minWidth: 220,
      renderCell: ({ row }: { row: EmpresaType }) => row.descripcion || '-',
    },
    {
      field: 'tipoEmpresa',
      headerName: 'Tipo',
      width: 130,
      sortable: true,
      renderCell: ({ row }: { row: EmpresaType }) => row.tipoEmpresa || 'GENERAL',
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      renderCell: ({ row }: { row: EmpresaType }) => (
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
      width: 180,
      sortable: false,
      renderCell: ({ row }: { row: EmpresaType }) => (
        <Stack direction="row" spacing={0.5} alignItems="center">
          {permisos.update && (
            <CustomSwitch
              id={`cambiarEstadoEmpresa-${row.id}`}
              titulo={row.estado === 'ACTIVO' ? 'Inactivar' : 'Activar'}
              accion={() => cambiarEstado(row)}
              name={
                row.estado === 'ACTIVO'
                  ? 'Inactivar Empresa'
                  : 'Activar Empresa'
              }
              color={row.estado === 'ACTIVO' ? 'success' : 'error'}
              marcado={row.estado === 'ACTIVO'}
              desactivado={loadingAction}
            />
          )}
          {permisos.read && (
            <IconoTooltip
              id={`view-${row.id}`}
              name="Ver empresa"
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
              name="Editar empresa"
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
              id={`autorizar-${row.id}`}
              name="Autorizar aplicaciones y roles"
              titulo="Autorizar"
              icono="security"
              desactivado={loadingAction}
              accion={() => {
                setSelected(row)
                setOpenAutorizar(true)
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
        title="Gestión de Empresas"
        subtitle="Registro y administración de las empresas afiliadas al sistema."
        icon="business"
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
        emptyIcon="business"
        emptyTitle="No hay empresas"
        emptyDescription="Aquí aparecerán las empresas registradas."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nueva Empresa"
      />

      {openForm && (
        <ModalEmpresa
          isOpen
          empresa={selected}
          onClose={() => setOpenForm(false)}
          onSuccess={() => refetch()}
        />
      )}

      {openAutorizar && selected && (
        <ModalAutorizarEmpresa
          isOpen
          empresa={selected}
          onClose={() => setOpenAutorizar(false)}
          onSuccess={() => refetch()}
        />
      )}

      {openDetalle && selected && (
        <Dialog
          open={openDetalle}
          onClose={() => setOpenDetalle(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle sx={{ m: 0, p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              src={selected.logoPath ? logoUrl(selected.id) : undefined}
              variant="rounded"
              sx={{ width: 52, height: 52, bgcolor: 'primary.main' }}
            >
              <Icono>business</Icono>
            </Avatar>
            <Box>
              <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
                {selected.nombre}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                Sigla: {selected.sigla} | Tipo: {selected.tipoEmpresa || 'GENERAL'}
              </Typography>
            </Box>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              
              {/* Fila 1: ID & Estado */}
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                    <Icono sx={{ fontSize: '1rem' }}>fingerprint</Icono> ID DE REGISTRO
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'action.hover', p: 1, borderRadius: 1, wordBreak: 'break-all', mt: 0.5 }}>
                    {selected.id}
                  </Typography>
                </Box>
                
                <Box sx={{ flex: 0.8 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                    <Icono sx={{ fontSize: '1rem' }}>toggle_on</Icono> ESTADO
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip
                      label={selected.estado}
                      color={selected.estado === 'ACTIVO' ? 'success' : 'error'}
                      size="small"
                    />
                  </Box>
                </Box>
              </Box>

              {/* Fila 2: Código & Tipo */}
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                    <Icono sx={{ fontSize: '1rem' }}>corporate_fare</Icono> CÓDIGO INSTITUCIONAL
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                    {selected.codigo || '-'}
                  </Typography>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                    <Icono sx={{ fontSize: '1rem' }}>category</Icono> CLASIFICACIÓN
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                    {selected.tipoEmpresa || 'GENERAL'}
                  </Typography>
                </Box>
              </Box>

              {/* Fila 3: Descripción */}
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                  <Icono sx={{ fontSize: '1rem' }}>description</Icono> DESCRIPCIÓN O NOTAS
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, bgcolor: 'action.hover', p: 1.5, borderRadius: 1, minHeight: 60, lineHeight: 1.5 }}>
                  {selected.descripcion || 'Sin descripción registrada.'}
                </Typography>
              </Box>

            </Box>
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setOpenDetalle(false)} variant="outlined">
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  )
}
