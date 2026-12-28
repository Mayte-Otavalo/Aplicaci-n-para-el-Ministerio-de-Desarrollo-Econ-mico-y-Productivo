import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../context/StoreContext';
import { isFirebaseConfigured } from '../services/config';

export function AdminLoginPage() {
  const { loginAdmin } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@fincavillabonita.ec');
  const [password, setPassword] = useState('••••••••••');

  const handleLogin = (e) => {
    e.preventDefault();
    loginAdmin();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-linen artisan-grain flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link to="/catalogo">
          <BrandMark size="sm" />
        </Link>
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-sand text-xs font-bold text-cacao hover:bg-parchment"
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
              Acceso privado para gestionar productos, historias, pedidos y código QR.
            </p>
          </div>

          <div className="rounded-2xl bg-honey-soft border border-honey/35 p-3.5 text-xs text-cacao leading-relaxed">
            <strong>Semana 1 ({isFirebaseConfigured ? 'Firebase listo' : 'Modo Prototipo'}):</strong>{' '}
            {isFirebaseConfigured
              ? 'Entorno Firebase detectado.'
              : 'Puedes ingresar directamente con los datos precargados para demostrar el panel. En Semana 2 se conectará Firebase Authentication real.'}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                Correo administrativo
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-linen/60 border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-earth mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-earth absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-linen/60 border border-sand text-sm text-cacao focus:outline-none focus:ring-2 focus:ring-forest/30 focus:border-forest"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              Ingresar al Panel Administrador
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center text-xs text-earth">
        Separación estricta de vistas (REQ-06) • Arquitectura $0 USD
      </footer>
    </div>
  );
}
