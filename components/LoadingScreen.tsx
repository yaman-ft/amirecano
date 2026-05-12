'use client';

import { useApp } from '../lib/AppContext';

export default function LoadingScreen() {
  const { t } = useApp();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="flex flex-col items-center gap-8">
        {/* Coffee Cup Animation */}
        <div className="relative flex items-center justify-center">
          {/* Steam */}
          <div className="absolute -top-6 flex gap-1">
            <div className="w-1 h-6 rounded-full opacity-60 loading-steam" style={{ backgroundColor: 'var(--accent)', animationDelay: '0s' }}></div>
            <div className="w-1 h-8 rounded-full opacity-60 loading-steam" style={{ backgroundColor: 'var(--accent-light)', animationDelay: '0.3s' }}></div>
            <div className="w-1 h-5 rounded-full opacity-60 loading-steam" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.6s' }}></div>
          </div>

          {/* Cup body */}
          <div className="relative w-20 h-16 rounded-b-full rounded-t-lg loading-glow" style={{
            backgroundColor: 'var(--bg-tertiary)',
            border: '3px solid var(--accent)',
          }}>
            {/* Coffee liquid */}
            <div className="absolute bottom-2 left-1 right-1 h-8 rounded-b-full" style={{
              background: 'linear-gradient(180deg, var(--accent), var(--accent-dark))',
            }}></div>
            {/* Cup handle */}
            <div className="absolute -right-5 top-3 w-4 h-8 rounded-r-full" style={{
              border: '3px solid var(--accent)',
              backgroundColor: 'transparent',
            }}></div>
          </div>
        </div>

        {/* Text */}
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2 tracking-wider gradient-text">
            {t('loading.title')}
          </h1>
          <div className="flex gap-1.5 justify-center mt-3">
            <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent)', animationDelay: '0s' }}></span>
            <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent-light)', animationDelay: '0.2s' }}></span>
            <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.4s' }}></span>
          </div>
        </div>

        <p className="text-sm tracking-widest" style={{ color: 'var(--text-muted)' }}>{t('loading.subtitle')}</p>
      </div>
    </div>
  );
}
