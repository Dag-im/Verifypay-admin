import { AppPages } from './pages/AdminPages'
import { AuthProvider } from './lib/auth-provider'
import { useAuth } from './lib/use-auth'
import { AdminLoginScreen } from './pages/AdminPages'

function AppContent() {
  const { accessToken, isLoading, user } = useAuth()
  if (isLoading) return <main className="min-h-screen bg-background" aria-label="Loading admin console" />
  if (!accessToken || user?.role !== 'PLATFORM_ADMIN') return <AdminLoginScreen />
  return <AppPages />
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
