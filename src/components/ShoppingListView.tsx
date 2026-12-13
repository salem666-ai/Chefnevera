import React, { useMemo, useState } from 'react';
import { Check, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import type { Aisle, ShoppingItem } from '../types/chef';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onAddItem: (name: string, aisle: Aisle) => void;
  onToggleItem: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClearChecked: () => void;
}

const AISLES: Aisle[] = ['Verdulería', 'Lácteos y Carnes', 'Abarrotes'];

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  onAddItem,
  onToggleItem,
  onRemoveItem,
  onClearChecked,
}) => {
  const [newName, setNewName] = useState('');
  const [newAisle, setNewAisle] = useState<Aisle>('Verdulería');

  const checkedCount = useMemo(
    () => items.filter((item) => item.checked).length,
    [items]
  );

  const grouped = useMemo(() => {
    return AISLES.map((aisle) => ({
      aisle,
      entries: items.filter((item) => item.aisle === aisle),
    })).filter((group) => group.entries.length > 0);
  }, [items]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onAddItem(trimmed, newAisle);
    setNewName('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#1C1917]">
            Lista de Compras
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Agrupada por pasillo para comprar rápido en el súper o mercado
          </p>
        </div>

        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onClearChecked}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Limpiar comprados ({checkedCount})</span>
          </button>
        )}
      </div>

      {/* Add item form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#E7E5E4] p-3.5 space-y-2.5"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Agregar ingrediente (ej. Cilantro, Aceite)..."
            aria-label="Nombre del nuevo ingrediente"
            className="flex-1 rounded-xl border border-stone-200 bg-[#FAFAF9] px-3 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#10B981] min-h-[44px]"
          />
          <button
            type="submit"
            aria-label="Agregar a lista de compras"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#F97316] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#EA580C] transition-colors min-h-[44px] shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {AISLES.map((aisle) => (
            <button
              key={aisle}
              type="button"
              onClick={() => setNewAisle(aisle)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[32px] ${
                newAisle === aisle
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {aisle}
            </button>
          ))}
        </div>
      </form>

      {/* Grouped list */}
      {items.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E7E5E4] p-8 text-center space-y-2">
          <ShoppingBasket className="w-10 h-10 text-stone-300 mx-auto" />
          <p className="text-sm font-bold text-[#1C1917]">
            Tu lista de compras está vacía
          </p>
          <p className="text-xs text-stone-500">
            Abre cualquier receta en Mi Refri y presiona «Agregar faltantes» o añade productos arriba.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <section key={group.aisle} className="space-y-2">
              <h2 className="text-xs font-bold text-stone-500 px-1">
                {group.aisle} ·{' '}
                <span className="font-mono-num">{group.entries.length}</span>
              </h2>
              <ul className="divide-y divide-stone-100 rounded-2xl bg-white border border-[#E7E5E4] overflow-hidden">
                {group.entries.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[52px]"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.id)}
                      aria-pressed={item.checked}
                      className="flex items-center gap-3 flex-1 text-left min-h-[40px]"
                    >
                      <span
                        className={`h-5 w-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          item.checked
                            ? 'bg-[#10B981] border-[#10B981] text-white'
                            : 'border-stone-300 bg-white'
                        }`}
                      >
                        {item.checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            item.checked
                              ? 'line-through text-stone-400'
                              : 'text-[#1C1917]'
                          }`}
                        >
                          {item.name}
                        </p>
                        {item.recipeTitle && (
                          <p className="text-[11px] text-stone-400 truncate">
                            Para: {item.recipeTitle}
                          </p>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Eliminar ${item.name} de la lista`}
                      className="p-2 text-stone-400 hover:text-rose-500 rounded-xl min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
