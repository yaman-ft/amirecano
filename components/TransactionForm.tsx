'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useApp } from '../lib/AppContext';
import { Transaction, TransactionItem, Item } from '../lib/types';
import { addTransaction, getItems } from '../lib/storage';

interface TransactionFormProps {
  onAdd: () => void;
}

interface LineItemForm {
  category: 'مطبخ' | 'كافتيريا';
  itemId: string;
  quantity: string;
}

export default function TransactionForm({ onAdd }: TransactionFormProps) {
  const { t, lang } = useApp();
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'expense' as 'income' | 'expense',
    amount: '',
    description: '',
  });
  const [lineItem, setLineItem] = useState<LineItemForm>({
    category: 'مطبخ',
    itemId: '',
    quantity: '1',
  });
  const [invoiceItems, setInvoiceItems] = useState<TransactionItem[]>([]);
  const [errors, setErrors] = useState<{
    amount?: string;
    description?: string;
    lineItem?: string;
    general?: string;
  }>({});

  useEffect(() => {
    setItems(getItems());
  }, []);

  const filteredItems = useMemo(
    () => items.filter(item => item.category === lineItem.category),
    [items, lineItem.category]
  );

  const selectedItem = useMemo(
    () => items.find(item => item.id === lineItem.itemId),
    [items, lineItem.itemId]
  );

  const totalAmount = useMemo(
    () => invoiceItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [invoiceItems]
  );

  const inputStyle = (hasError?: boolean) => ({
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: hasError ? '1px solid var(--danger)' : '1px solid var(--border)',
    borderRadius: '1.5rem',
    padding: '0.75rem 1rem',
    width: '100%',
    outline: 'none',
    transition: 'border-color 0.2s',
  });

  const addLineItem = useCallback(() => {
    if (!selectedItem) {
      setErrors({ lineItem: lang === 'ar' ? 'اختر صنفاً صالحاً قبل الإضافة.' : 'Select a valid item.' });
      return;
    }

    const quantity = Number(lineItem.quantity);
    if (Number.isNaN(quantity) || quantity < 1) {
      setErrors({ lineItem: lang === 'ar' ? 'يجب أن تكون الكمية عدد صحيح أكبر من صفر.' : 'Quantity must be at least 1.' });
      return;
    }

    setErrors({});
    setInvoiceItems((prev) => {
      const existing = prev.find((item) => item.itemId === selectedItem.id);
      if (existing) {
        return prev.map((item) =>
          item.itemId === selectedItem.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          itemId: selectedItem.id,
          name: selectedItem.name,
          price: selectedItem.price,
          category: selectedItem.category,
          quantity,
        },
      ];
    });

    setLineItem({ ...lineItem, itemId: '', quantity: '1' });
  }, [selectedItem, lineItem, lang]);

  const updateInvoiceItemQuantity = useCallback((itemId: string, quantity: number) => {
    setInvoiceItems((prev) =>
      prev.map((item) =>
        item.itemId === itemId
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    );
  }, []);

  const removeInvoiceItem = useCallback((itemId: string) => {
    setInvoiceItems((prev) => prev.filter((item) => item.itemId !== itemId));
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      let amount: number;
      let description: string;
      let category: string;
      let itemsPayload: TransactionItem[] | undefined;

      if (form.type === 'income') {
        if (invoiceItems.length === 0) {
          setErrors({ general: lang === 'ar' ? 'يجب إضافة صنف واحد على الأقل لفاتورة الدخل.' : 'Add at least one item.' });
          return;
        }
        amount = totalAmount;
        description = invoiceItems.map((item) => `${item.name} x${item.quantity}`).join(' ، ');
        category = invoiceItems.every((item) => item.category === invoiceItems[0].category)
          ? invoiceItems[0].category
          : (lang === 'ar' ? 'مختلط' : 'Mixed');
        itemsPayload = invoiceItems;
      } else {
        const nextErrors: { amount?: string; description?: string } = {};
        amount = parseFloat(form.amount);
        if (Number.isNaN(amount) || amount <= 0) {
          nextErrors.amount = lang === 'ar' ? 'أدخل مبلغاً صالحاً أكبر من صفر.' : 'Enter a valid amount.';
        }
        if (!form.description.trim()) {
          nextErrors.description = lang === 'ar' ? 'أدخل وصفاً للفاتورة.' : 'Enter a description.';
        }
        if (Object.keys(nextErrors).length > 0) {
          setErrors(nextErrors);
          return;
        }
        description = form.description;
        category = lang === 'ar' ? 'عام' : 'General';
      }

      const id = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const transaction: Transaction = {
        id,
        date: form.date,
        amount,
        description,
        category,
        type: form.type,
        items: itemsPayload,
      };

      addTransaction(transaction);
      setForm({
        date: new Date().toISOString().split('T')[0],
        type: 'expense',
        amount: '',
        description: '',
      });
      setInvoiceItems([]);
      setLineItem({ category: 'مطبخ', itemId: '', quantity: '1' });
      setErrors({});
      onAdd();
    },
    [form, invoiceItems, totalAmount, onAdd, lang]
  );

  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.target.style.borderColor = 'var(--accent)';
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.target.style.borderColor = 'var(--border)';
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
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.date')}</label>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          style={inputStyle()}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.type')}</label>
        <select
          value={form.type}
          onChange={(e) => {
            setForm({ ...form, type: e.target.value as 'income' | 'expense' });
            setInvoiceItems([]);
            setLineItem({ category: 'مطبخ', itemId: '', quantity: '1' });
            setErrors({});
          }}
          style={inputStyle()}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <option value="income">{t('transactions.income')}</option>
          <option value="expense">{t('transactions.expense')}</option>
        </select>
        {errors.general && (
          <p className="mt-2 text-sm" style={{ color: 'var(--danger)' }}>{errors.general}</p>
        )}
      </div>

      {form.type === 'income' && (
        <section
          className="rounded-3xl p-5"
          style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 min-w-0">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.itemCategory')}</label>
              <select
                value={lineItem.category}
                onChange={(e) => {
                  setLineItem({ ...lineItem, category: e.target.value as 'مطبخ' | 'كافتيريا', itemId: '' });
                  setErrors((prev) => ({ ...prev, lineItem: undefined }));
                }}
                style={inputStyle(!!errors.lineItem)}
                onFocus={handleFocus}
                onBlur={handleBlur}
              >
                <option value="مطبخ">{lang === 'ar' ? 'مطبخ' : 'Kitchen'}</option>
                <option value="كافتيريا">{lang === 'ar' ? 'كافتيريا' : 'Cafe'}</option>
              </select>
            </div>

            <div className="flex-1 min-w-0">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.item')}</label>
              <select
                value={lineItem.itemId}
                onChange={(e) => {
                  setLineItem({ ...lineItem, itemId: e.target.value });
                  setErrors((prev) => ({ ...prev, lineItem: undefined }));
                }}
                style={inputStyle(!!errors.lineItem)}
                onFocus={handleFocus}
                onBlur={handleBlur}
              >
                <option value="">{t('transactions.selectItem')}</option>
                {filteredItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-28">
              <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.quantity')}</label>
              <input
                type="number"
                min="1"
                value={lineItem.quantity}
                onChange={(e) => {
                  setLineItem({ ...lineItem, quantity: e.target.value });
                  setErrors((prev) => ({ ...prev, lineItem: undefined }));
                }}
                style={inputStyle(!!errors.lineItem)}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </div>

            <button
              type="button"
              onClick={addLineItem}
              className="inline-flex items-center justify-center rounded-3xl px-5 py-3 text-sm font-semibold text-white transition hover-lift"
              style={{ backgroundColor: 'var(--success)' }}
            >
              {t('transactions.addItem')}
            </button>
          </div>
          {errors.lineItem && (
            <p className="mt-2 text-sm" style={{ color: 'var(--danger)' }}>{errors.lineItem}</p>
          )}

          {invoiceItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                {invoiceItems.map((item) => (
                  <div
                    key={item.itemId}
                    className="w-full rounded-3xl p-4 sm:w-auto"
                    style={{
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-secondary)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeInvoiceItem(item.itemId)}
                        className="rounded-full px-2 py-1 text-xs font-semibold text-white transition"
                        style={{ backgroundColor: 'var(--danger)' }}
                      >
                        {t('common.delete')}
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                        {t('transactions.quantity')} {item.quantity}
                      </span>
                      <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: 'var(--accent-bg)', color: 'var(--accent-light)' }}>
                        {(item.price * item.quantity).toFixed(2)} {t('common.currency')}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateInvoiceItemQuantity(item.itemId, item.quantity - 1)}
                          className="rounded-full px-2 py-1 text-xs transition"
                          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                        >-</button>
                        <button
                          type="button"
                          onClick={() => updateInvoiceItemQuantity(item.itemId, item.quantity + 1)}
                          className="rounded-full px-2 py-1 text-xs transition"
                          style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                        >+</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="flex flex-col gap-2 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between"
                style={{ border: '1px solid var(--border)', backgroundColor: 'var(--bg-card)' }}
              >
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{t('transactions.invoiceTotal')}</p>
                <p className="text-2xl font-semibold gradient-text">{totalAmount.toFixed(2)} {t('common.currency')}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {invoiceItems.length === 0 && form.type === 'expense' && (
        <>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.amount')}</label>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => {
                setForm({ ...form, amount: e.target.value });
                setErrors((prev) => ({ ...prev, amount: undefined }));
              }}
              style={inputStyle(!!errors.amount)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
            {errors.amount && (
              <p className="mt-2 text-sm" style={{ color: 'var(--danger)' }}>{errors.amount}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>{t('transactions.description')}</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => {
                setForm({ ...form, description: e.target.value });
                setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              style={inputStyle(!!errors.description)}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required
            />
            {errors.description && (
              <p className="mt-2 text-sm" style={{ color: 'var(--danger)' }}>{errors.description}</p>
            )}
          </div>
        </>
      )}

      <button
        type="submit"
        className="rounded-3xl px-6 py-3 text-sm font-semibold text-white transition hover-lift"
        style={{ backgroundColor: 'var(--accent)' }}
      >
        {t('transactions.saveTransaction')}
      </button>
    </form>
  );
}
