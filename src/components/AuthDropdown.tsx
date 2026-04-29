import { AlertTriangle, LogOut, User } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import AuthModal from './AuthModal';
import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useState } from 'react';

export default function AuthDropdown() {
  const { user, logout } = useCustomerAuth();
  const { clearCart } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isLogoutConfirming, setIsLogoutConfirming] = useState(false);

  return (
    <>
      <div className="relative">
        <button
          onClick={() => {
            if (user) {
              setDropdownOpen(v => !v);
            } else {
              setAuthModalOpen(true);
            }
          }}
          className="flex items-center gap-2 p-2 hover:bg-primary/10 rounded-full transition-colors"
          aria-label={user ? `Akun ${user.name}` : 'Login / Daftar'}
        >
          <User size={22} />
          {user && (
            <span className="hidden md:block text-sm font-semibold text-slate-700 max-w-24 truncate">
              {user.name}
            </span>
          )}
        </button>

        <AnimatePresence>
          {dropdownOpen && user && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDropdownOpen(false)}
                className="fixed inset-0 z-40"
              />
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 min-w-44 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-slate-50">
                  <p className="text-xs text-slate-500">Masuk sebagai</p>
                  <p className="font-bold text-slate-800 text-sm truncate">{user.name}</p>
                </div>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    setIsLogoutConfirming(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                  Keluar
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {createPortal(
        <AnimatePresence>
          {isLogoutConfirming && (
            <>
              {/* Backdrop */}
              <motion.div
                key="logout-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsLogoutConfirming(false)}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-9998"
              />

              {/* Dialog */}
              <motion.div
                key="logout-dialog"
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 16 }}
                transition={{ type: 'spring', damping: 28, stiffness: 340 }}
                className="fixed inset-0 z-9999 flex items-center justify-center p-4 pointer-events-none"
              >
                <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm pointer-events-auto">
                  {/* Icon */}
                  <div className="flex justify-center mb-4">
                    <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                      <AlertTriangle size={28} className="text-red-500" />
                    </div>
                  </div>
                  <h2 className="text-lg font-bold text-slate-800 mb-2 text-center">Yakin mau logout?</h2>
                  <p className="text-sm text-slate-500 mb-6 text-center">
                    Keranjangmu akan dikosongkan saat logout.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsLogoutConfirming(false)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors text-sm"
                    >
                      Batalkan
                    </button>
                    <button
                      onClick={() => {
                        clearCart();
                        logout();
                        setIsLogoutConfirming(false);
                      }}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors text-sm"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}

      {createPortal(
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />,
        document.body
      )}
    </>
  );
}
