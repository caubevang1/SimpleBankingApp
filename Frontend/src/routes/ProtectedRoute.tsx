import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../stores/auth.store'

// Bảo vệ route phía client: chưa đăng nhập thì redirect về Login
export default function ProtectedRoute() {
  const token = useAuthStore((state) => state.token)

  if (!token) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}
