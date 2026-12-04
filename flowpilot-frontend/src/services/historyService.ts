
import api from './api'

export interface RequestHistory {
  id: number
  requestId: number
  eventType: string
  description: string
  oldValue: string | null
  newValue: string | null
  actorName: string
  createdAt: string
}

export const getRequestHistory = async (
  requestId: number
): Promise<RequestHistory[]> => {
  const response = await api.get<RequestHistory[]>(
    `/requests/${requestId}/history`
  )

  return response.data
}
