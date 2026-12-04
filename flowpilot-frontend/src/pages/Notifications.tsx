
import { useEffect, useState } from 'react'
import { Bell, Check, Clock, MessageSquare, UserPlus, RefreshCw, CheckCircle } from 'lucide-react'
import {
  getNotifications,
  markNotificationAsRead,
  type Notification,
} from '../services/notificationService'

function Notifications() {
  const userId = 2

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getNotifications(userId)
      setNotifications(data)
    } catch (err) {
      console.error(err)
      setError('Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markNotificationAsRead(userId, notificationId)

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === notificationId
            ? { ...notification, read: true }
            : notification
        )
      )
    } catch (err) {
      console.error(err)
      setError('Unable to update notification.')
    }
  }

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'REQUEST_ASSIGNED':
        return <UserPlus size={20} />
      case 'REQUEST_REASSIGNED':
        return <RefreshCw size={20} />
      case 'STATUS_CHANGED':
        return <CheckCircle size={20} />
      case 'NEW_COMMENT':
        return <MessageSquare size={20} />
      default:
        return <Bell size={20} />
    }
  }

  const unreadCount = notifications.filter((item) => !item.read).length

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Notifications</h3>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated on your latest activities.
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
          {unreadCount} unread
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {loading && (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500">
            Loading notifications...
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && notifications.length === 0 && (
          <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-sm">
            <Bell className="mx-auto mb-4 text-indigo-500" size={40} />
            <h3 className="text-lg font-semibold text-slate-800">
              No notifications yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              You will find your notifications here.
            </p>
          </div>
        )}

        {!loading && notifications.map((notification) => (
          <div
            key={notification.id}
            className={`flex items-start gap-4 rounded-2xl border p-5 shadow-sm transition ${
              notification.read
                ? 'border-slate-100 bg-white'
                : 'border-indigo-100 bg-indigo-50/40'
            }`}
          >
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
              {getIcon(notification.type)}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-semibold text-slate-800">
                  {notification.title}
                </h4>

                {!notification.read && (
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                    New
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-600">
                {notification.message}
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <Clock size={14} />
                {new Date(notification.createdAt).toLocaleString()}
              </div>
            </div>

            {!notification.read && (
              <button
                onClick={() => handleMarkAsRead(notification.id)}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-medium text-indigo-600 transition hover:bg-indigo-100"
              >
                <Check size={15} />
                Mark as read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Notifications
