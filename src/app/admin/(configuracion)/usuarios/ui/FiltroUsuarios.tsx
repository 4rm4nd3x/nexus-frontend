import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Box, IconButton, InputLabel, TextField } from '@mui/material'
import Grid from '@mui/material/Grid2'
import { useDebouncedCallback } from 'use-debounce'
import { Icono } from '@/components/Icono'

export interface FiltroType {
  usuario: string
}

export interface FiltroModalUsuarioType {
  filtroUsuario: string
  accionCorrecta: (filtros: FiltroType) => void
  accionCerrar: () => void
}

export const FiltroUsuarios: React.FC<FiltroModalUsuarioType> = ({
  filtroUsuario,
  accionCorrecta,
}: FiltroModalUsuarioType) => {
  const { watch, setValue, register } = useForm<FiltroType>({
    defaultValues: {
      usuario: filtroUsuario,
    },
  })

  const debounced = useDebouncedCallback((filtros: FiltroType) => {
    accionCorrecta(filtros)
  }, 1000)

  const actualizacionFiltros = (filtros: FiltroType) => {
    debounced(filtros)
  }

  useEffect(() => {
    actualizacionFiltros({
      usuario: watch('usuario'),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('usuario')])

  return (
    <Box sx={{ py: 1 }}>
      <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
        <Grid
          size={{
            xs: 12,
            sm: 12,
            md: 4,
          }}
        >
          <InputLabel
            htmlFor={'buscar'}
            sx={{ color: 'text.primary', fontWeight: '500' }}
          >
            Nombre
          </InputLabel>
          <TextField
            id="nombre"
            fullWidth
            {...register('usuario')}
            sx={{
              bgcolor: 'background.paper',
            }}
            slotProps={{
              input: {
                endAdornment: watch('usuario') && (
                  <IconButton
                    size="small"
                    color={'primary'}
                    onClick={() => {
                      setValue('usuario', '')
                    }}
                  >
                    <Icono color={'primary'}>clear</Icono>
                  </IconButton>
                ),
              },
            }}
          />
        </Grid>
      </Grid>
    </Box>
  )
}
