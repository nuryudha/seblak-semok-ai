import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { createOrder } from '../api/orders';
import { useCart } from '../context/CartContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';

const SPICE_LABELS: Record<number, string> = {
  0: 'Tidak Pedas 😊',
  1: 'Sedikit Pedas 🌶️',
  2: 'Sedang 🌶️🌶️',
  3: 'Pedas 🌶️🌶️🌶️',
  4: 'Sangat Pedas 🔥🔥',
  5: 'Level Dewa 🔥🔥🔥',
};

const PICKUP_TIMES = Array.from({ length: 23 }, (_, i) => {
  const totalMin = 10 * 60 + i * 30;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
});

const WA_NUMBER = '6285742958999';

export default function CartModal() {
  const { items, isOpen, closeCart, removeItem, updateQty, clearCart, total, itemCount } = useCart();
  const { user } = useCustomerAuth();
  const [customerName, setCustomerName] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Auto-fill customer name from login session
  useEffect(() => {
    if (user && user.name && !customerName.trim()) {
      setCustomerName(user.name);
    }
  }, [user, customerName]);

  const buildWAMessage = () => {
    const lines = [
      'Halo Seblak Semok! Saya mau order:',
      '',
      `Nama: ${customerName}`,
      `Jam Ambil: ${pickupTime}`,
      '',
    ];
    items.forEach(item => {
      const toppingStr = item.toppings.length > 0
        ? `\n  Topping: ${item.toppings.map(t => `${t.name} (+Rp ${t.price.toLocaleString('id-ID')})`).join(', ')}`
        : '';
      lines.push(`- ${item.name} x${item.qty} (${SPICE_LABELS[item.spiceLevel] ?? `Level ${item.spiceLevel}`})${toppingStr}`);
    });
    lines.push('');
    lines.push(`Total: Rp ${total.toLocaleString('id-ID')}`);
    return lines.join('\n');
  };

  const handleOrder = async () => {
    if (items.length === 0) return;
    if (!customerName.trim()) { setFormError('Nama harus diisi'); return; }
    if (!pickupTime) { setFormError('Pilih jam ambil dulu'); return; }
    setFormError('');
    setIsSubmitting(true);

    try {
      await createOrder({
        customer_name: customerName.trim(),
        pickup_time: pickupTime,
        total,
        items: items.map(i => ({
          menu_item_id: i.id,
          name: i.name,
          price: i.price,
          qty: i.qty,
          spice_level: i.spiceLevel,
          toppings: i.toppings.map(t => ({ id: t.id, name: t.name, price: t.price })),
        })),
      });
    } catch {
      // Order failed to save — still proceed with WA so customer isn't blocked
    }

    const msg = encodeURIComponent(buildWAMessage());
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank');
    clearCart();
    setCustomerName('');
    setPickupTime('');
    closeCart();
    setIsSubmitting(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-xl text-slate-800">Keranjang Kamu</h2>
                <p className="text-sm text-slate-500">{itemCount} item</p>
              </div>
              <button onClick={closeCart} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={22} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                  <ShoppingBag size={48} className="mb-4 opacity-30" />
                  <p className="text-sm">Keranjang masih kosong</p>
                  <p className="text-xs mt-1">Tambah menu dulu yuk!</p>
                </div>
              ) : (
                items.map(item => {
                  const toppingsTotal = item.toppings.reduce((s, t) => s + t.price, 0);
                  const lineTotal = (item.price + toppingsTotal) * item.qty;
                  return (
                    <motion.div
                      key={item.cartKey}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-slate-50 rounded-2xl p-3"
                    >
                      <div className="flex items-start gap-3">
                        <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0" referrerPolicy="no-referrer" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">{item.name}</p>
                          <p className="text-[11px] text-slate-500">{SPICE_LABELS[item.spiceLevel] ?? `Level ${item.spiceLevel}`}</p>
                          {item.toppings.length > 0 && (
                            <p className="text-[11px] text-slate-400 truncate">
                              +{item.toppings.map(t => t.name).join(', ')}
                            </p>
                          )}
                          <p className="text-primary font-bold text-sm mt-1">Rp {lineTotal.toLocaleString('id-ID')}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateQty(item.cartKey, item.qty - 1)}
                            className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-5 text-center font-bold text-sm">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.cartKey, item.qty + 1)}
                            className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/80 transition-colors"
                          >
                            <Plus size={11} />
                          </button>
                          <button
                            onClick={() => removeItem(item.cartKey)}
                            className="w-6 h-6 text-slate-400 hover:text-red-500 flex items-center justify-center ml-1 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Order Form + Footer */}
            {items.length > 0 && (
              <div className="p-6 border-t border-slate-100 space-y-4">
                {/* Customer Name */}
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">👤 Nama Pemesan</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="Nama kamu..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:outline-none text-sm"
                  />
                </div>

                {/* Pickup Time */}
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">🕐 Jam Ambil</label>
                  <select
                    value={pickupTime}
                    onChange={e => setPickupTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:outline-none text-sm bg-white"
                  >
                    <option value="">-- Pilih jam ambil --</option>
                    {PICKUP_TIMES.map(t => (
                      <option key={t} value={t}>{t} WIB</option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <p className="text-red-500 text-xs font-medium">{formError}</p>
                )}

                <div className="flex justify-between items-center">
                  <span className="text-slate-600 font-medium">Total</span>
                  <span className="text-xl font-black text-primary">Rp {total.toLocaleString('id-ID')}</span>
                </div>

                <button
                  onClick={handleOrder}
                  disabled={isSubmitting}
                  className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold text-base hover:bg-[#1ebe5c] active:scale-95 transition-all flex items-center justify-center gap-3 shadow-lg shadow-[#25D366]/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  {isSubmitting ? 'Memproses...' : 'Order via WhatsApp'}
                </button>
                <button
                  onClick={clearCart}
                  className="w-full text-slate-400 text-xs hover:text-red-500 transition-colors py-1"
                >
                  Kosongkan keranjang
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
