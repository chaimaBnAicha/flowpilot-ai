
import api from './api'

export interface Attachment {
  id: number
  requestId: number
  originalFileName: string
  contentType: string
  fileSize: number
  uploadedBy: string
  uploadedAt: string
}

export const getAttachments = async (
  requestId: number
): Promise<Attachment[]> => {
  const response = await api.get<Attachment[]>(
    `/requests/${requestId}/attachments`
  )

  return response.data
}

export const uploadAttachment = async (
  requestId: number,
  file: File,
  uploadedBy: string
): Promise<Attachment> => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('uploadedBy', uploadedBy)

  const response = await api.post<Attachment>(
    `/requests/${requestId}/attachments`,
    formData
  )

  return response.data
}

export const downloadAttachment = async (
  requestId: number,
  attachmentId: number
): Promise<Blob> => {
  const response = await api.get(
    `/requests/${requestId}/attachments/${attachmentId}/download`,
    { responseType: 'blob' }
  )

  return response.data
}
