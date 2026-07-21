'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'

import { ParametroCRUDType } from '../types/parametrosCRUDTypes'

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
} from '@mui/material'
import { Icono } from '@/components/Icono'
import { PageHeader } from '@/components/ui/PageHeader'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CustomDatagrid, ColumnDef } from '@/components/datagrid/CustomDataGrid'

import { ModalParametros } from './ModalParametros'
import { ModalParametroDetalle } from './ModalParametroDetalle'
import { AlertaEstadoParametro } from './AlertaEstadoParametro'

import { extraerFilas } from '@/utils'

export function ParametrosDatatable() {
  const { sesionPeticion } = useSession()
  const { permisoUsuario } = useAuth()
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

  const [selected, setSelected] = useState<ParametroCRUDType | null>(null)

  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openEstado, setOpenEstado] = useState(false)

  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([{ field: 'nombre', sort: 'asc' }])

  /* PERMISOS */

  const definirPermisos = useCallback(async () => {
    const p = await permisoUsuario(pathname)
    setPermisos(p)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos()
  }, [definirPermisos])

  /* FETCH */

  const obtenerParametros = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/parametros`,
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
    queryKey: ['parametros', pagina, limite, search, sortModel],
    queryFn: obtenerParametros,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => data?.filas ?? [], [data])
  const total = useMemo(() => data?.total ?? 0, [data])

  /* COLUMNAS*/

  const columns: ColumnDef<ParametroCRUDType>[] = [
    { field: 'codigo', headerName: 'Código', width: 150 },
    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 150 },
    { field: 'descripcion', headerName: 'Descripción', flex: 1, minWidth: 200 },
    { field: 'grupo', headerName: 'Grupo', width: 150 },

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
              id={`view-${row.codigo}`}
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
              id={`edit-${row.codigo}`}
              titulo="Editar"
              icono="edit"
              color="success"
              accion={() => {
                setSelected(row)
                setOpenForm(true)
              }}
            />
          )}

          {permisos.update && (
            <IconoTooltip
              id={`status-${row.codigo}`}
              titulo="Eliminar"
              icono="delete"
              color="error"
              accion={() => {
                setSelected(row)
                setOpenEstado(true)
              }}
            />
          )}
        </Stack>
      ),
    },
  ]

  /* RENDER*/

  return (
    <Box>
      <PageHeader        
        title="Gestión de Parámetros"
        subtitle="Configuración de parámetros globales del sistema."
        icon='tune'
        variant="h6"
        action={
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {permisos.create && (
              <Button variant="contained" size="small" startIcon={<Icono>add</Icono>} onClick={() => { setSelected(null); setOpenForm(true) }}>Agregar</Button>
            )}
          </Stack>
        }
        onRefresh={refetch}
        search={
          <TextField
            size="small"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPagina(1) }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start"><Icono>search</Icono></InputAdornment>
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
        emptyIcon="tune"
        emptyTitle="No hay parámetros"
        emptyDescription="Aquí aparecerán los parámetros globales del sistema."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nuevo Parámetro"
      />

      {/* MODALES */}
      {openDetalle && (
        <ModalParametroDetalle
          isOpen
          parametro={selected}
          onClose={() => setOpenDetalle(false)}
        />
      )}

      {openForm && (
        <ModalParametros
          isOpen
          parametro={selected}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            refetch()
          }}
        />
      )}

      {openEstado && (
        <AlertaEstadoParametro
          isOpen
          parametro={selected}
          onClose={() => setOpenEstado(false)}
          onSuccess={() => {
            setOpenEstado(false)
            refetch()
          }}
        />
      )}
    </Box>
  )
}
