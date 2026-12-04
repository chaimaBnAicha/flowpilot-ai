
import {
  ClipboardList,
  Clock,
  TrendingUp,
  CheckCircle2,
  Plus,
  Sparkles,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useEffect, useState } from 'react'
import { getAllRequestsForDashboard, type Request } from '../services/requestService'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
    const [requests, setRequests] = useState<Request[]>([])
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()
useEffect(() => {
  const fetchRequests = async () => {
    try {
      const data = await getAllRequestsForDashboard()
      setRequests(data)
    } catch (error) {
      console.error('Error loading dashboard statistics:', error)
    } finally {
      setLoading(false)
    }
  }

  fetchRequests()
}, [])

const totalRequests = requests.length

const pendingRequests = requests.filter(
  (request) => request.status === 'PENDING'
).length

const inProgressRequests = requests.filter(
  (request) => request.status === 'IN_PROGRESS'
).length

const completedRequests = requests.filter(
  (request) => request.status === 'RESOLVED'
).length
const resolutionRate =
  totalRequests === 0
    ? 0
    : Math.round((completedRequests / totalRequests) * 100)
const urgentRequests = requests.filter(
  (request) => request.priority === 'URGENT'
).length
    const activityData = Array.from({ length: 7 }, (_, index) => {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() - (6 - index))

  const month = date.toLocaleDateString('en-US', { month: 'short' })
  const year = date.getFullYear()

  const count = requests.filter((request) => {
    const requestDate = new Date(request.createdAt)

    return (
      requestDate.getMonth() === date.getMonth() &&
      requestDate.getFullYear() === year
    )
  }).length

  return {
    month,
    requests: count,
  }
})
const recentRequests = [...requests]
  .sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  )
  .slice(0, 5)
const stats = [
  {
    label: 'Total Requests',
    value: totalRequests,
    icon: ClipboardList,
    color: 'bg-indigo-100 text-indigo-600',
  },
  {
    label: 'Pending Requests',
    value: pendingRequests,
    icon: Clock,
    color: 'bg-amber-100 text-amber-600',
  },
  {
    label: 'In Progress',
    value: inProgressRequests,
    icon: TrendingUp,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    label: 'Completed',
    value: completedRequests,
    icon: CheckCircle2,
    color: 'bg-emerald-100 text-emerald-600',
  },
]
const priorityData = [
  {
    name: 'Low',
    value: requests.filter((r) => r.priority === 'LOW').length,
    color: '#94a3b8',
  },
  {
    name: 'Medium',
    value: requests.filter((r) => r.priority === 'MEDIUM').length,
    color: '#6366f1',
  },
  {
    name: 'High',
    value: requests.filter((r) => r.priority === 'HIGH').length,
    color: '#f59e0b',
  },
  {
    name: 'Urgent',
    value: requests.filter((r) => r.priority === 'URGENT').length,
    color: '#ef4444',
  },
]
  return (
    
    <div>
        <div className="mb-8 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-100">
        <div className="flex items-center gap-3">
          <Sparkles size={25} />
          <div>
            <h3 className="text-lg font-semibold">
              Welcome to FlowPilot AI
            </h3>
            <p className="mt-1 text-sm text-indigo-100">
              Your intelligent workspace for managing requests and team
              workflows.
            </p>
          </div>
        </div>
      </div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Overview</h3>
          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage your team's requests.
          </p>
        </div>
        

<button
  onClick={() => navigate('/requests', { state: { openCreateForm: true } })}
  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
>          <Plus size={18} />
          Create Request
        </button>
      </div>
      
      
      
      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

      <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500">
        Resolution Rate
      </p>

      <h3 className="mt-3 text-3xl font-bold text-slate-800">
        {loading ? '...' : `${resolutionRate}%`}
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        Percentage of resolved requests
      </p>
    </div>

    <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
      <CheckCircle2 size={24} />
    </div>
  </div>

  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
    <div
      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
      style={{ width: `${resolutionRate}%` }}
    />
  </div>
</div>
<div className="mb-8 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
  <div className="flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500">
        Urgent Requests
      </p>

      <h3 className="mt-3 text-3xl font-bold text-red-600">
        {loading ? '...' : urgentRequests}
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        Requests requiring urgent attention
      </p>
    </div>

    <div className="rounded-xl bg-red-100 p-3 text-red-600">
      <Clock size={24} />
    </div>
  </div>
</div>
</div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h3 className="mt-4 text-3xl font-bold text-slate-800">
{loading ? '...' : stat.value}              </h3>

              
            </div>
          )
        })}
      </div>
<div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Requests Overview
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Monthly request activity
            </p>
          </div>

          <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-600">
            Last 7 months
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activityData}>
              <defs>
                <linearGradient
                  id="requestGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e9edf5"
              />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="requests"
                stroke="#6366f1"
                strokeWidth={3}
                fill="url(#requestGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
  <div className="mb-6">
    <h3 className="text-lg font-bold text-slate-800">
      Priority Overview
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Distribution of requests by priority
    </p>
  </div>

  {loading ? (
    <p className="py-12 text-center text-sm text-slate-500">
      Loading priorities...
    </p>
  ) : (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={priorityData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={4}
          >
            {priorityData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>

          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )}
</div>
</div>
      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
  <div className="flex items-center justify-between border-b border-slate-100 p-6">
    <div>
      <h3 className="text-lg font-bold text-slate-800">
        Recent Requests
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        The latest 5 requests submitted
      </p>
    </div>
  </div>
  

  {loading ? (
    <p className="p-6 text-sm text-slate-500">Loading requests...</p>
  ) : recentRequests.length === 0 ? (
    <p className="p-6 text-sm text-slate-500">No requests found.</p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-6 py-4">Request</th>
            <th className="px-6 py-4">Requester</th>
            <th className="px-6 py-4">Priority</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Created</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {recentRequests.map((request) => (
<tr
  key={request.id}
  onClick={() => navigate(`/requests/${request.id}`)}
  className="cursor-pointer transition hover:bg-indigo-50/50"
>              <td className="px-6 py-4">
                <p className="font-medium text-slate-800">
                  {request.title}
                </p>
                <p className="text-xs text-slate-400">
                  #{request.id}
                </p>
              </td>

              <td className="px-6 py-4 text-sm text-slate-600">
                {request.requesterName}
              </td>

              <td className="px-6 py-4">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
                  {request.priority}
                </span>
              </td>

              <td className="px-6 py-4">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
                  {request.status.replace('_', ' ')}
                </span>
              </td>

              <td className="px-6 py-4 text-sm text-slate-500">
                {new Date(request.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>
    </div>
  )
}

export default Dashboard
