import { Routes, Route } from 'react-router'
import UserPage from './pages/UserPage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboard from './pages/AdminDashboard'
import OwnerLoginPage from './pages/OwnerLoginPage'
import OwnerDashboard from './pages/OwnerDashboard'
import ParticlesBg from './components/ParticlesBg'

function App() {
  return (
    <div className="min-h-screen bg-black relative overflow-x-hidden">
      <ParticlesBg />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<UserPage />} />
          <Route path="/admin/:username" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard/:adminId" element={<AdminDashboard />} />
          <Route path="/owner" element={<OwnerLoginPage />} />
          <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
