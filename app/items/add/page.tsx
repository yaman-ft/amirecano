'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/AppContext';
import ItemForm from '@/components/ItemForm';

export default function AddItemPage() {
  const router = useRouter();
  const { t } = useApp();

  const handleAdd = () => {
    router.push('/items');
  };

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-8">
        <section className="card p-8">
          <h1 className="text-3xl font-semibold gradient-text">{t('items.addNewItem')}</h1>
        </section>

        <ItemForm onAdd={handleAdd} />

        <div className="flex justify-end">
          <button
            onClick={() => router.push('/items')}
            className="rounded-2xl px-5 py-3 text-sm font-medium text-white transition hover-lift"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </main>
  );
}
