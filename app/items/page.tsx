'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '../../lib/AppContext';
import { Item } from '../../lib/types';
import { getItems, addItem, updateItem, deleteItem } from '../../lib/storage';

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

type ItemFormState = {
  name: string;
  price: string;
  category: string;
  initialStock: string;
};

export default function ItemsPage() {
  const { t, lang } = useApp();
  const [items, setItems] = useState<Item[]>([]);
  const [formData, setFormData] = useState<ItemFormState>({
    name: '',
    price: '',
    category: lang === 'en' ? 'Kitchen' : 'مطبخ',
    initialStock: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadItems();
  }, [lang]);

  useEffect(() => {
    if (!showForm) {
      setFormData(prev => ({
        ...prev,
        category: lang === 'en' ? 'Kitchen' : 'مطبخ',
      }));
    }
  }, [lang, showForm]);

  const loadItems = () => {
    const allItems = getItems();
    setItems(allItems);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const normalizeCategory = (cat: string): 'مطبخ' | 'كافتيريا' => {
    if (cat === 'Kitchen' || cat === 'مطبخ') return 'مطبخ';
    return 'كافتيريا';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.initialStock) {
      alert(t('common.noData'));
      return;
    }

    const category = normalizeCategory(formData.category);

    if (editingId) {
      const item: Item = {
        id: editingId,
        name: formData.name,
        price: parseFloat(formData.price),
        category,
        initialStock: parseInt(formData.initialStock),
      };
      updateItem(item);
    } else {
      const item: Item = {
        id: generateId(),
        name: formData.name,
        price: parseFloat(formData.price),
        category,
        initialStock: parseInt(formData.initialStock),
      };
      addItem(item);
    }

    resetForm();
    loadItems();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      category: lang === 'en' ? 'Kitchen' : 'مطبخ',
      initialStock: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item: Item) => {
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      initialStock: (item.initialStock || 10).toString(),
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm(t('items.deleteConfirm'))) {
      deleteItem(id);
      loadItems();
    }
  };

  const kitchenItems = items.filter(i => i.category === 'مطبخ');
  const cafeItems = items.filter(i => i.category === 'كافتيريا');

  const isRtl = lang === 'ar';

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold gradient-text">📋 {t('items.title')}</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg px-4 py-2 font-semibold text-white transition hover-lift"
              style={{
                backgroundColor: showForm ? 'var(--danger)' : 'var(--success)',
              }}
            >
              {showForm ? `✕ ${t('common.cancel')}` : `➕ ${t('items.addItem')}`}
            </button>
            <Link
              href="/"
              className="rounded-lg px-4 py-2 font-semibold transition hover-lift"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
              }}
            >
              {isRtl ? '←' : '→'} {t('common.back')}
            </Link>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border-accent)', backgroundColor: 'var(--accent-bg)' }}>
            <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--accent-light)' }}>
              {editingId ? `✏️ ${t('items.editItem')}` : `➕ ${t('items.addNewItem')}`}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.itemName')}</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={t('items.placeholder')}
                    className="w-full rounded-lg px-4 py-2 transition"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.price')} ({t('common.currency')})</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full rounded-lg px-4 py-2 transition"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.category')}</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full rounded-lg px-4 py-2 transition"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                  >
                    <option value={isRtl ? 'مطبخ' : 'Kitchen'}>{isRtl ? '🍳 مطبخ' : '🍳 Kitchen'}</option>
                    <option value={isRtl ? 'كافتيريا' : 'Cafe'}>{isRtl ? '☕ كافتيريا' : '☕ Cafe'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.initialStock')}</label>
                  <input
                    type="number"
                    name="initialStock"
                    value={formData.initialStock}
                    onChange={handleInputChange}
                    placeholder="10"
                    min="1"
                    className="w-full rounded-lg px-4 py-2 transition"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border)',
                    }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; e.target.style.outline = 'none'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg px-6 py-2 font-semibold text-white transition hover-lift"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {editingId ? `💾 ${t('items.update')}` : `➕ ${t('items.add')}`}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg px-6 py-2 font-semibold transition hover-lift"
                  style={{
                    backgroundColor: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {t('common.cancel')}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(6, 182, 212, 0.3)', backgroundColor: 'rgba(6, 182, 212, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(6, 182, 212, 0.8)' }}>{t('items.totalItems')}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: '#22d3ee' }}>{items.length}</p>
          </div>
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(16, 185, 129, 0.3)', backgroundColor: 'rgba(16, 185, 129, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(16, 185, 129, 0.8)' }}>{t('items.kitchenItems')}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: '#34d399' }}>{kitchenItems.length}</p>
          </div>
          <div className="rounded-xl p-4 hover-lift" style={{ border: '1px solid rgba(217, 119, 6, 0.3)', backgroundColor: 'rgba(217, 119, 6, 0.08)' }}>
            <p className="text-sm" style={{ color: 'rgba(217, 119, 6, 0.8)' }}>{t('items.cafeItems')}</p>
            <p className="text-3xl font-bold mt-2" style={{ color: 'var(--accent-light)' }}>{cafeItems.length}</p>
          </div>
        </div>

        {/* Items by Category */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Kitchen */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#34d399' }}>🍳 {t('items.kitchenItems')}</h2>
            {kitchenItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>{t('items.noItems')}</p>
            ) : (
              <ul className="space-y-2">
                {kitchenItems.map(item => (
                  <li key={item.id} className="rounded-lg p-4 hover-lift" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}>
                    <div className={`flex items-center justify-between gap-3 mb-2`}>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                      <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-light)' }}>
                        {item.price.toFixed(2)} {t('common.currency')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>
                        {t('items.stock')}: <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{item.initialStock || 10}</span>
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="px-3 py-1 rounded text-xs text-white transition"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          ✏️ {t('common.edit')}
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-3 py-1 rounded text-xs text-white transition"
                          style={{ backgroundColor: 'var(--danger)' }}
                        >
                          🗑️ {t('common.delete')}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Cafe */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--glass-bg)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--accent-light)' }}>☕ {t('items.cafeItems')}</h2>
            {cafeItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>{t('items.noItems')}</p>
            ) : (
              <ul className="space-y-2">
                {cafeItems.map(item => (
                  <li key={item.id} className="rounded-lg p-4 hover-lift" style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}>
                    <div className={`flex items-center justify-between gap-3 mb-2`}>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                      <span className="px-3 py-1 rounded-full text-sm font-medium" style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-light)' }}>
                        {item.price.toFixed(2)} {t('common.currency')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>
                        {t('items.stock')}: <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{item.initialStock || 10}</span>
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="px-3 py-1 rounded text-xs text-white transition"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          ✏️ {t('common.edit')}
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-3 py-1 rounded text-xs text-white transition"
                          style={{ backgroundColor: 'var(--danger)' }}
                        >
                          🗑️ {t('common.delete')}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
