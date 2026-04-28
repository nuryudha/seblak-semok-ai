import { AnimatePresence, motion } from 'motion/react';
import { LogOut, User } from 'lucide-react';
import { useState } from 'react';

import AuthModal from './AuthModal';
import { useCustomerAuth } from '../context/CustomerAuthContext';

export default function AuthDropdown() {
  const { user, logout } = useCustomerAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
                  onClick={() => { logout(); setDropdownOpen(false); }}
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

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}
