'use client'

import { Box, Button, Paper, Stack, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import { useState, type ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  icon?: string
  iconColor?: string
  variant?: 'h5' | 'h6'
  action?: ReactNode
  search?: ReactNode
  onRefresh?: () => void
}

export function PageHeader({ title, subtitle, icon, iconColor = 'primary', variant = 'h5', action, search, onRefresh }: PageHeaderProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
      <Stack
        direction={isMobile ? 'column' : 'row'}
        justifyContent="space-between"
        alignItems={isMobile ? 'stretch' : 'center'}
        spacing={2}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {icon && (
            <Icono
              color={iconColor}
              sx={{
                fontSize: '2.25rem',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {icon}
            </Icono>
          )}
          <Box>
            <Typography variant={variant} sx={{ fontWeight: 'bold' }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" display="block">
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          {action}
          {search && (
            <Tooltip title={searchOpen ? 'Cerrar búsqueda' : 'Buscar'}>
              <Button
                variant={searchOpen ? 'contained' : 'text'}
                size="small"
                onClick={() => setSearchOpen((prev) => !prev)}
                sx={{ minWidth: 32, width: 32, height: 32, p: 0 }}
              >
                <Icono>{searchOpen ? 'close' : 'search'}</Icono>
              </Button>
            </Tooltip>
          )}
          {onRefresh && (
            <Tooltip title="Actualizar">
              <Button
                variant="text"
                size="small"
                onClick={onRefresh}
                sx={{ minWidth: 32, width: 32, height: 32, p: 0 }}
              >
                <Icono>refresh</Icono>
              </Button>
            </Tooltip>
          )}
        </Stack>
      </Stack>
      {search && searchOpen && (
        <Box sx={{ mt: 2 }}>
          {search}
        </Box>
      )}
    </Paper>
  )
}
