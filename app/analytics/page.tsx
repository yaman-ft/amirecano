'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../lib/AppContext';
import { Transaction, DailyInventory } from '@/lib/types';
import { getTransactions, getAllInventories } from '@/lib/storage';
import { analyzeTrends, analyzeInventory } from '@/lib/ai';

export default function AnalyticsPage() {
  const { t, lang } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventories, setInventories] = useState<DailyInventory[]>([]);
  const [trends, setTrends] = useState<any>(null);
  const [period, setPeriod] = useState<7 | 30 | 90>(7);

  useEffect(() => {
    const txns = getTransactions();
    setTransactions(txns);

    const invs = getAllInventories();
    setInventories(invs);

    const trendsAnalysis = analyzeTrends(txns, period, lang);
    setTrends(trendsAnalysis);
  }, [period]);

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const dailyTotals: { [key: string]: { income: number; expense: number } } = {};
  transactions.forEach((t) => {
    if (!dailyTotals[t.date]) {
      dailyTotals[t.date] = { income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      dailyTotals[t.date].income += t.amount;
    } else {
      dailyTotals[t.date].expense += t.amount;
    }
  });

  const categoryBreakdown: { [key: string]: number } = {};
  transactions.forEach((t) => {
    if (!categoryBreakdown[t.category]) {
      categoryBreakdown[t.category] = 0;
    }
    if (t.type === 'income') {
      categoryBreakdown[t.category] += t.amount;
    }
  });

  const topCategories = Object.entries(categoryBreakdown)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const itemTotals: { [key: string]: number } = {};
  transactions.forEach((t) => {
    if (t.items) {
      t.items.forEach((item) => {
        if (!itemTotals[item.name]) {
          itemTotals[item.name] = 0;
        }
        itemTotals[item.name] += item.quantity;
      });
    }
  });

  const topItems = Object.entries(itemTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const isRtl = lang === 'ar';

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">📊 {t('analytics.title')}</h1>
          <Link
            href="/"
            className="rounded-lg px-4 py-2 transition hover-lift"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            {isRtl ? '←' : '→'} {t('common.back')}
          </Link>
        </div>

        {/* Period Selector */}
        <div className="flex gap-2">
          {([7, 30, 90] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="rounded-lg px-4 py-2 font-semibold transition"
              style={{
                backgroundColor: period === p ? 'var(--accent)' : 'var(--bg-tertiary)',
                color: period === p ? 'white' : 'var(--text-secondary)',
              }}
            >
              {p === 7 ? t('analytics.last7') : p === 30 ? t('analytics.last30') : t('analytics.last90')}
            </button>
          ))}
        </div>

        {/* AI Trends Analysis */}
        {trends && (
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border-accent)', backgroundColor: 'var(--accent-bg)' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--accent-light)' }}>🤖 {t('analytics.trendAnalysis')}</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>📈 {t('analytics.prediction')}:</p>
                <p style={{ color: 'var(--text-primary)' }}>{trends.prediction}</p>
              </div>
              <div>
                <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>💡 {t('analytics.recommendation')}:</p>
                <p style={{ color: 'var(--text-primary)' }}>{trends.recommendation}</p>
              </div>
              <div>
                <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>✨ {t('analytics.insight')}:</p>
                <p style={{ color: 'var(--text-primary)' }}>{trends.insight}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl p-6 hover-lift" style={{ border: '1px solid rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(16, 185, 129, 0.8)' }}>{t('analytics.totalRevenue')}</p>
            <p className="text-3xl font-bold mt-3" style={{ color: '#34d399' }}>{totalIncome.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(16, 185, 129, 0.6)' }}>{t('common.currency')}</p>
          </div>
          <div className="rounded-xl p-6 hover-lift" style={{ border: '1px solid rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(239, 68, 68, 0.8)' }}>{t('analytics.totalExpenses')}</p>
            <p className="text-3xl font-bold mt-3" style={{ color: '#f87171' }}>{totalExpense.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(239, 68, 68, 0.6)' }}>{t('common.currency')}</p>
          </div>
          <div className="rounded-xl p-6 hover-lift" style={{ border: '1px solid rgba(217, 119, 6, 0.3)', backgroundColor: 'rgba(217, 119, 6, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(217, 119, 6, 0.8)' }}>{t('analytics.totalBalance')}</p>
            <p className={`text-3xl font-bold mt-3`} style={{ color: balance >= 0 ? 'var(--accent-light)' : '#f87171' }}>
              {balance.toFixed(2)}
            </p>
            <p className="text-xs mt-2" style={{ color: 'rgba(217, 119, 6, 0.6)' }}>{t('common.currency')}</p>
          </div>
        </div>

        {/* Main Analytics */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Categories */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>🏆 {t('analytics.topCategories')}</h2>
            {topCategories.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>{t('analytics.noData')}</p>
            ) : (
              <ul className="space-y-3">
                {topCategories.map(([category, amount], index) => (
                  <li key={category} className="flex items-center justify-between p-3 rounded-lg hover-lift" style={{ backgroundColor: 'var(--glass-bg)' }}>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full font-semibold text-sm" style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-light)' }}>
                        {index + 1}
                      </span>
                      <span style={{ color: 'var(--text-primary)' }}>{category}</span>
                    </div>
                    <span className="font-semibold" style={{ color: 'var(--accent-light)' }}>{amount.toFixed(2)} {t('common.currency')}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Top Items */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>⭐ {t('analytics.topItems')}</h2>
            {topItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>{t('analytics.noData')}</p>
            ) : (
              <ul className="space-y-3">
                {topItems.map(([item, quantity], index) => (
                  <li key={item} className="flex items-center justify-between p-3 rounded-lg hover-lift" style={{ backgroundColor: 'var(--glass-bg)' }}>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-8 h-8 rounded-full font-semibold text-sm" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                        {index + 1}
                      </span>
                      <span style={{ color: 'var(--text-primary)' }}>{item}</span>
                    </div>
                    <span className="font-semibold" style={{ color: '#34d399' }}>{quantity} {t('common.units')}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Daily Performance */}
        <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>📅 {t('analytics.dailyPerformance')}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th className={`px-4 py-3 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('transactions.date')}</th>
                  <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('analytics.totalRevenue')}</th>
                  <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('analytics.totalExpenses')}</th>
                  <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('reports.net')}</th>
                  <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('transactions.title')}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {Object.entries(dailyTotals)
                  .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                  .slice(0, 10)
                  .map(([date, totals]) => {
                    const net = totals.income - totals.expense;
                    const dayTransactions = transactions.filter(t => t.date === date).length;
                    return (
                      <tr key={date} className="hover-lift">
                        <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{date}</td>
                        <td className="px-4 py-3 text-center font-semibold" style={{ color: '#34d399' }}>{totals.income.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center font-semibold" style={{ color: '#f87171' }}>{totals.expense.toFixed(2)}</td>
                        <td className={`px-4 py-3 text-center font-semibold`} style={{ color: net >= 0 ? 'var(--accent-light)' : '#f87171' }}>
                          {net.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 text-center" style={{ color: 'var(--text-muted)' }}>{dayTransactions}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Historical Day End Summaries */}
        {inventories.length > 0 && (
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>📋 {t('analytics.dayEndSummaries')}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th className={`px-4 py-3 ${isRtl ? 'text-right' : 'text-left'} font-semibold`} style={{ color: 'var(--text-primary)' }}>{t('transactions.date')}</th>
                    <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('analytics.totalRevenue')}</th>
                    <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('analytics.totalExpenses')}</th>
                    <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('endDay.netProfit')}</th>
                    <th className="px-4 py-3 text-center font-semibold" style={{ color: 'var(--text-primary)' }}>{t('transactions.type')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {inventories.slice(-10).reverse().map((inv) => (
                    <tr key={inv.id} className="hover-lift">
                      <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{inv.date}</td>
                      <td className="px-4 py-3 text-center font-semibold" style={{ color: '#34d399' }}>{inv.totalRevenue.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center font-semibold" style={{ color: '#f87171' }}>{inv.totalExpenses.toFixed(2)}</td>
                      <td className={`px-4 py-3 text-center font-semibold`} style={{ color: inv.netProfit >= 0 ? 'var(--accent-light)' : '#f87171' }}>
                        {inv.netProfit.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
                          ✓ {t('analytics.closed')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
