import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Cloud,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';

export function AdminLoginPage() {
  const {
    loginAdmin,
    isAdminAuthenticated,
    authLoading,
    isFirebaseConfigured,
  } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    isFirebaseConfigured ? '' : 'admin@fincavillabonita.ec'
  );
  const [password, setPassword] = useState(
    isFirebaseConfigured ? '' : 'demo-semana-2'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && isAdminAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isAdminAuthenticated, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña administrativa.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err?.message ||
          'No se pudo iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linen artisan-grain flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <Link to="/catalogo">
          <BrandMark size="sm" />
        </Link>
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sand text-xs font-bold text-cacao hover:bg-parchment transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver al catálogo
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto my-8">
        <div className="rounded-3xl bg-white border border-sand shadow-lg p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-forest-soft text-forest flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-forest">
              Panel Administrador
            </h1>
            <p className="text-sm text-earth">
              Acceso privado para gestionar perfil institucional, categorías, productos, pedidos y código QR.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-3.5 text-xs leading-relaxed flex items-start gap-2.5 ${
              isFirebaseConfigured
                ? 'bg-forest-soft border-forest/25 text-forest'
                : 'bg-honey-soft border-honey/35 text-cacao'
            }`}
          >
            <Cloud className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>
                Semana 2 ({isFirebaseConfigured ? 'Firebase Auth activo' : 'Modo Demo Local'}):
              </strong>{' '}
              {isFirebaseConfigured
                ? 'Ingresa con el correo y contraseña creados en Firebase Authentication (Plan Spark).'
                : 'Aún no hay credenciales de Firebase en .env. Puedes ingresar con los datos de prueba para probar el CRUD local, o configurar .env siguiendo docs/guia-semana-2-firebase.md.'}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-terracotta-soft border border-terracotta/30 p-3.5 text-xs font-semibold text-terracotta-dark flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5"
              >
                Correo administrativo
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="admin@fincavillabonita.ec"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-linen/60 border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Ingresa tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-linen/60 border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-earth hover:text-cacao cursor-pointer"
                  aria-label={
                    showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-forest hover:bg-forest-light disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              {submitting
                ? 'Verificando credenciales...'
                : 'Ingresar al Panel Administrador'}
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center text-xs text-earth">
        Separación estricta de roles (REQ-06) • Firebase Authentication • Arquitectura $0 USD
      </footer>
    </div>
  );
}
