'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import {
  Box,
  Button,
  Chip,
  InputAdornment,
  Stack,
  TextField,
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
import { CustomSwitch } from '@/components/botones/CustomSwitch'
import { TipoEmpresaType } from '../types/TipoEmpresaType'
import { ModalTipoEmpresa } from './ModalTipoEmpresa'

export function TiposEmpresaDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario } = useAuth()
  const { Alerta } = useAlerts()
  const pathname = usePathname()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [pagina, setPagina] = useState(1)
  const [limite, setLimite] = useState(25)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<TipoEmpresaType | null>(null)
  const [openForm, setOpenForm] = useState(false)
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

  const obtenerTiposEmpresa = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/tipos-empresa`,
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
    queryKey: ['tipos-empresa-crud', pagina, limite, search, sortModel],
    queryFn: obtenerTiposEmpresa,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  const cambiarEstado = async (row: TipoEmpresaType) => {
    const nuevoEstado = row.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO'
    if (
      !window.confirm(
        `¿Está seguro de cambiar el estado del tipo de empresa ${row.nombre} a ${nuevoEstado}?`
      )
    )
      return

    try {
      setLoadingAction(true)
      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/tipos-empresa/${row.id}/${row.estado === 'ACTIVO' ? 'inactivar' : 'activar'
          }`,
        method: 'patch',
      })
      Alerta({ mensaje: InterpreteMensajes(resp), variant: 'success' })
      refetch()
    } catch (error) {
      imprimir('Error al cambiar estado de tipo de empresa', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingAction(false)
    }
  }

  const columns: ColumnDef<TipoEmpresaType>[] = [
    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 150, sortable: true },
    {
      field: 'descripcion',
      headerName: 'Descripción',
      flex: 2,
      minWidth: 250,
      renderCell: ({ row }: { row: TipoEmpresaType }) => row.descripcion || '-',
    },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      renderCell: ({ row }: { row: TipoEmpresaType }) => (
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
      width: 150,
      sortable: false,
      renderCell: ({ row }: { row: TipoEmpresaType }) => (
        <Stack direction="row" spacing={0.5} alignItems="center">
          {permisos.update && (
            <CustomSwitch
              id={`cambiarEstadoTipoEmpresa-${row.id}`}
              titulo={row.estado === 'ACTIVO' ? 'Inactivar' : 'Activar'}
              checked={row.estado === 'ACTIVO'}
              disabled={loadingAction}
              onChange={() => cambiarEstado(row)}
            />
          )}
          {permisos.update && (
            <IconoTooltip
              id={`editarTipoEmpresa-${row.id}`}
              titulo="Editar"
              icono="edit"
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

  return (
    <Box>
      <PageHeader
        title="Gestión de Tipos de Empresa"
        subtitle="Registro y administración de los tipos de empresa en el sistema."
        icon="business_center"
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
        emptyIcon="business_center"
        emptyTitle="No hay tipos de empresa"
        emptyDescription="Aquí aparecerán los tipos de empresa registrados."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nuevo Tipo de Empresa"
      />

      <ModalTipoEmpresa
        isOpen={openForm}
        tipoEmpresa={selected}
        onClose={() => setOpenForm(false)}
        onSuccess={() => refetch()}
      />
    </Box>
  )
}
