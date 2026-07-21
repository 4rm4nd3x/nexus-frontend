import React from 'react'
import {
  DataGrid,
  gridClasses,
  GridColDef,
  GridRenderCellParams,
  GridRowsProp,
  GridSortModel,
  GridRowSelectionModel,
} from '@mui/x-data-grid'
import {
  Box,
  Card,
  CardContent,
  Pagination,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  SxProps,
  Theme,
  Checkbox,
  Skeleton,
  alpha,
  Button,
  CircularProgress,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { Icono } from '@/components/Icono'

interface EmptyStateProps {
  titulo?: string
  descripcion?: string
  icono?: string
  iconoSize?: number | Record<string, number>
  onAccion?: () => void
  labelAccion?: string
  mostrarAccion?: boolean
  loading?: boolean
}

const EmptyState: React.FC<EmptyStateProps> = ({
  titulo = 'No se encontraron registros',
  descripcion = 'En esta sección aparecerán los registros que se vayan agregando al sistema.',
  icono = 'home',
  iconoSize = { xs: 80, md: 100 },
  onAccion,
  labelAccion = 'Agregar Registro',
  mostrarAccion = false,
  loading = false,
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 8, md: 10 },
        px: 3,
        textAlign: 'center',
        width: '100%',
        bgcolor:
          theme.palette.mode === 'dark'
            ? theme.palette.background.default
            : '#FFFFFF',
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
        backgroundImage: 'none',
      }}
    >
      <Stack spacing={3} alignItems="center">
        <Box
          sx={{
            width: { xs: 120, md: 160 },
            height: { xs: 120, md: 160 },
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.primary.main, 0.04),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 1,
            position: 'relative',
            border: `1px dashed ${alpha(theme.palette.primary.main, 0.2)}`,
          }}
        >
          {loading && (
            <CircularProgress
              size={isMobile ? 120 : 160}
              thickness={1}
              sx={{
                position: 'absolute',
                color: alpha(theme.palette.primary.main, 0.2),
              }}
            />
          )}
          <Icono
            fontSize={iconoSize || { xs: 70, md: 90 }}
            sx={{
              color: theme.palette.primary.main,
              opacity: loading ? 0.4 : 0.8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1,
            }}
          >
            {icono}
          </Icono>
        </Box>
        <Box sx={{ maxWidth: 450 }}>
          {loading ? (
            <Stack spacing={1} alignItems="center">
              <Skeleton variant="text" width={200} height={32} />
              <Skeleton variant="text" width={300} height={20} />
            </Stack>
          ) : (
            <>
              <Typography
                variant="h6"
                fontWeight={700}
                color="text.primary"
                gutterBottom
              >
                {titulo}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ lineHeight: 1.6, fontSize: '0.85rem' }}
              >
                {descripcion}
              </Typography>
            </>
          )}
        </Box>
        {!loading && mostrarAccion && onAccion && (
          <Button
            variant="contained"
            color="primary"
            size="medium"
            onClick={onAccion}
            sx={{
              mt: 2,
              px: 4,
              py: 1,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: theme.shadows[2],
              '&:hover': {
                boxShadow: theme.shadows[4],
              },
            }}
          >
            {labelAccion}
          </Button>
        )}
      </Stack>
    </Box>
  )
}

export type ColumnDef<T = any> = GridColDef & {
  renderCell?: (params: {
    row: T
    value: any
    field: string
  }) => React.ReactNode
}

interface CustomDatagridProps {
  rows: GridRowsProp
  columns: ColumnDef[]
  loading: boolean
  paginationModel: {
    page: number
    pageSize: number
  }
  rowCount: number
  onPaginationModelChange: (model: any) => void
  sortModel: GridSortModel
  onSortModelChange: (model: GridSortModel) => void
  sx?: SxProps<Theme>
  mobileSx?: SxProps<Theme>
  checkboxSelection?: boolean
  onRowSelectionModelChange?: (model: GridRowSelectionModel) => void
  rowSelectionModel?: GridRowSelectionModel
  // Empty state props
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: string
  emptyIconSize?: number | Record<string, number>
  onAdd?: () => void
  addLabel?: string
  canAdd?: boolean
  getRowHeight?: (params: any) => number | 'auto'
}

