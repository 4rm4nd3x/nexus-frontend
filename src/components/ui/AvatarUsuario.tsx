'use client'

import React, { useEffect, useState } from 'react'
import { Avatar, alpha, useTheme } from '@mui/material'
import Person from '@mui/icons-material/Person'
import { Constantes } from '@/config/Constantes'

interface AvatarUsuarioProps {
  idUsuario?: string | null
  urlFoto?: string | null
  nombres?: string | null
  size?: number
}

export const AvatarUsuario: React.FC<AvatarUsuarioProps> = ({
  idUsuario,
  urlFoto,
  nombres,
  size = 40,
}) => {
  const theme = useTheme()
  const [version, setVersion] = useState<number>(Date.now())

  // Update version whenever urlFoto changes (e.g., from null to a string or vice versa)
  // This helps trigger a refresh when the user object is updated after upload.
  useEffect(() => {
    setVersion(Date.now())
  }, [urlFoto])

  // Build the image source URL, supporting local blob URLs for file upload previews
  // Adding a version query param to bust browser cache when the photo is updated
  const srcUrl = urlFoto
    ? urlFoto.startsWith('blob:')
      ? urlFoto
      : urlFoto.startsWith('http')
        ? urlFoto
        : urlFoto.includes('/foto')
          ? `${Constantes.baseUrl}${urlFoto}`
          : idUsuario
            ? `${Constantes.baseUrl}/usuarios/${idUsuario}/foto?v=${version}`
            : undefined
    : undefined

  return (
    <Avatar
      src={srcUrl}
      alt={nombres || ''}
      sx={{
        bgcolor: alpha(theme.palette.primary.main, 0.1),
        color: 'primary.main',
        width: size,
        height: size,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        fontSize: size * 0.45,
        fontWeight: 600,
      }}
    >
      {nombres ? (
        nombres.trim().charAt(0).toUpperCase()
      ) : (
        <Person sx={{ fontSize: size * 0.58 }} />
      )}
    </Avatar>
  )
}
