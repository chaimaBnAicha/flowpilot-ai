
import api from './api'

// Request response from Spring Boot
export interface Request {
  id: number
  title: string
  description: string
  requesterName: string
  requesterEmail: string
  status: string
  priority: string
  createdAt: string
  updatedAt: string
}

// Data required to create a request
export interface RequestCreate {
  title: string
  description: string
  requesterName: string
  requesterEmail: string
  priority: string
}

// Data required to update a request
export interface RequestUpdate extends RequestCreate {
  status: string
}

// Spring Boot paginated response
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
  empty: boolean
}

// Search and pagination parameters
export interface RequestParams {
  keyword?: string
  status?: string
  priority?: string
  page?: number
  size?: number
  sortBy?: string
  direction?: string
}

// GET all requests with filters
export const getRequests = async (
  params: RequestParams = {},
): Promise<PageResponse<Request>> => {
  const response = await api.get<PageResponse<Request>>('/requests', {
    params,
  })
  return response.data
}

// GET request by ID
export const getRequestById = async (id: number): Promise<Request> => {
  const response = await api.get<Request>(`/requests/${id}`)
  return response.data
}

// CREATE request
export const createRequest = async (
  data: RequestCreate,
): Promise<Request> => {
  const response = await api.post<Request>('/requests', data)
  return response.data
}

// UPDATE request
export const updateRequest = async (
  id: number,
  data: RequestUpdate,
): Promise<Request> => {
  const response = await api.put<Request>(`/requests/${id}`, data)
  return response.data
}

// DELETE request
export const deleteRequest = async (id: number): Promise<void> => {
  await api.delete(`/requests/${id}`)
  
}

// GET all requests for dashboard statistics
export const getAllRequestsForDashboard = async (): Promise<Request[]> => {
  const firstPage = await getRequests({
    page: 0,
    size: 100,
    sortBy: 'createdAt',
    direction: 'DESC',
  })

  const allRequests = [...firstPage.content]

  for (let page = 1; page < firstPage.totalPages; page++) {
    const response = await getRequests({
      page,
      size: 100,
      sortBy: 'createdAt',
      direction: 'DESC',
    })

    allRequests.push(...response.content)
  }

  return allRequests
}

