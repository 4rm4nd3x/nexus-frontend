export interface JacobitusStatus {
  datos?: {
    compilacion: number
    api_version: string
  }
  finalizado?: boolean
  mensaje?: string
}

export interface JacobitusToken {
  slot: number
  serial: string
  name: string
  model: string
}

export interface JacobitusConnectedResponse {
  datos: {
    connected: boolean
    tokens: JacobitusToken[]
  }
  finalizado: boolean
  mensaje: string
}

export interface JacobitusCertificate {
  tipo: string
  tipo_desc: string
  adsib: boolean
  serialNumber: string
  alias: string
  id: string
  pem: string
  validez: {
    desde: string
    hasta: string
  }
  titular: {
    dnQualifier: string
    CN: string
    OU: string
    O: string
    uidNumber: string
  }
  emisor: {
    CN: string
    O: string
  }
}

export interface JacobitusDataTokenResponse {
  datos: {
    data_token: {
      certificates: number
      data: (JacobitusCertificate | any)[]
      private_keys: number
    }
  }
  finalizado: boolean
  mensaje: string
}

export interface JacobitusSignResponse {
  datos: {
    pdf_firmado: string
  }
  finalizado: boolean
  mensaje: string
}

export interface JacobitusSignBatchResponse {
  datos: {
    pdfs_firmados: {
      id: string
      pdf_firmado: string
    }[]
  }
  finalizado: boolean
  mensaje: string
}

export interface DocumentoAFirmar {
  id: string
  nombre: string
  pdf: string
  pdfPreview?: string
}

export interface FetchDocumentosResponse {
  datos: DocumentoAFirmar[]
}
