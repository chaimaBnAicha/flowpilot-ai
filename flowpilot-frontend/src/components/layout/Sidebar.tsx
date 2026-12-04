
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Bell,
  History,
  Settings,
  HelpCircle,
  Workflow,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUnreadNotificationCount } from '../../services/notificationService'

const menuItems = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/',
    roles: ['ADMIN', 'MANAGER', 'AGENT'],
  },
  {
    label: 'Requests',
    icon: ClipboardList,
    path: '/requests',
    roles: ['ADMIN', 'MANAGER', 'AGENT'],
  },
  {
    label: 'Users',
    icon: Users,
    path: '/users',
    roles: ['ADMIN', 'MANAGER'],
  },
  {
    label: 'Notifications',
    icon: Bell,
    path: '/notifications',
    roles: ['ADMIN', 'MANAGER', 'AGENT'],
  },
  {
    label: 'Activity History',
    icon: History,
    path: '/history',
    roles: ['ADMIN', 'MANAGER'],
  },
]

function Sidebar() {
  const [unreadCount, setUnreadCount] = useState(0)
  const { user } = useAuth()

  const visibleMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.role ?? '')
  )

  useEffect(() => {
    if (!user?.userId) return

    const fetchCount = async () => {
      try {
        const count = await getUnreadNotificationCount(user.userId)
        setUnreadCount(count)
      } catch (error) {
        console.error('Erreur lors du chargement des notifications :', error)
      }
    }

    fetchCount()

    const interval = setInterval(fetchCount, 10000)

    return () => clearInterval(interval)
  }, [user?.userId])

  return (
    <aside className="flex w-64 shrink-0 flex-col bg-[#171b2e] px-5 py-6 text-white">
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500">
          <Workflow size={23} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-wide">FlowPilot</h1>
          <p className="text-xs text-slate-400">AI Workspace</p>
        </div>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                  isActive
                    ? 'bg-indigo-600 font-medium text-white'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {item.label}

              {item.label === 'Notifications' && unreadCount > 0 && (
                <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 pt-5">
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/10 hover:text-white">
          <Settings size={19} />
          Settings
        </button>

        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/10 hover:text-white">
          <HelpCircle size={19} />
          Help Center
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
