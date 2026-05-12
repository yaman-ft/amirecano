'use client';

import { useState } from 'react';
import { useApp } from '../lib/AppContext';
import { Item } from '../lib/types';
import { updateItem } from '../lib/storage';

interface EditItemFormProps {
  item: Item;
  onUpdate: () => void;
  onCancel: () => void;
}

export default function EditItemForm({ item, onUpdate, onCancel }: EditItemFormProps) {
  const { t, lang } = useApp();
  const [form, setForm] = useState({
    name: item.name,
    price: item.price.toString(),
    category: item.category,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(form.price);
    if (Number.isNaN(price) || price <= 0 || !form.name.trim()) return;

    const updatedItem: Item = {
      ...item,
      name: form.name.trim(),
      price,
      category: form.category,
    };
    updateItem(updatedItem);
    onUpdate();
  };

  const inputStyle = {
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    borderRadius: '1.5rem',
    padding: '0.75rem 1rem',
    width: '100%',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl p-6"
      style={{
        border: '1px solid var(--border)',
        backgroundColor: 'var(--glass-bg)',
      }}
    >
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.itemName')}</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={inputStyle}
          onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.price')}</label>
        <input
          type="number"
          step="0.01"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          style={inputStyle}
          onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('items.category')}</label>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value as 'مطبخ' | 'كافتيريا' })}
          style={inputStyle}
          onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
        >
          <option value="مطبخ">{lang === 'ar' ? 'مطبخ' : 'Kitchen'}</option>
          <option value="كافتيريا">{lang === 'ar' ? 'كافتيريا' : 'Cafe'}</option>
        </select>
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          className="rounded-3xl px-6 py-3 text-sm font-semibold text-white transition hover-lift"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          {t('items.update')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-3xl px-6 py-3 text-sm font-semibold transition hover-lift"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
          }}
        >
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
