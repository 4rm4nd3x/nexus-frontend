'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import sortBy from 'lodash/sortBy'

import { RolCRUDType } from '@/app/admin/(configuracion)/roles/types/rolCRUDType'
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

import { ModalRol } from './ModalRol'
import { ModalRolDetalle } from './ModalRolDetalle'
import { AlertaEstadoRol } from '@/app/admin/(configuracion)/roles/ui/AlertaEstadoRol'



export function RolesDatatable() {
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

  const [selected, setSelected] = useState<RolCRUDType | null>(null)

  const [openForm, setOpenForm] = useState(false)
  const [openDetalle, setOpenDetalle] = useState(false)
  const [openEstado, setOpenEstado] = useState(false)

  const [sortModel, setSortModel] = useState<
    { field: string; sort: 'asc' | 'desc' }[]
  >([{ field: 'rol', sort: 'asc' }])

  /* PERMISOS */

  const definirPermisos = useCallback(async () => {
    const p = await permisoUsuario(pathname)
    setPermisos(p)
  }, [permisoUsuario, pathname])

  useEffect(() => {
    definirPermisos()
  }, [definirPermisos])

  /* FETCH */

  const obtenerRoles = async () => {
    const respuesta = await sesionPeticion({
      url: `${Constantes.baseUrl}/autorizacion/roles/todos`,
      params: {
        pagina,
        limite,
        filtro: search || undefined,
      },
    })

    return respuesta.datos
  }

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['roles', pagina, limite, search, sortModel],
    queryFn: obtenerRoles,
    placeholderData: keepPreviousData,
  })

  const filas = data?.filas ?? []
  const total = data?.total ?? 0

  /* COLUMNAS */

  const columns: ColumnDef<RolCRUDType>[] = [
    { field: 'rol', headerName: 'Rol', width: 150 },

    { field: 'nombre', headerName: 'Nombre', flex: 1, minWidth: 150 },

    { field: 'descripcion', headerName: 'Descripción', flex: 1, minWidth: 200 },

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

          {permisos.update && (
            <IconoTooltip
              id={`status-${row.id}`}
              titulo={row.estado === 'ACTIVO' ? 'Inactivar' : 'Activar'}
              icono="refresh"
              color={row.estado === 'ACTIVO' ? 'success' : 'error'}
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
        title="Gestión de Roles"
        subtitle="Definición y administración de roles y permisos del sistema."
        icon='admin_panel_settings'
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
          <TextField size="small" placeholder="Buscar..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPagina(1) }}
            InputProps={{ startAdornment: <InputAdornment position="start"><Icono>search</Icono></InputAdornment> }}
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
        emptyIcon='admin_panel_settings'
        emptyTitle="No hay roles"
        emptyDescription="Aquí aparecerán los roles definidos para el sistema."
        canAdd={permisos.create}
        onAdd={() => {
          setSelected(null)
          setOpenForm(true)
        }}
        addLabel="Nuevo Rol"
      />

      {openDetalle && (
        <ModalRolDetalle
          isOpen
          rol={selected}
          onClose={() => setOpenDetalle(false)}
        />
      )}

      {openForm && (
        <ModalRol
          isOpen
          rol={selected}
          onClose={() => setOpenForm(false)}
          onSuccess={() => {
            setOpenForm(false)
            refetch()
          }}
        />
      )}

      {openEstado && (
        <AlertaEstadoRol
          isOpen
          rol={selected}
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
