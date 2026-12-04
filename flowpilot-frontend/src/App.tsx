import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import { useAuth } from './context/AuthContext'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Requests from './pages/Requests'
import UsersPage from './pages/Users'
import Notifications from './pages/Notifications'
import ActivityHistory from './pages/ActivityHistory'
import RequestDetails from './pages/RequestDetails'

type ProtectedRouteProps = {
  allowedRoles?: string[]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, loading, user } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

if (allowedRoles && (!user || !allowedRoles.includes(user.role))) {
  return <Navigate to="/" replace />
}

  return <Outlet />
}

function App() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login />
          }
        />

        {/* Toutes les pages nécessitent une authentification */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/requests/:id" element={<RequestDetails />} />
            <Route path="/notifications" element={<Notifications />} />

            {/* ADMIN et MANAGER uniquement */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} />
              }
            >
              <Route path="/users" element={<UsersPage />} />
              <Route path="/history" element={<ActivityHistory />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
