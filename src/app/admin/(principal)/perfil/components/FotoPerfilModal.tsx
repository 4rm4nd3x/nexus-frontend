import React, { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Stack,
} from '@mui/material'
import { useDropzone } from 'react-dropzone'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { imprimir } from '@/utils/imprimir'
import { AvatarUsuario } from '@/components/ui/AvatarUsuario'

interface FotoPerfilModalProps {
  open: boolean
  onClose: () => void
}

export const FotoPerfilModal: React.FC<FotoPerfilModalProps> = ({
  open,
  onClose,
}) => {
  const { usuario, actualizarPerfilCompleto } = useAuth()
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    usuario?.urlFoto || null
  )
  const [newFileToUpload, setNewFileToUpload] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  useEffect(() => {
    if (open) {
      setPreviewUrl(usuario?.urlFoto || null)
      setNewFileToUpload(null)
      setIsConfirmingDelete(false)
    }
  }, [open, usuario?.urlFoto])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    setNewFileToUpload(file)
    const localPreviewUrl = URL.createObjectURL(file)
    setPreviewUrl(localPreviewUrl)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    disabled: isUploading,
  })

  const handleConfirmUpload = async () => {
    if (!newFileToUpload) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append('foto', newFileToUpload)

    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/foto`,
        method: 'patch',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      await actualizarPerfilCompleto()

      Alerta({ mensaje: 'Foto actualizada correctamente', variant: 'success' })
      setNewFileToUpload(null)
      onClose()
    } catch (error) {
      imprimir('Error al actualizar la foto:', error)
      Alerta({
        mensaje:
          'Error al actualizar la foto. Por favor, intenta de nuevo más tarde.',
        variant: 'error',
      })
      setPreviewUrl(usuario?.urlFoto || null)
    } finally {
      setIsUploading(false)
    }
  }

  const handleConfirmDelete = async () => {
    setIsUploading(true)
    try {
      await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/foto`,
        method: 'delete',
      })

      await actualizarPerfilCompleto()

      setPreviewUrl(null)
      Alerta({ mensaje: 'Foto eliminada correctamente', variant: 'success' })
      onClose()
    } catch (error) {
      imprimir('Error al eliminar la foto:', error)
      Alerta({
        mensaje:
          'Error al eliminar la foto. Por favor, intenta de nuevo más tarde.',
        variant: 'error',
      })
    } finally {
      setIsUploading(false)
      setIsConfirmingDelete(false)
    }
  }

  const handleCancel = () => {
    setNewFileToUpload(null)
    setPreviewUrl(usuario?.urlFoto || null)
    setIsConfirmingDelete(false)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle textAlign="center">Foto de Perfil</DialogTitle>
      <DialogContent>
        <Stack spacing={3} alignItems="center" sx={{ mt: 1 }}>
          {/* Centered Avatar Preview */}
          <AvatarUsuario
            idUsuario={usuario?.id}
            urlFoto={previewUrl}
            nombres={usuario?.persona?.nombres}
            size={120}
          />

          {/* Dropzone Zone */}
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed',
              borderColor: isDragActive ? 'primary.main' : 'divider',
              borderRadius: 2,
              p: 3,
              width: '100%',
              textAlign: 'center',
              cursor: isUploading ? 'not-allowed' : 'pointer',
              bgcolor: isDragActive ? 'action.hover' : 'background.paper',
              '&:hover': { borderColor: 'primary.main' },
              transition: 'all 0.2s ease',
            }}
          >
            <input {...getInputProps()} />
            {isUploading ? (
              <CircularProgress size={24} />
            ) : isDragActive ? (
              <Typography variant="body2">¡Suelta la imagen aquí!</Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Arrastra una imagen aquí o haz clic para seleccionar
              </Typography>
            )}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'center' }}>
        {isConfirmingDelete ? (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            width="100%"
            justifyContent="space-between"
          >
            <Typography variant="caption" color="error" fontWeight={500}>
              ¿Eliminar foto actual?
            </Typography>
            <Box>
              <Button
                size="small"
                onClick={handleCancel}
                disabled={isUploading}
              >
                No
              </Button>
              <Button
                size="small"
                onClick={handleConfirmDelete}
                color="error"
                variant="contained"
                disabled={isUploading}
              >
                Sí, eliminar
              </Button>
            </Box>
          </Stack>
        ) : newFileToUpload ? (
          <Stack
            direction="row"
            spacing={1}
            width="100%"
            justifyContent="center"
          >
            <Button
              variant="outlined"
              fullWidth
              onClick={handleCancel}
              disabled={isUploading}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={handleConfirmUpload}
              color="primary"
              disabled={isUploading}
            >
              Guardar
            </Button>
          </Stack>
        ) : (
          <Stack
            direction="row"
            spacing={1}
            width="100%"
            justifyContent="center"
          >
            <Button
              variant="outlined"
              color="error"
              fullWidth
              disabled={isUploading || !usuario?.urlFoto}
              onClick={() => setIsConfirmingDelete(true)}
            >
              Eliminar
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              fullWidth
              onClick={onClose}
              disabled={isUploading}
            >
              Cerrar
            </Button>
          </Stack>
        )}
      </DialogActions>
    </Dialog>
  )
}
