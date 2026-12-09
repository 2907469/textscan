import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const RecognitionDetailPage = lazy(() => import('./pages/RecognitionDetailPage'));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage'));
const PostRulesPage = lazy(() => import('./pages/PostRulesPage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" />
        <p>Проверка сессии...</p>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="layout">
          <Navbar />
          <main className="main-content">
            <Suspense fallback={<div className="empty-state"><div className="spinner" /></div>}>
              <Routes>
                <Route path="/login" element={<AuthPage mode="login" />} />
                <Route path="/register" element={<AuthPage mode="register" />} />
                <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/recognitions/:id" element={<ProtectedRoute><RecognitionDetailPage /></ProtectedRoute>} />
                <Route path="/collections" element={<ProtectedRoute><CollectionsPage /></ProtectedRoute>} />
                <Route path="/rules" element={<ProtectedRoute><PostRulesPage /></ProtectedRoute>} />
                <Route path="/admin" element={<ProtectedRoute adminOnly><AdminUsersPage /></ProtectedRoute>} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
