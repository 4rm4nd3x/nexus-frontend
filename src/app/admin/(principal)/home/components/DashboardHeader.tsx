'use client'

import React from 'react'
import { Typography, Box, Stack } from '@mui/material'
import { useAuth } from '@/context/AuthProvider'
import { titleCase } from '@/utils'
import { AvatarUsuario } from '@/components/ui/AvatarUsuario'

export default function DashboardHeader() {
  const { usuario, rolUsuario } = useAuth()

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Buenos días'
    if (hour < 18) return 'Buenas tardes'
    return 'Buenas noches'
  }

  return (
    <Box mb={{ xs: 3, sm: 4 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        spacing={2}
      >
        <Box>
          <Typography
            fontSize={{ xs: 20, sm: 24 }}
            fontWeight={800}
            color="primary.main"
            sx={{ lineHeight: 1.2 }}
          >
            {getGreeting()},{' '}
            {titleCase(usuario?.persona.nombres?.toLowerCase() ?? '')}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5, fontWeight: 500 }}
          >
            Panel de administración • {rolUsuario?.nombre}
          </Typography>
        </Box>
        <AvatarUsuario
          idUsuario={usuario?.id}
          urlFoto={usuario?.urlFoto}
          nombres={usuario?.persona?.nombres}
          size={48}
        />
      </Stack>
    </Box>
  )
}
