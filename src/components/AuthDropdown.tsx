import { AnimatePresence, motion } from 'motion/react';
import { LogOut, User } from 'lucide-react';

import AuthModal from './AuthModal';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useCart } from '../context/CartContext';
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

      <AnimatePresence>
        {isLogoutConfirming && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLogoutConfirming(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
            />

            {/* Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm">
                <h2 className="text-lg font-bold text-slate-800 mb-2">Yakin mau logout?</h2>
                <p className="text-sm text-slate-600 mb-6">
                  Keranjangmu akan dikosongkan saat logout.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsLogoutConfirming(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
                  >
                    Batalkan
                  </button>
                  <button
                    onClick={() => {
                      clearCart();
                      logout();
                      setIsLogoutConfirming(false);
                    }}
                    className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white font-medium hover:bg-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
