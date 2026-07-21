'use client'

import React, { FC, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
  Alert,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material'
import Grid from '@mui/material/Grid2'
import { CustomDialog } from '@/components/modales/CustomDialog'
import useJacobitus from '@/hooks/useJacobitus'
import { useSession } from '@/hooks'
import {
  DocumentoAFirmar,
  FetchDocumentosResponse,
  JacobitusToken,
} from '@/types/jacobitus'
import { useSnackbar } from 'notistack'

interface FirmadorJacobitusProps {
  isOpen: boolean
  handleClose: () => void
  urlDocumentos: string
  urlGenerarDocumentos?: string
  urlDocumentosFirmados: string
  onSuccess?: () => void
  title?: string
}

const FirmadorJacobitus: FC<FirmadorJacobitusProps> = ({
  isOpen,
  handleClose,
  urlDocumentos,
  urlGenerarDocumentos,
  urlDocumentosFirmados,
  onSuccess,
  title = 'Firma de Documentos',
}) => {
  const { sesionPeticion } = useSession()
  const { getStatus, getTokens, getTokenData, signBatch } = useJacobitus()
  const { enqueueSnackbar } = useSnackbar()

  const finalUrlGenerarDocumentos = urlGenerarDocumentos || urlDocumentos

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [documents, setDocuments] = useState<DocumentoAFirmar[]>([])
  const [selectedDoc, setSelectedDoc] = useState<DocumentoAFirmar | null>(null)
  const [tokens, setTokens] = useState<JacobitusToken[]>([])
  const [selectedToken, setSelectedToken] = useState<JacobitusToken | null>(
    null
  )
  const [pin, setPin] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)

  const handleSelectToken = (slot: string) => {
    const token = tokens.find((t) => `${t.slot}` === slot) || null
    setSelectedToken(token)
    setPin('')
  }

  const init = async () => {
    setLoading(true)
    setError(null)
    try {
      // 1. Fetch Documents
      const docsResponse = await sesionPeticion<FetchDocumentosResponse>({
        url: urlDocumentos,
      })

      if (!docsResponse.datos || docsResponse.datos.length === 0) {
        setError(
          'No se puede realizar la firma de documentos, debido a que no hay documentos para firmar PDF'
        )
        setLoading(false)
        return
      }
      setDocuments(docsResponse.datos)
      setSelectedDoc(docsResponse.datos[0])

      // 2. Check Jacobitus Status
      try {
        const status = await getStatus()
        if (status.finalizado === false) {
          throw new Error(status.mensaje)
        }
      } catch (e) {
        setError('El firmador Jacobitus no esta disponible')
        setLoading(false)
        return
      }

      // 3. Check Connected Tokens
      try {
        const tokensResponse = await getTokens()
        if (
          !tokensResponse.datos.connected ||
          tokensResponse.datos.tokens.length === 0
        ) {
          throw new Error('No tiene tokens criptográficos conectados')
        }
        setTokens(tokensResponse.datos.tokens)
        setSelectedToken(tokensResponse.datos.tokens[0])
      } catch (e: any) {
        setError(e.message || 'No tiene tokens criptográficos conectados')
      }
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al inicializar el firmador')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      init()
    } else {
      // Reset state
      setDocuments([])
      setSelectedDoc(null)
      setTokens([])
      setSelectedToken(null)
      setPin('')
      setAgreed(false)
      setError(null)
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
        setPdfUrl(null)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  useEffect(() => {
    if (selectedDoc) {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
      const dataToDisplay = selectedDoc.pdfPreview || selectedDoc.pdf
      const byteCharacters = atob(dataToDisplay)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      setPdfUrl(url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDoc])

  const handleSign = async () => {
    if (!selectedToken || !pin || !agreed) return

    setLoading(true)
    try {
      // 1. Get Token Data to get Alias
      const tokenData = await getTokenData(selectedToken.slot, pin)
      if (!tokenData.finalizado) {
        throw new Error(tokenData.mensaje || 'Error al obtener datos del token')
      }

      const certificate = tokenData.datos.data_token.data.find(
        (item: any) => item.tipo === 'X509_CERTIFICATE'
      )

      if (!certificate) {
        throw new Error('No se encontró un certificado válido en el token')
      }

      const alias = certificate.alias

      // 2. Obtener PDFs con QR y texto rotado antes de firmar
      const generarResponse = await sesionPeticion<FetchDocumentosResponse>({
        url: finalUrlGenerarDocumentos,
      })

      if (!generarResponse.datos || generarResponse.datos.length === 0) {
        throw new Error('Error al generar los documentos con QR para firmar')
      }

      const pdfsToSign = generarResponse.datos.map((d) => ({
        id: d.id,
        pdf: d.pdf,
      }))

      // 3. Sign Batch
      const signResponse = await signBatch(
        selectedToken.slot,
        pin,
        alias,
        pdfsToSign
      )

      if (!signResponse.finalizado) {
        throw new Error(
          signResponse.mensaje || 'Error al firmar los documentos'
        )
      }

      // 3. Post Signed Documents
      await sesionPeticion({
        url: urlDocumentosFirmados,
        method: 'post',
        body: {
          documentos: signResponse.datos.pdfs_firmados,
        },
      })

      enqueueSnackbar('Documentos firmados correctamente', {
        variant: 'success',
      })
      if (onSuccess) onSuccess()
      handleClose()
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Error al firmar documentos', {
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <CustomDialog
      isOpen={isOpen}
      handleClose={handleClose}
      title={title}
      maxWidth="lg"
    >
      <Box sx={{ p: 2, minHeight: '400px', position: 'relative' }}>
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(255,255,255,0.7)',
            }}
          >
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>Procesando...</Typography>
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!error && documents.length > 0 && (
          <Grid container spacing={3}>
            {/* 1. Listado de Documentos (Solo si hay varios) */}
            {documents.length > 1 && (
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Documentos para firmar ({documents.length})
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                    overflowX: 'auto',
                    pb: 1,
                    mb: 1,
                  }}
                >
                  {documents.map((doc) => (
                    <Button
                      key={doc.id}
                      variant={
                        selectedDoc?.id === doc.id ? 'contained' : 'outlined'
                      }
                      size="small"
                      onClick={() => setSelectedDoc(doc)}
                      sx={{ whiteSpace: 'nowrap', minWidth: 'fit-content' }}
                    >
                      {doc.nombre}
                    </Button>
                  ))}
                </Box>
                <Divider sx={{ mb: 2 }} />
              </Grid>
            )}

            {/* 2. Visor de PDF (Izquierda) */}
            <Grid size={{ xs: 12, md: 8 }}>
              <Box sx={{ mb: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  {selectedDoc?.nombre}
                </Typography>
              </Box>
              {pdfUrl && (
                <iframe
                  title="Vista previa PDF"
                  src={pdfUrl}
                  width="100%"
                  height="600px"
                  style={{ border: '1px solid #ddd', borderRadius: '4px' }}
                />
              )}
            </Grid>

            {/* 3. Controles de Firma (Derecha) */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  p: 2,
                  border: '1px solid #eee',
                  borderRadius: 2,
                  bgcolor: '#fcfcfc',
                  height: '100%',
                }}
              >
                <Typography variant="h6" gutterBottom color="primary">
                  Firma Digital
                </Typography>
                <Divider sx={{ mb: 2 }} />

                {tokens.length > 0 ? (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      Token Criptográfico:
                    </Typography>
                    <RadioGroup
                      value={selectedToken ? `${selectedToken.slot}` : ''}
                      onChange={(event) =>
                        handleSelectToken(event.target.value)
                      }
                    >
                      {tokens.map((t) => (
                        <FormControlLabel
                          key={`${t.slot}-${t.serial}`}
                          value={`${t.slot}`}
                          control={<Radio size="small" />}
                          label={
                            <Box sx={{ py: 0.5 }}>
                              <Typography variant="body2" fontWeight="medium">
                                {t.name}
                              </Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                              >
                                {t.model} - S/N: {t.serial}
                              </Typography>
                            </Box>
                          }
                        />
                      ))}
                    </RadioGroup>
                  </Box>
                ) : (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    No se detectaron tokens conectados
                  </Alert>
                )}

                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        disabled={tokens.length === 0}
                      />
                    }
                    label={
                      <Typography variant="body2">
                        He revisado el documento y deseo firmarlo digitalmente.
                      </Typography>
                    }
                  />
                </Box>

                {agreed && (
                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
                  >
                    <TextField
                      fullWidth
                      type="password"
                      label="PIN del Token"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      size="small"
                      autoComplete="new-password"
                    />
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleSign}
                      disabled={!pin || loading}
                      size="large"
                    >
                      {documents.length > 1
                        ? 'FIRMAR TODO EL LOTE'
                        : 'FIRMAR DOCUMENTO'}
                    </Button>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        )}
      </Box>
    </CustomDialog>
  )
}

export default FirmadorJacobitus
