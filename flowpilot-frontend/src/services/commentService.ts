
import api from './api'

export interface Comment {
  id: number
  content: string
  authorName: string
  requestId: number
  createdAt: string
}

export interface CommentCreate {
  content: string
  authorName: string
}

export const getComments = async (
  requestId: number
): Promise<Comment[]> => {
  const response = await api.get<Comment[]>(
    `/requests/${requestId}/comments`
  )

  return response.data
}

export const addComment = async (
  requestId: number,
  data: CommentCreate
): Promise<Comment> => {
  const response = await api.post<Comment>(
    `/requests/${requestId}/comments`,
    data
  )

  return response.data
}
