
import { useCallback, useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'

import {
  getRequests,
  createRequest,
  type Request,
  type RequestCreate,
} from '../services/requestService'

import { useAuth } from '../context/AuthContext'

function Requests() {
  const location = useLocation()
  const navigate = useNavigate()

  const { user } = useAuth()
  const isAgent = user?.role === 'AGENT'

  const [requests, setRequests] = useState<Request[]>([])
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState<RequestCreate>({
    title: '',
    description: '',
    requesterName: '',
    requesterEmail: '',
    priority: 'MEDIUM',
  })

  // Fetch requests
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getRequests({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        page: currentPage,
        size: 10,
        sortBy: 'createdAt',
        direction: 'DESC',
      })

      setRequests(data.content)
      setTotalPages(data.totalPages)
      setTotalElements(data.totalElements)
    } catch (err) {
      console.error(err)
      setError('Impossible de charger les demandes.')
    } finally {
      setLoading(false)
    }
  }, [keyword, statusFilter, priorityFilter, currentPage])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  // Open creation form from Dashboard
  useEffect(() => {
    if (location.state?.openCreateForm) {
      setShowForm(true)

      navigate(location.pathname, {
        replace: true,
        state: {},
      })
    }
  }, [location.state, location.pathname, navigate])

  // Form changes
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Create request
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      await createRequest(formData)

      setFormData({
        title: '',
        description: '',
        requesterName: '',
        requesterEmail: '',
        priority: 'MEDIUM',
      })

      setShowForm(false)
      setCurrentPage(0)

      // Refresh after creation
      if (currentPage === 0) {
        await fetchRequests()
      }
    } catch (err) {
      console.error('Erreur lors de la création :', err)
      setError(
        'Impossible de créer la demande. Vérifie les informations.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Apply filters
  const handleFilter = () => {
    setCurrentPage(0)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Requests
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {isAgent
              ? 'View and manage your assigned requests.'
              : 'Manage and track all your requests.'}
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          New Request
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Create form */}
      {showForm && (
        <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              Create a new request
            </h2>

            <button
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-700"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Title *
              </label>

              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={150}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder="Enter request title"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                placeholder="Describe your request..."
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Requester Name *
                </label>

                <input
                  name="requesterName"
                  value={formData.requesterName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="Full name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Requester Email *
                </label>

                <input
                  type="email"
                  name="requesterEmail"
                  value={formData.requesterEmail}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  placeholder="email@example.com"
                />
              </div>

            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Priority *
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Request'}
              </button>

            </div>
          </form>
        </div>
      )}

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row">

        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search requests..."
          className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All statuses</option>
          <option value="NEW">New</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="PENDING">Pending</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>

        <button
          onClick={handleFilter}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Filter
        </button>
      </div>

      {/* Requests table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

        <table className="w-full text-left text-sm">

          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Requester</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Priority</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">

            {loading ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                  Loading requests...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                  No requests found.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr
                  key={request.id}
                  onClick={() => navigate(`/requests/${request.id}`)}
                  className="cursor-pointer transition-colors hover:bg-indigo-50/50"
                >
                  <td className="px-6 py-4 text-gray-500">
                    #{request.id}
                  </td>

                  <td className="px-6 py-4 font-medium text-gray-800">
                    {request.title}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {request.requesterName}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                      {request.status.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {request.priority}
                  </td>
                </tr>
              ))
            )}

          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">

        <p className="text-sm text-gray-500">
          Total:{' '}
          <span className="font-semibold text-gray-800">
            {totalElements}
          </span>{' '}
          requests

          <span className="mx-2">•</span>

          Page{' '}
          <span className="font-semibold text-gray-800">
            {totalPages === 0 ? 0 : currentPage + 1}
          </span>{' '}
          of {totalPages}
        </p>

        <div className="flex gap-2">

          <button
            onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
            disabled={currentPage === 0 || loading}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <button
            onClick={() => setCurrentPage((prev) => prev + 1)}
            disabled={currentPage >= totalPages - 1 || loading || totalPages === 0}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>

        </div>
      </div>

    </div>
  )
}

export default Requests