export const CustomDatagrid: React.FC<CustomDatagridProps> = ({
  rows,
  columns,
  loading,
  paginationModel,
  rowCount,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  sx,
  mobileSx,
  checkboxSelection = false,
  onRowSelectionModelChange,
  rowSelectionModel,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyIconSize,
  onAdd,
  addLabel,
  canAdd = false,
  getRowHeight,
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  // Estilos base para el DataGrid
  const baseStyles: SxProps<Theme> = {
    border: 'none',
    backgroundColor: 'transparent',
    '& .MuiDataGrid-main': {
      border: 'none',
    },
    '& .MuiDataGrid-columnHeaders': {
      bgcolor:
        theme.palette.mode === 'light'
          ? alpha(theme.palette.grey[200], 0.3)
          : alpha(theme.palette.common.white, 0.02),
      borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      minHeight: '42px !important',
      maxHeight: '42px !important',
      lineHeight: '42px !important',
    },
    '& .MuiDataGrid-columnHeader': {
      height: '42px !important',
      '&:focus, &:focus-within': {
        outline: 'none',
      },
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      fontWeight: 700,
      fontSize: '0.75rem',
      textTransform: 'uppercase',
      letterSpacing: '0.04rem',
      color: theme.palette.text.secondary,
    },
    '& .MuiDataGrid-cell': {
      borderBottom: 'none !important',
      fontSize: '0.85rem',
      display: 'flex',
      alignItems: 'center',
      py: '6px',
      '&:focus, &:focus-within': {
        outline: 'none',
      },
    },
    '& .MuiDataGrid-row': {
      minHeight: '52px !important',
      transition: theme.transitions.create('background-color', {
        duration: theme.transitions.duration.shortest,
      }),
      '&:hover': {
        bgcolor: alpha(theme.palette.primary.main, 0.04),
      },
      '&.Mui-selected': {
        bgcolor: alpha(theme.palette.primary.main, 0.06),
        '&:hover': {
          bgcolor: alpha(theme.palette.primary.main, 0.1),
        },
      },
    },
    [`& .${gridClasses.columnSeparator}`]: {
      display: 'none',
    },
    '& .MuiDataGrid-footerContainer': {
      borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
      minHeight: '42px !important',
      height: '42px !important',
    },
    '& .MuiTablePagination-root': {
      fontSize: '0.7rem',
      borderBottom: 'none',
    },
    '& .MuiDataGrid-virtualScroller': {
      overflowX: 'auto',
    },
  }

  // Estilos base para la vista móvil
  const baseMobileStyles: SxProps<Theme> = {
    '& .MuiCard-root': {
      mb: 1.5,
      borderRadius: 2,
      bgcolor:
        theme.palette.mode === 'dark'
          ? theme.palette.background.default
          : '#FFFFFF',
      border: `1px solid ${alpha(theme.palette.divider, 0.3)}`,
      boxShadow: 'none',
      backgroundImage: 'none',
      '&:hover': {
        border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
      },
    },
  }

  if (loading) {
    return (
      <EmptyState
        titulo="Cargando registros"
        descripcion="Por favor espere mientras recuperamos la información..."
        icono={emptyIcon}
        iconoSize={emptyIconSize}
        loading={true}
      />
    )
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        titulo={emptyTitle}
        descripcion={emptyDescription}
        icono={emptyIcon}
        iconoSize={emptyIconSize}
        onAccion={onAdd}
        labelAccion={addLabel}
        mostrarAccion={canAdd}
      />
    )
  }

  const MobileView = () => (
    <Box sx={{ ...baseMobileStyles, ...mobileSx }}>
      {rows.map((row, index) => (
        <Card key={index} elevation={0}>
          <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
            {checkboxSelection && (
              <Box
                sx={{ mb: 0.5, display: 'flex', justifyContent: 'flex-end' }}
              >
                <Checkbox
                  size="small"
                  checked={rowSelectionModel?.includes(row.id)}
                  onChange={(e) => {
                    if (onRowSelectionModelChange) {
                      const newSelection = e.target.checked
                        ? [...(rowSelectionModel || []), row.id]
                        : (rowSelectionModel || []).filter(
                            (id) => id !== row.id
                          )
                      onRowSelectionModelChange(newSelection)
                    }
                  }}
                />
              </Box>
            )}
            {columns.map((column) => (
              <Grid
                container
                key={column.field}
                alignItems="center"
                sx={{ mb: 0.8 }}
              >
                <Grid size={{ xs: 5 }}>
                  <Typography
                    variant="caption"
                    fontWeight={600}
                    color="text.secondary"
                    sx={{
                      textTransform: 'uppercase',
                      fontSize: '0.6rem',
                      letterSpacing: 0.5,
                    }}
                  >
                    {column.headerName}
                  </Typography>
                </Grid>
                <Grid
                  size={{ xs: 7 }}
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    textAlign: 'right',
                  }}
                >
                  {column.renderCell ? (
                    column.renderCell({
                      row,
                      field: column.field,
                      value: row[column.field],
                    } as GridRenderCellParams)
                  ) : (
                    <Typography
                      variant="body2"
                      color="text.primary"
                      fontWeight={500}
                      sx={{ fontSize: '0.75rem' }}
                    >
                      {row[column.field] || '-'}
                    </Typography>
                  )}
                </Grid>
              </Grid>
            ))}
          </CardContent>
        </Card>
      ))}
      <Stack spacing={2} alignItems="center" sx={{ mt: 2, mb: 1 }}>
        <Pagination
          count={Math.ceil(rowCount / paginationModel.pageSize)}
          page={paginationModel.page + 1}
          onChange={(_, value) =>
            onPaginationModelChange({
              page: value - 1,
              pageSize: paginationModel.pageSize,
            })
          }
          color="primary"
          size="small"
          shape="rounded"
        />
      </Stack>
    </Box>
  )

  const DesktopView = () => (
    <Box
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
        bgcolor:
          theme.palette.mode === 'dark'
            ? theme.palette.background.default
            : '#FFFFFF',
        ...sx,
      }}
    >
      <DataGrid
        sx={baseStyles}
        rows={rows}
        columns={columns.map((col) => ({
          ...col,
          headerAlign:
            col.headerAlign || (col.type === 'number' ? 'right' : 'left'),
          align: col.align || (col.type === 'number' ? 'right' : 'left'),
        }))}
        loading={loading}
        paginationModel={paginationModel}
        rowCount={rowCount}
        pageSizeOptions={[25, 50, 100]}
        paginationMode="server"
        sortingMode="server"
        onPaginationModelChange={onPaginationModelChange}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        disableColumnMenu
        autoHeight
        disableRowSelectionOnClick
        disableColumnSelector
        disableAutosize
        disableColumnResize
        checkboxSelection={checkboxSelection}
        onRowSelectionModelChange={onRowSelectionModelChange}
        rowSelectionModel={rowSelectionModel}
        getRowHeight={getRowHeight || (() => 'auto')}
        columnHeaderHeight={42}
      />
    </Box>
  )

  return (
    <Box sx={{ width: '100%', mb: 1 }}>
      {isMobile ? <MobileView /> : <DesktopView />}
    </Box>
  )
}
