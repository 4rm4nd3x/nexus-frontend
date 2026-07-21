'use client'

import { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { RolCRUDType } from '@/app/admin/(configuracion)/roles/types/rolCRUDType'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

/* ================= PROPS ================= */

export interface AlertaEstadoRolProps {
  isOpen: boolean
  onClose: () => void
  rol: RolCRUDType | null
  onSuccess: () => void
}

/* ================= COMPONENT ================= */

export const AlertaEstadoRol = ({
  isOpen,
  onClose,
  rol,
  onSuccess,
}: AlertaEstadoRolProps) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const cambiarEstadoRol = async () => {
    if (!rol) return

    try {
      setLoading(true)
      await delay(800)

      const resp = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/roles/${rol.id}/${
          rol.estado === 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        method: 'patch',
      })

      Alerta({
        mensaje: InterpreteMensajes(resp),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error estado rol', e)
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title="Confirmar cambio de estado"
      message={`¿Está seguro de ${
        rol?.estado === 'ACTIVO' ? 'inactivar' : 'activar'
      } el rol: ${titleCase(rol?.nombre || '')}?`}
      onConfirm={cambiarEstadoRol}
      onCancel={onClose}
      confirmText={loading ? 'Procesando...' : 'Confirmar'}
    />
  )
}
