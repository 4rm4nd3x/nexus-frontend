import { Servicios } from '@/services'
import {
  JacobitusStatus,
  JacobitusConnectedResponse,
  JacobitusDataTokenResponse,
  JacobitusSignBatchResponse,
} from '@/types/jacobitus'
import { Constantes } from '@/config/Constantes'

const useJacobitus = () => {
  const jacobitusUrl = (
    Constantes.firmadorUrl || 'http://localhost:9100'
  ).replace(/\/$/, '')

  const getStatus = async (): Promise<JacobitusStatus> => {
    const response = await Servicios.peticionHTTP<JacobitusStatus>({
      url: `${jacobitusUrl}/status`,
      withCredentials: false,
    })

    if (typeof response.data?.finalizado === 'boolean') {
      return response.data
    }

    return {
      ...(response.data || {}),
      finalizado: response.status >= 200 && response.status < 300,
      mensaje: response.statusText,
    }
  }

  const getTokens = async (): Promise<JacobitusConnectedResponse> => {
    return await Servicios.get({
      url: `${jacobitusUrl}/token/connected`,
      withCredentials: false,
    })
  }

  const getTokenData = async (
    slot: number,
    pin: string
  ): Promise<JacobitusDataTokenResponse> => {
    return await Servicios.post({
      url: `${jacobitusUrl}/token/data`,
      body: { slot, pin },
      withCredentials: false,
    })
  }

  const signBatch = async (
    slot: number,
    pin: string,
    alias: string,
    pdfs: { id: string; pdf: string }[]
  ): Promise<JacobitusSignBatchResponse> => {
    return await Servicios.post({
      url: `${jacobitusUrl}/token/firmar_lote_pdfs`,
      body: { slot, pin, alias, pdfs },
      withCredentials: false,
    })
  }

  return {
    getStatus,
    getTokens,
    getTokenData,
    signBatch,
  }
}

export default useJacobitus
