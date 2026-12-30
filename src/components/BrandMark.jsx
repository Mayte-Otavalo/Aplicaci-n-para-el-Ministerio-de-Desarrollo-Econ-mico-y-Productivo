import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';

export function BrandMark({ light = false, size = 'md' }) {
  const { organization } = useStore();
  const [logoError, setLogoError] = useState(false);

  const boxSize = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleSize = size === 'sm' ? 'text-base' : 'text-lg sm:text-xl';

  const logoUrl = organization?.logoUrl?.trim();

  useEffect(() => {
    setLogoError(false);
  }, [logoUrl]);

  const showCustomLogo = Boolean(logoUrl && !logoError);

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${boxSize} rounded-2xl flex items-center justify-center shrink-0 shadow-sm overflow-hidden ${
          light
            ? 'bg-linen/15 border border-linen/25 text-linen'
            : 'bg-forest text-linen'
        }`}
      >
        {showCustomLogo ? (
          <img
            src={logoUrl}
            alt={`Logotipo de ${organization.nombre}`}
            onError={() => setLogoError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <path
              d="M16 26V12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M16 14C16 9.5 19.5 6 24.5 6C24.5 11 21 14.5 16 14Z"
              fill="#D49424"
              fillOpacity="0.9"
            />
            <path
              d="M16 18C16 13.5 12.5 10 7.5 10C7.5 15 11 18.5 16 18Z"
              fill="currentColor"
              fillOpacity="0.9"
            />
            <circle cx="16" cy="26" r="2" fill="#C2592B" />
          </svg>
        )}
      </div>
      <div className="leading-tight min-w-0">
        <span
          className={`block font-display font-semibold tracking-tight truncate ${titleSize} ${
            light ? 'text-white' : 'text-forest'
          }`}
        >
          {organization?.nombre || 'Finca Villa Bonita'}
        </span>
        <span
          className={`block text-[11px] font-semibold uppercase tracking-[0.14em] truncate ${
            light ? 'text-linen/75' : 'text-earth'
          }`}
        >
          {organization?.subtitulo || 'Productos Artesanales'}
        </span>
      </div>
    </div>
  );
}
