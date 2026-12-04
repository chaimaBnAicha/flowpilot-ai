
import api from './api'

export interface Notification {
  id: number
  userId: number
  requestId: number
  title: string
  message: string
  type: 'REQUEST_ASSIGNED' | 'REQUEST_REASSIGNED' | 'STATUS_CHANGED' | 'NEW_COMMENT'
  read: boolean
  createdAt: string
}

export const getNotifications = async (
  userId: number
): Promise<Notification[]> => {
  const response = await api.get<Notification[]>(
    `/users/${userId}/notifications`
  )
  return response.data
}

export const getUnreadNotificationCount = async (
  userId: number
): Promise<number> => {
  const response = await api.get<number>(
    `/users/${userId}/notifications/unread/count`
  )
  return response.data
}

export const markNotificationAsRead = async (
  userId: number,
  notificationId: number
): Promise<void> => {
  await api.patch(
    `/users/${userId}/notifications/${notificationId}/read`
  )
}
