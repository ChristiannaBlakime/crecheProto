import { type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoginPage } from '@/pages/LoginPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ReseauPage } from '@/pages/ReseauPage'
import { AuditPage } from '@/pages/AuditPage'
import { AlertesPage } from '@/pages/AlertesPage'
import { AnalysePage } from '@/pages/AnalysePage'
import { HistoriquePage } from '@/pages/HistoriquePage'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const currentUser = useAppStore(s => s.currentUser)
  if (!currentUser) return <Navigate to="/login" replace />
  return <AppLayout>{children}</AppLayout>
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reseau"
          element={
            <ProtectedRoute>
              <ReseauPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/audit"
          element={
            <ProtectedRoute>
              <AuditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alertes"
          element={
            <ProtectedRoute>
              <AlertesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analyse"
          element={
            <ProtectedRoute>
              <AnalysePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/historique"
          element={
            <ProtectedRoute>
              <HistoriquePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
