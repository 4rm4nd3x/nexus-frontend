import React from 'react'
import { UsuarioCRUDType } from '../types/usuariosCRUDTypes'
import {
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
  Box,
  Avatar,
  DialogActions,
  Button,
  Stack,
} from '@mui/material'
import { Icono } from '@/components/Icono'
import {
  TransitionSlide,
  TransitionZoom,
} from '@/components/modales/Animations'
import IconX from '@/components/Icon/IconX'

interface ModalUsuarioDetalleProps {
  isOpen: boolean
  onClose: () => void
  usuario: UsuarioCRUDType | null
}

export const ModalUsuarioDetalle = ({
  isOpen,
  onClose,
  usuario,
}: ModalUsuarioDetalleProps) => {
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
            sx={{ width: 52, height: 52, bgcolor: 'primary.main', fontSize: '1.25rem', fontWeight: 'bold' }}
          >
            {usuario?.persona.nombres?.[0] || 'U'}
          </Avatar>
          <Box>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
              {`${usuario?.persona.nombres || ''} ${usuario?.persona.primerApellido || ''} ${usuario?.persona.segundoApellido || ''}`}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Detalle completo del usuario y credenciales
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
          
          {/* Fila 1: Documento & Fecha Nacimiento */}
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>badge</Icono> DOCUMENTO DE IDENTIDAD
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                {usuario?.persona.nroDocumento}
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>cake</Icono> FECHA DE NACIMIENTO
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                {usuario?.persona.fechaNacimiento || '-'}
              </Typography>
            </Box>
          </Box>

          {/* Fila 2: Cuenta (Usuario) & Correo */}
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>account_box</Icono> CUENTA / USUARIO
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium', fontFamily: 'monospace' }}>
                {usuario?.usuario}
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>email</Icono> CORREO ELECTRÓNICO
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                {usuario?.correoElectronico}
              </Typography>
            </Box>
          </Box>

          {/* Fila 3: Teléfono & LDAP */}
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>phone</Icono> NRO. TELÉFONO / CELULAR
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'medium' }}>
                {usuario?.persona.telefono || '-'}
              </Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>dns</Icono> AUTENTICACIÓN LDAP
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={usuario?.ldap ? 'Habilitado' : 'Local'}
                  color={usuario?.ldap ? 'warning' : 'default'}
                  variant="outlined"
                  size="small"
                />
              </Box>
            </Box>
          </Box>

          {/* Fila 4: Estado */}
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em' }}>
                <Icono sx={{ fontSize: '1rem' }}>toggle_on</Icono> ESTADO DE CUENTA
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={usuario?.estado}
                  color={usuario?.estado === 'ACTIVO' ? 'success' : 'error'}
                  size="small"
                />
              </Box>
            </Box>
          </Box>

          {/* Fila 5: Roles Sincronizados */}
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 0.5, letterSpacing: '0.05em', mb: 1 }}>
              <Icono sx={{ fontSize: '1rem' }}>admin_panel_settings</Icono> ROLES ASIGNADOS
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 0.5 }}>
              {usuario?.usuarioRol && usuario.usuarioRol.length > 0 ? (
                usuario.usuarioRol.map((ur, index) => (
                  <Chip
                    key={index}
                    label={ur.rol.rol}
                    size="small"
                    variant="filled"
                    color="primary"
                    sx={{ m: '2px !important' }}
                  />
                ))
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  Sin roles asignados
                </Typography>
              )}
            </Stack>
          </Box>

        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}
