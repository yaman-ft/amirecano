'use client';

import { Item } from '../lib/types';
import { deleteItem } from '../lib/storage';

interface ItemListProps {
  items: Item[];
  onDelete: () => void;
  onEdit: (item: Item) => void;
}

export default function ItemList({ items, onDelete, onEdit }: ItemListProps) {
  const handleDelete = (id: string) => {
    deleteItem(id);
    onDelete();
  };

  return (
    <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/5 shadow-[0_18px_80px_-30px_rgba(15,23,42,0.9)] backdrop-blur-xl">
      <table className="min-w-full border-separate border-spacing-0 text-sm text-slate-200">
        <thead>
          <tr className="bg-slate-900/95 text-slate-300">
            <th className="py-4 px-4 text-start">اسم الصنف</th>
            <th className="py-4 px-4 text-start">السعر</th>
            <th className="py-4 px-4 text-start">الفئة</th>
            <th className="py-4 px-4 text-start">الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-10 text-center text-slate-400">
                لا توجد أصناف بعد.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="border-t border-white/10 hover:bg-slate-950/70">
                <td className="py-4 px-4">{item.name}</td>
                <td className="py-4 px-4">{item.price.toFixed(2)}</td>
                <td className="py-4 px-4">{item.category}</td>
                <td className="py-4 px-4 flex gap-2">
                  <button
                    onClick={() => onEdit(item)}
                    className="rounded-2xl bg-blue-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-400"
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="rounded-2xl bg-rose-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-rose-400"
                  >
                    حذف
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