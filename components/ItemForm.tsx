'use client';

import { useState, useEffect } from 'react';
import { useApp } from '../lib/AppContext';
import { Item } from '../lib/types';
import { addItem, updateItem } from '../lib/storage';

interface ItemFormProps {
  onAdd: () => void;
  editItem?: Item;
}

export default function ItemForm({ onAdd, editItem }: ItemFormProps) {
  const { t, lang } = useApp();
  const [form, setForm] = useState({
    name: '',
    price: '',
    category: 'مطبخ' as 'مطبخ' | 'كافتيريا',
  });

  useEffect(() => {
    if (editItem) {
      setForm({
        name: editItem.name,
        price: editItem.price.toString(),
        category: editItem.category,
      });
    }
  }, [editItem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(form.price);
    if (Number.isNaN(price) || price <= 0 || !form.name.trim()) return;

    if (editItem) {
      const updatedItem: Item = {
        ...editItem,
        name: form.name.trim(),
        price,
        category: form.category,
      };
      updateItem(updatedItem);
    } else {
      const item: Item = {
        id: Date.now().toString(),
        name: form.name.trim(),
        price,
        category: form.category,
      };
      addItem(item);
    }

    setForm({
      name: '',
      price: '',
      category: 'مطبخ',
    });
    onAdd();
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
      <button
        type="submit"
        className="rounded-3xl px-6 py-3 text-sm font-semibold text-white transition hover-lift"
        style={{ backgroundColor: 'var(--accent)' }}
      >
        {editItem ? t('items.update') : t('items.add')}
      </button>
    </form>
  );
}
