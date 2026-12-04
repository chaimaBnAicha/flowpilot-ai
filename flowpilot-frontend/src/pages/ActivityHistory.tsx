
import { History } from 'lucide-react'

function ActivityHistory() {
  return (
    <div>
      <h3 className="text-2xl font-bold text-slate-800">Activity History</h3>
      <p className="mt-1 text-sm text-slate-500">
        Follow the history of actions performed in your workspace.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
        <History className="mx-auto mb-4 text-indigo-500" size={40} />
        <h3 className="text-lg font-semibold text-slate-800">
          Recent Activity
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Your activity history will appear here.
        </p>
      </div>
    </div>
  )
}

export default ActivityHistory
