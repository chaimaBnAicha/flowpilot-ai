
import { Users } from 'lucide-react'

function UsersPage() {
  return (
    <div>
      <h3 className="text-2xl font-bold text-slate-800">Users</h3>
      <p className="mt-1 text-sm text-slate-500">
        Manage your team members and their roles.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
        <Users className="mx-auto mb-4 text-indigo-500" size={40} />
        <h3 className="text-lg font-semibold text-slate-800">
          User Management
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Your team members will appear here.
        </p>
      </div>
    </div>
  )
}

export default UsersPage
