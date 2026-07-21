'use client'

import { useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay, titleCase } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { ParametroCRUDType } from '@/app/admin/(configuracion)/parametros/types/parametrosCRUDTypes'
import { ConfirmDialog } from '@/components/modales/ConfirmDialog'

interface AlertaEstadoParametroProps {
  isOpen: boolean
  onClose: () => void
  parametro: ParametroCRUDType | null
  onSuccess: () => void
}

export const AlertaEstadoParametro = ({
  isOpen,
  onClose,
  parametro,
  onSuccess,
}: AlertaEstadoParametroProps) => {
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(false)

  const cambiarEstadoParametro = async () => {
    if (!parametro) return

    try {
      setLoading(true)
      await delay(800)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${parametro.id}/${
          parametro.estado === 'ACTIVO' ? 'inactivacion' : 'activacion'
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
      imprimir('Error estado parámetro', e)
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
        parametro?.estado === 'ACTIVO' ? 'inactivar' : 'activar'
      } el parámetro: ${titleCase(parametro?.nombre || '')}?`}
      onConfirm={cambiarEstadoParametro}
      onCancel={onClose}
      confirmText={loading ? 'Procesando...' : 'Confirmar'}
    />
  )
}
