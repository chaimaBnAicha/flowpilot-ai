
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

function MainLayout() {
  return (
    <div className="flex min-h-screen bg-[#f8f9fc]">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <Topbar />

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default MainLayout
