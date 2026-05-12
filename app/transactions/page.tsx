'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../lib/AppContext';
import { Transaction } from '../../lib/types';
import { getTransactions } from '../../lib/storage';
import TransactionList from '../../components/TransactionList';

export default function TransactionsPage() {
  const { t, lang } = useApp();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadTransactions = () => {
    setTransactions(getTransactions());
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-8">
        <section className="card p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold gradient-text">{t('transactions.title')}</h1>
              <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.desc')}</p>
            </div>
            <Link
              href="/transactions/add"
              className="rounded-2xl px-5 py-3 text-sm font-medium text-white transition hover-lift"
              style={{ backgroundColor: 'var(--success)' }}
            >
              {t('transactions.addNew')}
            </Link>
          </div>
        </section>

        <TransactionList transactions={transactions} onDelete={loadTransactions} />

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
