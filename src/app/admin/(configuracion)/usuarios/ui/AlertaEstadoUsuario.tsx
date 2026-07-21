import React, { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { UsuarioCRUDType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

interface AlertaEstadoUsuarioProps {
  isOpen: boolean
  onClose: () => void
  usuario: UsuarioCRUDType | null
  onSuccess: () => void
}

export const AlertaEstadoUsuario: React.FC<AlertaEstadoUsuarioProps> = ({
  isOpen,
  onClose,
  usuario,
  onSuccess,
}) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const cambiarEstadoUsuario = async () => {
    if (!usuario) return

    try {
      setLoading(true)
      await delay(1000) // Simular carga
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/${usuario.id}/${
          usuario.estado === 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        method: 'patch',
      })
      imprimir(`respuesta estado usuario: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      onSuccess()
      onClose()
    } catch (e) {
      imprimir(`Error estado usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Confirmar cambio de estado"
      message={`¿Está seguro de ${
        usuario?.estado === 'ACTIVO' ? 'inactivar' : 'activar'
      } el usuario: ${titleCase(usuario?.persona.nombres || '')}?`}
      onConfirm={cambiarEstadoUsuario}
      onCancel={onClose}
      confirmText={loading ? 'Procesando...' : 'Confirmar'}
    />
  )
}
