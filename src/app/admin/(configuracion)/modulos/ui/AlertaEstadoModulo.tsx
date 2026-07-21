'use client'

import { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { ModuloCRUDType } from '@/app/admin/(configuracion)/modulos/types/CrearEditarModulosType'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

interface AlertaEstadoModuloProps {
  isOpen: boolean
  onClose: () => void
  modulo: ModuloCRUDType | null
  onSuccess: () => void
}

export const AlertaEstadoModulo = ({
  isOpen,
  onClose,
  modulo,
  onSuccess,
}: AlertaEstadoModuloProps) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const cambiarEstadoModulo = async () => {
    if (!modulo) return

    try {
      setLoading(true)
      await delay(800)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/autorizacion/modulos/${modulo.id}/${
          modulo.estado === 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        method: 'patch',
      })

      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      onSuccess()
      onClose()
    } catch (e) {
      imprimir('Error estado módulo', e)
      Alerta({
        mensaje: `${InterpreteMensajes(e)}`,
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
        modulo?.estado === 'ACTIVO' ? 'inactivar' : 'activar'
      } el módulo: ${titleCase(modulo?.nombre || '')}?`}
      onConfirm={cambiarEstadoModulo}
      onCancel={onClose}
      confirmText={loading ? 'Procesando...' : 'Confirmar'}
    />
  )
}
