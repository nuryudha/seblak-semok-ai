import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';

import { AddItemInput, CartTopping } from '../context/CartContext';
import { useState } from 'react';

interface AvailableTopping {
  id: number;
  name: string;
  price: number;
  image: string;
}

interface PendingItem {
  id: number;
  name: string;
  price: number;
  image: string;
}

interface AddToCartModalProps {
  item: PendingItem | null;
  toppings: AvailableTopping[];
  onClose: () => void;
  onAdd: (input: AddItemInput) => void;
}

const SPICE_LEVELS = [
  { level: 0, label: 'Tidak Pedas', emoji: '😊' },
  { level: 1, label: 'Sedikit Pedas', emoji: '🌶️' },
  { level: 2, label: 'Sedang', emoji: '🌶️🌶️' },
  { level: 3, label: 'Pedas', emoji: '🌶️🌶️🌶️' },
  { level: 4, label: 'Sangat Pedas', emoji: '🔥🔥' },
  { level: 5, label: 'Level Dewa', emoji: '🔥🔥🔥' },
];

export default function AddToCartModal({ item, toppings, onClose, onAdd }: AddToCartModalProps) {
  const [spiceLevel, setSpiceLevel] = useState(3);
  const [selectedToppings, setSelectedToppings] = useState<CartTopping[]>([]);

  const toggleTopping = (topping: AvailableTopping) => {
    setSelectedToppings(prev => {
      const exists = prev.some(t => t.id === topping.id);
      if (exists) return prev.filter(t => t.id !== topping.id);
      return [...prev, { id: topping.id, name: topping.name, price: topping.price }];
    });
  };

  const toppingsTotal = selectedToppings.reduce((s, t) => s + t.price, 0);
  const spiceName = SPICE_LEVELS.find(s => s.level === spiceLevel)?.label ?? '';
  const spiceEmoji = SPICE_LEVELS.find(s => s.level === spiceLevel)?.emoji ?? '';

  const handleAdd = () => {
    if (!item) return;
    onAdd({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      spiceLevel,
      toppings: selectedToppings,
    });
    // reset for next use
    setSpiceLevel(3);
    setSelectedToppings([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl z-50 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-2xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="font-bold text-slate-800">{item.name}</h3>
                  <p className="text-primary font-bold text-sm">Rp {item.price.toLocaleString('id-ID')}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Spice Level */}
              <div>
                <p className="text-sm font-bold text-slate-700 mb-3">🌶️ Level Pedas</p>
                <div className="flex flex-wrap gap-2">
                  {SPICE_LEVELS.map(s => (
                    <button
                      key={s.level}
                      onClick={() => setSpiceLevel(s.level)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                        spiceLevel === s.level
                          ? 'bg-primary text-white scale-105 shadow-md shadow-primary/20'
                          : 'bg-slate-100 text-slate-600 hover:bg-primary/10'
                      }`}
                    >
                      {s.emoji} {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toppings */}
              {toppings.length > 0 && (
                <div>
                  <p className="text-sm font-bold text-slate-700 mb-3">🍢 Tambah Topping (opsional)</p>
                  <div className="grid grid-cols-2 gap-2">
                    {toppings.map(topping => {
                      const isSelected = selectedToppings.some(t => t.id === topping.id);
                      return (
                        <button
                          key={topping.id}
                          onClick={() => toggleTopping(topping)}
                          className={`flex items-center gap-2 p-2 rounded-2xl border-2 transition-all text-left ${
                            isSelected
                              ? 'border-primary bg-primary/5'
                              : 'border-slate-100 hover:border-primary/30'
                          }`}
                        >
                          <img
                            src={topping.image}
                            alt={topping.name}
                            className="w-10 h-10 rounded-xl object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">{topping.name}</p>
                            <p className="text-[11px] text-primary font-bold">+Rp {topping.price.toLocaleString('id-ID')}</p>
                          </div>
                          {isSelected && (
                            <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center shrink-0">
                              <Check size={12} className="text-white" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-slate-100">
              <div className="flex justify-between items-center mb-4 text-sm">
                <span className="text-slate-600">
                  {spiceEmoji} {spiceName}
                  {selectedToppings.length > 0 && ` • ${selectedToppings.length} topping`}
                </span>
                <span className="font-bold text-primary">
                  Rp {(item.price + toppingsTotal).toLocaleString('id-ID')}
                </span>
              </div>
              <button
                onClick={handleAdd}
                className="w-full bg-primary text-white py-3.5 rounded-2xl font-bold hover:bg-primary/90 active:scale-95 transition-all"
              >
                Tambah ke Keranjang
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
