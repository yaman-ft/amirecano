'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../lib/AppContext';
import { Transaction, DailyInventory } from '../lib/types';
import { getTransactions, getCurrentDayInventory } from '../lib/storage';
import { analyzeInventory } from '../lib/ai';

export default function Dashboard() {
  const { t, lang } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<DailyInventory | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    const txns = getTransactions();
    setTransactions(txns);
    const inv = getCurrentDayInventory();
    setInventory(inv);
    if (inv) {
      const analysisResult = analyzeInventory(inv, lang);
      setAnalysis(analysisResult);
    }
  }, []);

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const todayTransactions = transactions.filter((t) => t.date === new Date().toISOString().split('T')[0]);
  const todayIncome = todayTransactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const todayExpense = todayTransactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);

  const isRtl = lang === 'ar';

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-6">
        {/* Header */}
        <section
          className="rounded-2xl p-8"
          style={{
            border: '1px solid var(--border)',
            background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-primary))',
          }}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em]" style={{ color: 'var(--accent)' }}>
                {t('app.subtitle')}
              </p>
              <h1 className="mt-3 text-4xl font-semibold gradient-text">Amirecano</h1>
              <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>{t('app.desc')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/inventory" className="rounded-xl px-4 py-2 text-sm font-medium text-white transition hover-lift" style={{ backgroundColor: 'var(--accent)' }}>
                📦 {t('sidebar.inventory')}
              </Link>
              <Link href="/analytics" className="rounded-xl px-4 py-2 text-sm font-medium text-white transition hover-lift" style={{ backgroundColor: 'var(--info)' }}>
                📊 {t('sidebar.analytics')}
              </Link>
            </div>
          </div>
        </section>

        {/* AI Analysis */}
        {analysis && (
          <section
            className="rounded-2xl p-6 backdrop-blur"
            style={{
              border: '1px solid var(--border-accent)',
              backgroundColor: 'var(--accent-bg)',
            }}
          >
            <div className={`flex items-start gap-4 ${isRtl ? 'flex-row' : 'flex-row'}`}>
              <div className="flex-1">
                <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--accent-light)' }}>
                  🤖 {t('dashboard.aiAnalysis')}
                </h2>
                <p className="text-sm mb-2" style={{ color: 'var(--text-primary)' }}>{analysis.prediction}</p>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>💡 {analysis.insight}</p>
                <p className="text-sm" style={{ color: 'var(--accent-light)' }}>✨ {analysis.recommendation}</p>
              </div>
            </div>
          </section>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl p-6 backdrop-blur hover-lift" style={{ border: '1px solid rgba(6, 182, 212, 0.3)', backgroundColor: 'rgba(6, 182, 212, 0.08)' }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm uppercase tracking-wider" style={{ color: 'rgba(6, 182, 212, 0.8)' }}>{t('dashboard.todayIncome')}</p>
              <span className="text-2xl">📈</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: '#22d3ee' }}>{todayIncome.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(6, 182, 212, 0.6)' }}>{t('common.currency')}</p>
          </div>

          <div className="rounded-xl p-6 backdrop-blur hover-lift" style={{ border: '1px solid rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.08)' }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm uppercase tracking-wider" style={{ color: 'rgba(239, 68, 68, 0.8)' }}>{t('dashboard.todayExpense')}</p>
              <span className="text-2xl">📉</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: '#f87171' }}>{todayExpense.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(239, 68, 68, 0.6)' }}>{t('common.currency')}</p>
          </div>

          <div className="rounded-xl p-6 backdrop-blur hover-lift" style={{ border: '1px solid rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm uppercase tracking-wider" style={{ color: 'rgba(16, 185, 129, 0.8)' }}>{t('dashboard.totalIncome')}</p>
              <span className="text-2xl">💰</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: '#34d399' }}>{totalIncome.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(16, 185, 129, 0.6)' }}>{t('common.currency')}</p>
          </div>

          <div className="rounded-xl p-6 backdrop-blur hover-lift" style={{ border: '1px solid rgba(217, 119, 6, 0.3)', backgroundColor: 'rgba(217, 119, 6, 0.08)' }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm uppercase tracking-wider" style={{ color: 'rgba(217, 119, 6, 0.8)' }}>{t('dashboard.balance')}</p>
              <span className="text-2xl">🎯</span>
            </div>
            <p className={`text-2xl font-bold ${balance >= 0 ? '' : ''}`} style={{ color: balance >= 0 ? 'var(--accent-light)' : '#f87171' }}>
              {balance.toFixed(2)}
            </p>
            <p className="text-xs mt-2" style={{ color: 'rgba(217, 119, 6, 0.6)' }}>{t('common.currency')}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/transactions/add"
            className="rounded-xl p-6 hover-lift"
            style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            <p className="text-3xl mb-3">➕</p>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{t('dashboard.addTransaction')}</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('dashboard.addTransactionDesc')}</p>
          </Link>

          <Link
            href="/items"
            className="rounded-xl p-6 hover-lift"
            style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            <p className="text-3xl mb-3">📋</p>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{t('dashboard.manageItems')}</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('dashboard.manageItemsDesc')}</p>
          </Link>

          <Link
            href="/transactions"
            className="rounded-xl p-6 hover-lift"
            style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            <p className="text-3xl mb-3">📑</p>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{t('dashboard.viewTransactions')}</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('dashboard.viewTransactionsDesc')}</p>
          </Link>

          <Link
            href="/reports"
            className="rounded-xl p-6 hover-lift"
            style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
          >
            <p className="text-3xl mb-3">📊</p>
            <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{t('dashboard.viewReports')}</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('dashboard.viewReportsDesc')}</p>
          </Link>
        </div>

        {/* Recent Transactions */}
        <section
          className="rounded-2xl p-6"
          style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
        >
          <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>🕐 {t('dashboard.recentTransactions')}</h2>
          {transactions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>{t('dashboard.noTransactions')}</p>
          ) : (
            <div className="space-y-3">
              {transactions.slice(-5).reverse().map((tr) => (
                <div
                  key={tr.id}
                  className="rounded-lg p-4 hover-lift"
                  style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{tr.date}</p>
                      <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                        {tr.items?.length ? (
                          <span>{tr.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</span>
                        ) : (
                          tr.description
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: tr.type === 'income' ? 'var(--success-bg)' : 'var(--danger-bg)',
                          color: tr.type === 'income' ? 'var(--success)' : 'var(--danger)',
                        }}
                      >
                        {tr.type === 'income' ? `↗️ ${t('dashboard.income')}` : `↘️ ${t('dashboard.expense')}`}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {tr.amount.toFixed(2)} {t('common.currency')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
