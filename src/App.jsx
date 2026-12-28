import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { CatalogPage } from './pages/CatalogPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ProtectedAdminRoute({ children }) {
  const { isAdminAuthenticated, authLoading } = useStore();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-linen flex items-center justify-center p-6">
        <div className="rounded-3xl bg-white border border-sand px-8 py-6 text-center shadow-sm space-y-2">
          <div className="w-8 h-8 border-3 border-forest/25 border-t-forest rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-forest">
            Verificando sesión administrativa...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/catalogo" replace />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/diseno" element={<DesignSystemPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboardPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/catalogo" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
