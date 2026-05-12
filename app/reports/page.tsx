'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../lib/AppContext';
import { Transaction } from '../../lib/types';
import { getTransactions } from '../../lib/storage';

export default function ReportsPage() {
  const { t, lang } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setTransactions(getTransactions());
  }, []);

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const categorySummary = transactions.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = { income: 0, expense: 0 };
    if (t.type === "income") acc[t.category].income += t.amount;
    else acc[t.category].expense += t.amount;
    return acc;
  }, {} as Record<string, { income: number; expense: number }>);

  const isRtl = lang === 'ar';

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-8">
        <section className="card p-8">
          <div>
            <h1 className="text-3xl font-semibold gradient-text">{t('reports.title')}</h1>
            <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>{t('reports.desc')}</p>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="glass-panel p-6 hover-lift">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('reports.totalIncome')}</p>
            <p className="mt-4 text-3xl font-semibold" style={{ color: '#34d399' }}>{totalIncome.toFixed(2)}</p>
          </div>
          <div className="glass-panel p-6 hover-lift">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('reports.totalExpenses')}</p>
            <p className="mt-4 text-3xl font-semibold" style={{ color: '#f87171' }}>{totalExpense.toFixed(2)}</p>
          </div>
          <div className="glass-panel p-6 hover-lift">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('reports.netBalance')}</p>
            <p className="mt-4 text-3xl font-semibold" style={{ color: 'var(--accent-light)' }}>{balance.toFixed(2)}</p>
          </div>
        </section>

        <section className="card p-8">
          <h2 className="text-2xl font-semibold mb-4 gradient-text">{t('reports.summaryByCategory')}</h2>
          {Object.keys(categorySummary).length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>{t('reports.noData')}</p>
          ) : (
            <div className="overflow-x-auto rounded-3xl" style={{ border: '1px solid var(--border)' }}>
              <table className="min-w-full divide-y text-sm" style={{ borderColor: 'var(--border)' }}>
                <thead style={{ backgroundColor: 'var(--bg-secondary)' }}>
                  <tr>
                    <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('transactions.category')}</th>
                    <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('reports.income')}</th>
                    <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('reports.expenses')}</th>
                    <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('reports.net')}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(categorySummary).map(([category, sums]) => (
                    <tr key={category} className="hover-lift" style={{ borderTop: '1px solid var(--border)' }}>
                      <td className="py-4 px-4" style={{ color: 'var(--text-primary)' }}>{category}</td>
                      <td className="py-4 px-4" style={{ color: '#34d399' }}>{sums.income.toFixed(2)}</td>
                      <td className="py-4 px-4" style={{ color: '#f87171' }}>{sums.expense.toFixed(2)}</td>
                      <td className="py-4 px-4" style={{ color: 'var(--accent-light)' }}>{(sums.income - sums.expense).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="flex justify-end">
          <Link
            href="/"
            className="rounded-2xl px-5 py-3 text-sm font-medium text-white transition hover-lift"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {t('transactions.backToDashboard')}
          </Link>
        </div>
      </div>
    </main>
  );
}
