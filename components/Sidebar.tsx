'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../lib/AppContext';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { t, theme, toggleTheme, lang, toggleLang, dir } = useApp();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (path: string) => pathname === path;

  const menuItems = [
    { href: '/', icon: '📊', labelKey: 'sidebar.dashboard', path: '/' },
    { href: '/inventory', icon: '📦', labelKey: 'sidebar.inventory', path: '/inventory' },
    { href: '/transactions', icon: '📑', labelKey: 'sidebar.transactions', path: '/transactions' },
    { href: '/transactions/add', icon: '➕', labelKey: 'sidebar.addTransaction', path: '/transactions/add' },
    { href: '/items', icon: '📋', labelKey: 'sidebar.items', path: '/items' },
    { href: '/analytics', icon: '📈', labelKey: 'sidebar.analytics', path: '/analytics' },
    { href: '/reports', icon: '📊', labelKey: 'sidebar.reports', path: '/reports' },
  ];

  const sidebarStyle = {
    background: 'linear-gradient(180deg, var(--bg-secondary), var(--bg-primary))',
    borderColor: 'var(--border)',
  };

  return (
    <>
      <aside
        className={`fixed ${dir === 'rtl' ? 'right-0 border-l' : 'left-0 border-r'} top-0 h-screen z-40 flex flex-col transition-all duration-300 ${
          isOpen ? 'w-64' : 'w-20'
        }`}
        style={sidebarStyle}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-4"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          {isOpen && (
            <div>
              <h1 className="text-lg font-bold gradient-text">Amirecano</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t('app.tagline')}</p>
            </div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg transition"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--glass-bg)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            title={isOpen ? t('common.close') : t('common.open')}
          >
            <span className="text-lg">{isOpen ? (dir === 'rtl' ? '←' : '→') : (dir === 'rtl' ? '→' : '←')}</span>
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition group`}
              style={{
                backgroundColor: isActive(item.path) ? 'var(--accent-bg)' : 'transparent',
                border: isActive(item.path) ? '1px solid var(--border-accent)' : '1px solid transparent',
                color: isActive(item.path) ? 'var(--accent-light)' : 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'var(--glass-bg)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
              title={!isOpen ? t(item.labelKey) : ''}
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              {isOpen && (
                <span className="text-sm font-medium truncate">{t(item.labelKey)}</span>
              )}
              {!isOpen && (
                <div
                  className={`absolute ${dir === 'rtl' ? 'right-full mr-2' : 'left-full ml-2'} px-2 py-1 text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none`}
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {t(item.labelKey)}
                </div>
              )}
            </Link>
          ))}
        </nav>

        {/* Theme & Language Toggles */}
        <div className="p-4 space-y-2" style={{ borderTop: '1px solid var(--border)' }}>
          {mounted && isOpen && (
            <>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-3 w-full px-4 py-2 rounded-lg text-sm transition"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--glass-bg)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <span className="text-lg">{theme === 'dark' ? '☀️' : '🌙'}</span>
                <span>{theme === 'dark' ? t('theme.light') : t('theme.dark')}</span>
              </button>
              <button
                onClick={toggleLang}
                className="flex items-center gap-3 w-full px-4 py-2 rounded-lg text-sm transition"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--glass-bg)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                <span className="text-lg">🌐</span>
                <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
              </button>
            </>
          )}
          {mounted && !isOpen && (
            <div className="flex flex-col items-center gap-2">
              <button onClick={toggleTheme} className="p-2 rounded-lg transition" style={{ color: 'var(--text-secondary)' }} title={theme === 'dark' ? t('theme.light') : t('theme.dark')}>
                <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
              </button>
              <button onClick={toggleLang} className="p-2 rounded-lg transition" style={{ color: 'var(--text-secondary)' }} title={lang === 'ar' ? 'English' : 'العربية'}>
                <span>🌐</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {isOpen ? (
              <p>© 2024 {t('sidebar.version')}</p>
            ) : (
              <p className="text-center">{t('sidebar.version')}</p>
            )}
          </div>
        </div>
      </aside>

      {/* Spacer */}
      <div className={`transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`} />

      {/* Mobile overlay */}
      {isOpen && (
        <button
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}
    </>
  );
}
