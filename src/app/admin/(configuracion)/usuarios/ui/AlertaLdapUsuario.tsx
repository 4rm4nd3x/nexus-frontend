import React, { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { UsuarioCRUDType } from '@/app/admin/(configuracion)/usuarios/types/usuariosCRUDTypes'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

interface AlertaLdapUsuarioProps {
  isOpen: boolean
  onClose: () => void
  usuario: UsuarioCRUDType | null
  onSuccess: () => void
}

export const AlertaLdapUsuario: React.FC<AlertaLdapUsuarioProps> = ({
  isOpen,
  onClose,
  usuario,
  onSuccess,
}) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const cambiarLdapUsuario = async () => {
    if (!usuario) return

    try {
      setLoading(true)
      await delay(500) // Simular carga
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/masivo/ldap`,
        method: 'patch',
        body: {
          ids: [usuario.id],
          ldap: !usuario.ldap,
        },
      })
      imprimir(`respuesta ldap usuario: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      onSuccess()
      onClose()
    } catch (e) {
      imprimir(`Error ldap usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Confirmar cambio de autenticación"
      message={`¿Está seguro de ${
        usuario?.ldap ? 'deshabilitar' : 'habilitar'
      } la autenticación LDAP para el usuario: ${titleCase(
        usuario?.persona.nombres || ''
      )}?`}
      onConfirm={cambiarLdapUsuario}
      onCancel={onClose}
      confirmText={loading ? 'Procesando...' : 'Confirmar'}
    />
  )
}
