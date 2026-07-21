'use client'

import { CSSProperties, FC, PropsWithChildren } from 'react'
import { Box, SxProps, Theme } from '@mui/material'

interface Props {
  className?: string
  color?:
    | 'inherit'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'error'
    | 'info'
    | 'warning'
    | string
  fontSize?: 'inherit' | 'large' | 'medium' | 'small' | string | number
  sx?: SxProps<Theme>
  style?: CSSProperties
}

/**
 * Icono centralizado que utiliza la fuente Material Icons.
 * Permite usar nombres de iconos de Material Design (ej: 'home', 'person', 'settings').
 */
export const Icono: FC<PropsWithChildren<Props>> = ({
  children,
  className,
  color,
  fontSize,
  sx,
  style,
}) => {
  return (
    <Box
      component="span"
      className={`material-icons-outlined ${className || ''}`}
      sx={{
        fontSize: fontSize || 'inherit',
        color: color && !color.includes('#') ? `${color}.main` : color,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'middle',
        userSelect: 'none',
        ...sx,
      }}
      style={style}
    >
      {children}
    </Box>
  )
}
