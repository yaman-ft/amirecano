'use client';

import { useApp } from '../lib/AppContext';
import { Transaction } from '../lib/types';
import { deleteTransaction } from '../lib/storage';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: () => void;
}

export default function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const { t, lang } = useApp();
  const isRtl = lang === 'ar';

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    onDelete();
  };

  return (
    <div className="overflow-x-auto rounded-3xl" style={{
      border: '1px solid var(--border)',
      backgroundColor: 'var(--glass-bg)',
    }}>
      <table className="min-w-full border-separate border-spacing-0 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <thead>
          <tr style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.date')}</th>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.description')}</th>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.category')}</th>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.amount')}</th>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.type')}</th>
            <th className={`py-4 px-4 ${isRtl ? 'text-right' : 'text-left'}`} style={{ color: 'var(--text-primary)' }}>{t('transactions.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-10 text-center" style={{ color: 'var(--text-muted)' }}>
                {t('transactions.noTransactions')}
              </td>
            </tr>
          ) : (
            transactions.map((tr) => (
              <tr key={tr.id} className="hover-lift" style={{ borderTop: '1px solid var(--border)' }}>
                <td className="py-4 px-4 align-top">{tr.date}</td>
                <td className="py-4 px-4 align-top">
                  {tr.items?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {tr.items.map((item) => (
                        <span
                          key={item.itemId}
                          className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold shadow-sm"
                          style={{
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border)',
                          }}
                        >
                          <span>{item.name}</span>
                          <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-light)' }}>
                            x{item.quantity}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    tr.description
                  )}
                </td>
                <td className="py-4 px-4 align-top">{tr.category}</td>
                <td className="py-4 px-4 align-top">{tr.amount.toFixed(2)}</td>
                <td className="py-4 px-4 align-top" style={{ color: tr.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                  {tr.type === 'income' ? t('transactions.income') : t('transactions.expense')}
                </td>
                <td className="py-4 px-4 align-top">
                  <button
                    onClick={() => handleDelete(tr.id)}
                    className="rounded-2xl px-3 py-2 text-sm font-medium text-white transition hover-lift"
                    style={{ backgroundColor: 'var(--danger)' }}
                  >
                    🗑️ {t('common.delete')}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
