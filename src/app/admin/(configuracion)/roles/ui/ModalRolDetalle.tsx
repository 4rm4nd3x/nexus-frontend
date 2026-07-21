import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
  Box,
  Avatar,
  Chip,
  DialogActions,
  Button,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import {
  TransitionSlide,
  TransitionZoom,
} from '@/components/modales/Animations'
import { RolCRUDType } from '../types/rolCRUDType'
import IconX from '@/components/Icon/IconX'

interface ModalRolDetalleProps {
  isOpen: boolean
  onClose: () => void
  rol: RolCRUDType | null
}

export const ModalRolDetalle = ({
  isOpen,
  onClose,
  rol,
}: ModalRolDetalleProps) => {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Dialog
      fullScreen={fullScreen}
      fullWidth={true}
      maxWidth="sm"
      open={isOpen}
      scroll={'body'}
      onClose={onClose}
      TransitionComponent={fullScreen ? TransitionSlide : TransitionZoom}
    >
      {/* HEADER */}
      <DialogTitle sx={{ m: 0, p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{ width: 52, height: 52, bgcolor: 'primary.main' }}
          >
            <Icono>admin_panel_settings</Icono>
          </Avatar>
          <Box>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
              {rol?.nombre}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Detalle del rol e identificadores de autorización
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} color="inherit" disabled={!isOpen}>
          <IconX />
        </IconButton>
      </DialogTitle>

      {/* CONTENT */}
      <DialogContent dividers sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          
          {/* Fila 1: Código de Rol & Estado */}
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box sx={{ flex: 1.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>vpn_key</Icono> CÓDIGO TÉCNICO DE ROL
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', bgcolor: 'action.hover', p: 1, borderRadius: 1, wordBreak: 'break-all', mt: 0.5 }}>
                {rol?.rol}
              </Typography>
            </Box>

            <Box sx={{ flex: 0.8 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>toggle_on</Icono> ESTADO
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={rol?.estado}
                  color={rol?.estado === 'ACTIVO' ? 'success' : 'error'}
                  size="small"
                />
              </Box>
            </Box>
          </Box>

          {/* Fila 2: Nombre */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
              <Icono sx={{ fontSize: '1rem' }}>label</Icono> NOMBRE DEL ROL
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
              {rol?.nombre}
            </Typography>
          </Box>

          {/* Fila 3: Descripción */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
              <Icono sx={{ fontSize: '1rem' }}>description</Icono> DESCRIPCIÓN O PROPÓSITO
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, bgcolor: 'action.hover', p: 1.5, borderRadius: 1, minHeight: 60, lineHeight: 1.5 }}>
              {rol?.descripcion || 'Sin descripción registrada.'}
            </Typography>
          </Box>

        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

