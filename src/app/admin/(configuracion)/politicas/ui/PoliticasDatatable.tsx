'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'

import { PoliticaCRUDType } from '@/app/admin/(configuracion)/politicas/types/PoliticasCRUDTypes'
import { RolType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'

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

import { ModalPolitica } from '@/app/admin/(configuracion)/politicas/ui/ModalPoliticas'
import { ModalPoliticaDetalle } from './ModalPoliticaDetalle'
import { AlertaEliminarPolitica } from './AlertaEliminarPolitica'

import { extraerFilas } from '@/utils'

export function PoliticasDatatable() {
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

  const [selected, setSelected] = useState<PoliticaCRUDType | null>(null)

  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openEstado, setOpenEstado] = useState(false)

  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([{ field: 'sujeto', sort: 'asc' }])

  /* PERMISOS */

  const definirPermisos = useCallback(async () => {
    const p = await permisoUsuario(pathname)
    setPermisos(p)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos()
  }, [definirPermisos])

  /*  FETCH POLITICAS */

  const obtenerPoliticas = async () => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/politicas`,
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

  const {
    data: politicasData,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['politicas', pagina, limite, search, sortModel],
    queryFn: obtenerPoliticas,
    placeholderData: keepPreviousData,
  })

  const filas = useMemo(() => politicasData?.filas ?? [], [politicasData])
  const total = useMemo(() => politicasData?.total ?? 0, [politicasData])

  const filasConId = useMemo(() => {
    return (filas as any[]).map((f, index) => ({
      ...f,
      id: index,
    }))
  }, [filas])

  /* FETCH ROLES */

  const obtenerRoles = async (): Promise<RolType[]> => {
    const res = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/roles`,
    })
    return extraerFilas(res, ['datos', 'datos.filas', 'datos.data'])
  }

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: obtenerRoles,
  })

  /* COLUMNAS*/

  const columns: ColumnDef<PoliticaCRUDType & { id: number }>[] = [
    { field: 'sujeto', headerName: 'Sujeto', flex: 1, minWidth: 150 },
    { field: 'objeto', headerName: 'Objeto', flex: 1, minWidth: 150 },
    {
      field: 'accion',
      headerName: 'Acción',
      flex: 1,
      minWidth: 150,
      renderCell: ({ row }) => (
        <Stack
          direction="row"
          spacing={0.5}
          flexWrap="wrap"
          sx={{ height: '100%', alignItems: 'center' }}
        >
          {row.accion.split('|').map((a: string) => (
            <Chip key={a} label={a} color="info" size="small" />
          ))}
        </Stack>
      ),
    },
    { field: 'app', headerName: 'App', width: 120 },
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

          {permisos.delete && (
            <IconoTooltip
              id={`delete-${row.id}`}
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

  /* RENDER */

  return (
    <Box>
      <PageHeader
        title="Gestión de Políticas"
        subtitle="Gestión de políticas de seguridad y control de acceso basado en roles."
        icon="verified_user"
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
            size="small" placeholder="Buscar..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPagina(1) }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Icono>search</Icono></InputAdornment> }}
            sx={{ width: isMobile ? '100%' : 350, '& .MuiInputBase-root': { height: 31 } }}
          />
        }
      />

      <CustomDatagrid
        rows={filasConId}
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
        emptyIcon="verified_user"
        emptyTitle="No hay políticas"
        emptyDescription="Aquí aparecerán las políticas de acceso (Casbin)."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nueva Política"
      />

      {openDetalle && (
        <ModalPoliticaDetalle
          isOpen
          politica={selected}
          onClose={() => setOpenDetalle(false)}
        />
      )}

      {openForm && (
        <ModalPolitica
          isOpen
          politica={selected}
          roles={roles}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            refetch()
          }}
        />
      )}

      {openEstado && (
        <AlertaEliminarPolitica
          isOpen
          politica={selected}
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
