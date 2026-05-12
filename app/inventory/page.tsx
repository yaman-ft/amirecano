'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../lib/AppContext';
import { Item, InventoryItem, DailyInventory } from '@/lib/types';
import { getItems, getCurrentDayInventory, saveDayInventory, getTransactionsByDate, saveDayEndSummary, clearCurrentDayInventory } from '@/lib/storage';
import { suggestRestockItems, analyzeInventory, generateDailyReport } from '@/lib/ai';

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

type EndDayPhase = 'idle' | 'closing' | 'done';

export default function InventoryPage() {
  const { t, lang } = useApp();
  const [items, setItems] = useState<Item[]>([]);
  const [inventory, setInventory] = useState<DailyInventory | null>(null);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [endDayPhase, setEndDayPhase] = useState<EndDayPhase>('idle');
  const [report, setReport] = useState('');
  const [restockSuggestions, setRestockSuggestions] = useState<{ item: InventoryItem; urgency: "low" | "medium" | "high" }[]>([]);
  const [analysis, setAnalysisState] = useState<any>(null);

  useEffect(() => {
    const allItems = getItems();
    setItems(allItems);

    const today = new Date().toISOString().split('T')[0];
    let inv = getCurrentDayInventory();

    if (!inv) {
      const transactions = getTransactionsByDate(today);
      const todayRevenue = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const todayExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

      const newInvItems: InventoryItem[] = allItems.map(item => ({
        itemId: item.id,
        name: item.name,
        category: item.category,
        initialStock: item.initialStock || 10,
        sold: 0,
        returned: 0,
        finalStock: (item.initialStock || 10),
        totalRevenue: 0,
      }));

      inv = {
        id: generateId(),
        date: today,
        items: newInvItems,
        totalRevenue: todayRevenue,
        totalExpenses: todayExpenses,
        netProfit: todayRevenue - todayExpenses,
        closed: false,
      };

      saveDayInventory(inv);
    }

    setInventory(inv);
    setInventoryItems(inv.items);
  }, []);

  const handleSoldChange = (itemId: string, value: number) => {
    const price = items.find(i => i.id === itemId)?.price || 0;
    const updated = inventoryItems.map(item => {
      if (item.itemId === itemId) {
        const sold = Math.max(0, value || 0);
        const finalStock = item.initialStock - sold - item.returned;
        return {
          ...item,
          sold,
          finalStock: Math.max(0, finalStock),
          totalRevenue: sold * price,
        };
      }
      return item;
    });
    setInventoryItems(updated);

    if (inventory) {
      const updated_inv = { ...inventory, items: updated };
      saveDayInventory(updated_inv);
      setInventory(updated_inv);
    }
  };

  const handleReturnedChange = (itemId: string, value: number) => {
    const updated = inventoryItems.map(item => {
      if (item.itemId === itemId) {
        const returned = Math.max(0, value || 0);
        const finalStock = item.initialStock - item.sold - returned;
        return {
          ...item,
          returned,
          finalStock: Math.max(0, finalStock),
        };
      }
      return item;
    });
    setInventoryItems(updated);

    if (inventory) {
      const updated_inv = { ...inventory, items: updated };
      saveDayInventory(updated_inv);
      setInventory(updated_inv);
    }
  };

  const handleEndDay = async () => {
    if (!inventory) return;
    setEndDayPhase('closing');

    await new Promise(resolve => setTimeout(resolve, 1500));

    const closedInventory: DailyInventory = {
      ...inventory,
      closed: true,
      closedAt: new Date().toISOString(),
    };

    saveDayEndSummary(closedInventory);
    clearCurrentDayInventory();

    const analysisResult = analyzeInventory(inventory, lang);
    setAnalysisState(analysisResult);
    setReport(generateDailyReport(inventory, lang));
    setRestockSuggestions(suggestRestockItems(inventory, []));
    setEndDayPhase('done');
  };

  const totalRevenue = inventoryItems.reduce((sum, item) => sum + item.totalRevenue, 0);
  const totalSold = inventoryItems.reduce((sum, item) => sum + item.sold, 0);

  const isRtl = lang === 'ar';

  // End Day Success View
  if (endDayPhase === 'done') {
    const profitMargin = inventory && inventory.totalRevenue > 0
      ? ((inventory.totalRevenue - inventory.totalExpenses) / inventory.totalRevenue) * 100
      : 0;

    return (
      <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
        <div className="w-full space-y-8">
          <div className="text-center mb-8">
            <p className="text-5xl mb-4">✅</p>
            <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--success)' }}>{t('endDay.successTitle')}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{t('endDay.successDesc')}</p>
          </div>

          <div className="space-y-6">
            {/* AI Analysis */}
            {analysis && (
              <div className="rounded-xl p-6" style={{ border: '1px solid var(--border-accent)', backgroundColor: 'var(--accent-bg)' }}>
                <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--accent-light)' }}>🤖 {t('endDay.analysis')}</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>📊 {t('endDay.prediction')}:</p>
                    <p style={{ color: 'var(--text-primary)' }}>{analysis.prediction}</p>
                  </div>
                  <div>
                    <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>💡 {t('endDay.recommendation')}:</p>
                    <p style={{ color: 'var(--text-primary)' }}>{analysis.recommendation}</p>
                  </div>
                  <div>
                    <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>✨ {t('endDay.insight')}:</p>
                    <p style={{ color: 'var(--text-primary)' }}>{analysis.insight}</p>
                  </div>
                  <div>
                    <p className="text-sm mb-1" style={{ color: 'var(--accent)' }}>📈 {t('endDay.profitMargin')}:</p>
                    <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(profitMargin, 100)}%`,
                          backgroundColor: profitMargin > 30 ? 'var(--success)' : profitMargin > 15 ? 'var(--accent)' : 'var(--danger)',
                        }}
                      ></div>
                    </div>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{profitMargin.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            )}

            {/* Daily Report */}
            {report && (
              <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}>
                <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--accent-light)' }}>📋 {t('endDay.dailyReport')}</h2>
                <pre className="text-sm whitespace-pre-wrap font-mono" style={{ color: 'var(--text-secondary)' }}>
                  {report}
                </pre>
              </div>
            )}

            {/* Restock Suggestions */}
            {restockSuggestions.length > 0 && (
              <div className="rounded-xl p-6" style={{ border: '1px solid rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.08)' }}>
                <h2 className="text-lg font-semibold mb-4" style={{ color: '#f87171' }}>⚠️ {t('endDay.stockAlerts')}</h2>
                <ul className="space-y-2">
                  {restockSuggestions.map((suggestion) => (
                    <li key={suggestion.item.itemId} className="flex items-center gap-3">
                      <span style={{
                        color: suggestion.urgency === 'high' ? '#f87171' : suggestion.urgency === 'medium' ? '#fbbf24' : '#fb923c',
                      }}>
                        {suggestion.urgency === 'high' ? '🔴' : suggestion.urgency === 'medium' ? '🟡' : '🟠'}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {suggestion.item.name}: {suggestion.item.finalStock} {t('endDay.remaining')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-4 justify-center pt-4">
              <button
                onClick={() => window.location.reload()}
                className="rounded-lg px-6 py-3 font-semibold text-white transition hover-lift"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                📦 {t('endDay.startNewInventory')}
              </button>
              <Link
                href="/"
                className="rounded-lg px-6 py-3 font-semibold text-white transition hover-lift"
                style={{ backgroundColor: 'var(--bg-tertiary)' }}
              >
                🏠 {t('endDay.backToHome')}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // End Day Closing View
  if (endDayPhase === 'closing') {
    return (
      <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10 flex items-center justify-center">
        <div className="text-center">
          <div className="relative flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full border-4 border-transparent animate-spin" style={{
              borderTopColor: 'var(--accent)',
              borderRightColor: 'var(--accent-light)',
            }}></div>
          </div>
          <p className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>{t('endDay.closing')}</p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>{t('common.loading')}</p>
        </div>
      </main>
    );
  }

  // Normal Inventory View
  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">📦 {t('inventory.title')}</h1>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>{inventory?.date}</p>
          </div>
          <Link
            href="/"
            className="rounded-lg px-4 py-2 text-sm transition hover-lift"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            {isRtl ? '←' : '→'} {t('common.back')}
          </Link>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(6, 182, 212, 0.3)', backgroundColor: 'rgba(6, 182, 212, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(6, 182, 212, 0.8)' }}>{t('inventory.totalSales')}</p>
            <p className="text-2xl font-bold mt-2" style={{ color: '#22d3ee' }}>{totalSold}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(6, 182, 212, 0.6)' }}>{t('common.units')}</p>
          </div>
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(16, 185, 129, 0.8)' }}>{t('inventory.totalRevenue')}</p>
            <p className="text-2xl font-bold mt-2" style={{ color: '#34d399' }}>{totalRevenue.toFixed(2)}</p>
            <p className="text-xs mt-2" style={{ color: 'rgba(16, 185, 129, 0.6)' }}>{t('common.currency')}</p>
          </div>
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(217, 119, 6, 0.3)', backgroundColor: 'rgba(217, 119, 6, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(217, 119, 6, 0.8)' }}>{t('inventory.remainingStock')}</p>
            <p className="text-2xl font-bold mt-2" style={{ color: 'var(--accent-light)' }}>
              {inventoryItems.reduce((sum, item) => sum + item.finalStock, 0)}
            </p>
            <p className="text-xs mt-2" style={{ color: 'rgba(217, 119, 6, 0.6)' }}>{t('common.units')}</p>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
                  <th className={`px-4 py-3 text-sm font-semibold ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('inventory.product')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.category')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.initialStock')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.sold')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.returned')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.finalStock')}</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t('inventory.revenue')}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {inventoryItems.map((item) => (
                  <tr key={item.itemId} className="transition hover-lift" style={{ backgroundColor: 'transparent' }}>
                    <td className={`px-4 py-3 text-sm font-medium`} style={{ color: 'var(--text-primary)' }}>{item.name}</td>
                    <td className="px-4 py-3 text-center text-sm" style={{ color: 'var(--text-muted)' }}>{item.category}</td>
                    <td className="px-4 py-3 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>{item.initialStock}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.sold}
                        onChange={(e) => handleSoldChange(item.itemId, parseInt(e.target.value) || 0)}
                        className="w-16 rounded px-2 py-1 text-center text-sm transition"
                        style={{
                          backgroundColor: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }}
                        onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.returned}
                        onChange={(e) => handleReturnedChange(item.itemId, parseInt(e.target.value) || 0)}
                        className="w-16 rounded px-2 py-1 text-center text-sm transition"
                        style={{
                          backgroundColor: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }}
                        onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                      />
                    </td>
                    <td className="px-4 py-3 text-center text-sm font-semibold"
                      style={{
                        color: item.finalStock === 0 ? 'var(--danger)' : item.finalStock <= 3 ? 'var(--accent)' : 'var(--success)',
                      }}
                    >
                      {item.finalStock}
                    </td>
                    <td className="px-4 py-3 text-center text-sm font-semibold" style={{ color: 'var(--accent-light)' }}>
                      {item.totalRevenue.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleEndDay}
            className="rounded-lg px-6 py-3 font-semibold text-white transition hover-lift"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))' }}
          >
            🏁 {t('inventory.endDay')}
          </button>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg px-6 py-3 font-semibold transition hover-lift"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
            }}
          >
            🔄 {t('common.refresh')}
          </button>
        </div>
      </div>
    </main>
  );
}
