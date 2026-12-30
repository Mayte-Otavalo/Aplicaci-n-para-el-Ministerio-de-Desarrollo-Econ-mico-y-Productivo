import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { CatalogPage } from './pages/CatalogPage';

// Code-splitting por ruta (Semana 6 — Paso 6.1):
// Los compradores en móvil solo descargan el catálogo público; el panel admin y la guía
// visual se cargan bajo demanda únicamente cuando alguien accede a esas rutas.
const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({
    default: m.DesignSystemPage,
  }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);

function RouteLoadingFallback({ label = 'Cargando vista...' }) {
  return (
    <div className="min-h-screen bg-linen flex items-center justify-center p-6">
      <div className="rounded-3xl bg-white border border-sand px-8 py-6 text-center shadow-sm space-y-2.5">
        <div className="w-8 h-8 border-3 border-forest/25 border-t-forest rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-forest">{label}</p>
      </div>
    </div>
  );
}

function ProtectedAdminRoute({ children }) {
  const { isAdminAuthenticated, authLoading } = useStore();

  if (authLoading) {
    return (
      <RouteLoadingFallback label="Verificando sesión administrativa..." />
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
        <Suspense fallback={<RouteLoadingFallback />}>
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
        </Suspense>
      </BrowserRouter>
    </StoreProvider>
  );
}
