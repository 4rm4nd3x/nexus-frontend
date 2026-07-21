import React, { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { UsuarioCRUDType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

interface AlertaRestablecerContrasenaProps {
  isOpen: boolean
  onClose: () => void
  usuario: UsuarioCRUDType | null
  onSuccess: () => void
}

export const AlertaRestablecerContrasena: React.FC<
  AlertaRestablecerContrasenaProps
> = ({ isOpen, onClose, usuario, onSuccess }) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const restablecerContrasena = async () => {
    if (!usuario) return

    try {
      setLoading(true)
      await delay(1000) // Simular carga
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/restauracion`,
        method: 'patch',
      })
      imprimir(`respuesta restablecer contraseña: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      onSuccess()
      onClose()
    } catch (e) {
      imprimir(`Error al restablecer contraseña`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Confirmar restablecimiento de contraseña"
      message={`¿Está seguro de restablecer la contraseña del usuario: ${titleCase(usuario?.persona.nombres || '')}?`}
      onConfirm={restablecerContrasena}
      onCancel={onClose}
      confirmText={loading ? 'Restableciendo...' : 'Confirmar'}
    />
  )
}
