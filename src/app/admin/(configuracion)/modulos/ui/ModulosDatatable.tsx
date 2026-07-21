'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'

import { ModuloCRUDType } from '@/app/admin/(configuracion)/modulos/types/CrearEditarModulosType'

import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { Constantes } from '@/config/Constantes'
import { CasbinTypes } from '@/types'

import {
  Box,
  Button,
  Chip,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import { PageHeader } from '@/components/ui/PageHeader'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDatagrid, ColumnDef } from '@/components/datagrid/CustomDataGrid'

import { ModalModulo } from './ModalModulo'
import { ModalModuloDetalle } from './ModalModuloDetalle'
import { AlertaEstadoModulo } from './AlertaEstadoModulo'

import { extraerFilas } from '@/utils'

export function ModulosDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario, actualizarPerfilCompleto } = useAuth()
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  /* STATES */

  const [pagina, setPagina] = useState(1)
  const [limite, setLimite] = useState(25)
  const [search, setSearch] = useState('')

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  const [selected, setSelected] = useState<ModuloCRUDType | null>(null)
  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openEstado, setOpenEstado] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [secciones, setSecciones] = useState<ModuloCRUDType[]>([])
  const [tipoNuevo, setTipoNuevo] = useState<'modulo' | 'seccion'>('modulo')

  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([{ field: 'propiedades.orden', sort: 'asc' }])

  /* PERMISOS */

  const definirPermisos = useCallback(async () => {
    const p = await permisoUsuario(pathname)
    setPermisos(p)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos()
  }, [definirPermisos])

  /* FETCH */

  const obtenerModulos = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/modulos`,
      params: {
        pagina,
        limite,
        filtro: search || undefined,
        ordenar: sortModel[0]?.field || 'orden',
        direccion: sortModel[0]?.sort || 'asc',
      },
    })

    return {
      filas: extraerFilas(res, ['datos.filas', 'datos.data']),
      total: (res as any)?.datos?.total || 0,
    }
  }

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['modulos', pagina, limite, search, sortModel],
    queryFn: obtenerModulos,
    placeholderData: keepPreviousData,
  })

  const { data: seccionesData, refetch: refetchSecciones } = useQuery({
    queryKey: ['secciones'],
    queryFn: async () => {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/modulos`,
        params: { pagina: 1, limite: 50 },
      })
      const todos = respuesta.datos?.filas || []
      return todos.filter((item: any) => !item.modulo)
    },
  })

  useEffect(() => {
    if (seccionesData) {
      setSecciones(seccionesData)
    }
  }, [seccionesData])

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  /* COLUMNAS */

  const columns: ColumnDef<ModuloCRUDType>[] = [
    {
      field: 'propiedades.orden',
      headerName: 'Orden',
      width: 100,
      renderCell: ({ row }) => row?.propiedades?.orden,
    },

    {
      field: 'label',
      headerName: 'Label',
      flex: 1,
      minWidth: 150,
      renderCell: ({ row }) => (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ height: '100%' }}
        >
          {row?.propiedades?.icono && (
            <Icono className="text-base">{row.propiedades.icono}</Icono>
          )}
          <Typography variant="body2">{row.label}</Typography>
        </Stack>
      ),
    },

    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 150 },

    {
      field: 'descripcion',
      headerName: 'Descripción',
      flex: 1,
      minWidth: 200,
      renderCell: ({ row }) => row?.propiedades?.descripcion,
    },

    { field: 'url', headerName: 'URL', flex: 1, minWidth: 150 },

    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      renderCell: ({ row }) => (
        <Chip
          label={row.estado}
          color={
            row.estado === 'ACTIVO'
              ? 'success'
              : row.estado === 'INACTIVO'
                ? 'error'
                : 'info'
          }
          size="small"
        />
      ),
    },

    {
      field: 'acciones',
      headerName: 'Acciones',
      width: 150,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack
          direction="row"
          spacing={1}
          justifyContent="center"
          alignItems="center"
          sx={{ height: '100%' }}
        >
          {permisos.read && (
            <IconoTooltip
              id={`view-${row.id}`}
              titulo="Ver"
              icono="visibility"
              color="primary"
              accion={() => {
                setSelected(row)
                setOpenDetalle(true)
              }}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`status-${row.id}`}
              titulo="Cambiar Estado"
              icono="refresh"
              color={row.estado === 'ACTIVO' ? 'success' : 'error'}
              accion={() => {
                setSelected(row)
                setOpenEstado(true)
              }}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`edit-${row.id}`}
              titulo="Editar"
              icono="edit"
              color="success"
              accion={() => {
                setSelected(row)
                setOpenForm(true)
              }}
            />
          )}
        </Stack>
      ),
    },
  ]

  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleCloseMenu = () => {
    setAnchorEl(null)
  }

  /* RENDER */

  return (
    <Box>
      <PageHeader
        title="Gestión de Módulos"
        subtitle="Administración de los módulos y secciones que componen la aplicación."
        icon="widgets"
        variant="h6"
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {permisos.create && (
              <>
                <Button variant="contained" size="small" startIcon={<Icono>add</Icono>} onClick={handleOpenMenu}>
                  Agregar
                </Button>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseMenu}>
                  <MenuItem onClick={() => { setSelected(null); setTipoNuevo('modulo'); setOpenForm(true); handleCloseMenu() }}>
                    <ListItemIcon><Icono>description</Icono></ListItemIcon>
                    <ListItemText primary="Nuevo módulo" />
                  </MenuItem>
                  <MenuItem onClick={() => { setSelected(null); setTipoNuevo('seccion'); setOpenForm(true); handleCloseMenu() }}>
                    <ListItemIcon><Icono>assignment</Icono></ListItemIcon>
                    <ListItemText primary="Nueva sección" />
                  </MenuItem>
                </Menu>
              </>
            )}
          </Stack>
        }
        onRefresh={refetch}
        search={
          <TextField
            size="small"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPagina(1)
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icono>search</Icono>
                </InputAdornment>
              ),
            }}
            sx={{ width: isMobile ? '100%' : 350, '& .MuiInputBase-root': { height: 31 } }}
          />
        }
      />

      <CustomDatagrid
        rows={filas}
        columns={columns}
        loading={isFetching}
        paginationModel={{
          page: pagina - 1,
          pageSize: limite,
        }}
        rowCount={total}
        onPaginationModelChange={(model) => {
          setPagina(model.page + 1)
          setLimite(model.pageSize)
        }}
        sortModel={sortModel}
        onSortModelChange={(model) => setSortModel(model as any)}
        emptyIcon="widgets"
        emptyTitle="No hay módulos"
        emptyDescription="Aquí aparecerán los módulos y secciones del sistema."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setTipoNuevo('modulo')
          setOpenForm(true)
        }}
        addLabel="Nuevo Módulo"
      />

      {/* MODALES */}

      {openDetalle && (
        <ModalModuloDetalle
          isOpen
          modulo={selected}
          onClose={() => setOpenDetalle(false)}
        />
      )}

      {openForm && (
        <ModalModulo
          isOpen
          modulo={selected}
          modulos={secciones}
          tipoNuevo={tipoNuevo}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            // Refrescar datos y secciones
            Promise.all([refetch(), refetchSecciones()]).then(() => {
              actualizarPerfilCompleto()
            })
          }}
        />
      )}

      {openEstado && (
        <AlertaEstadoModulo
          isOpen
          modulo={selected}
          onClose={() => setOpenEstado(false)}
          onSuccess={() => {
            setOpenEstado(false)
            refetch()
            actualizarPerfilCompleto()
          }}
        />
      )}
    </Box>
  )
}
