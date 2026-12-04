import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const ChooseRolePage = lazy(() => import('./pages/ChooseRolePage'))
const HomePage = lazy(() => import('./pages/HomePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function Protected({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (!user.role) return <Navigate to="/choose-role" replace />
  return children
}

function RoleGate({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  if (user.role) return <Navigate to="/home" replace />
  return children
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  if (!user) return children
  return <Navigate to={user.role ? '/home' : '/choose-role'} replace />
}

function Entry() {
  const { user, initializing } = useAuth()
  if (initializing) return <div className="splash">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role ? '/home' : '/choose-role'} replace />
}

export default function App() {
  return (
    <Suspense fallback={<div className="splash">Loading…</div>}>
      <Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/home" element={<Protected><HomePage /></Protected>} />
        <Route path="/choose-role" element={<RoleGate><ChooseRolePage /></RoleGate>} />
        <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><SignupPage /></GuestOnly>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
