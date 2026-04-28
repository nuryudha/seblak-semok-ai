import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, X } from 'lucide-react';
import React, { useState } from 'react';

import { useCustomerAuth } from '../context/CustomerAuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'login' | 'register';

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, register } = useCustomerAuth();
  const [tab, setTab] = useState<Tab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setName(''); setEmail(''); setPassword('');
    setError(''); setLoading(false); setShowPassword(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) { setError('Nama harus diisi'); setLoading(false); return; }
        await register(name.trim(), email, password);
      }
      handleClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-3xl z-50 shadow-2xl p-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-xl text-slate-800">
                {tab === 'login' ? 'Masuk Akun' : 'Daftar Akun Baru'}
              </h2>
              <button onClick={handleClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-100 rounded-2xl p-1 mb-6">
              {(['login', 'register'] as Tab[]).map(t => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setError(''); }}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                    tab === t ? 'bg-white text-primary shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {t === 'login' ? 'Masuk' : 'Daftar'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Nama</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Nama lengkap kamu"
                    required
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:outline-none text-sm"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  required
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={tab === 'register' ? 'Minimal 8 karakter' : 'Password kamu'}
                    required
                    minLength={tab === 'register' ? 8 : undefined}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:outline-none text-sm pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-xs font-medium bg-red-50 px-4 py-2 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-3.5 rounded-2xl font-bold hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? 'Memproses...' : tab === 'login' ? 'Masuk' : 'Daftar Sekarang'}
              </button>
            </form>

            {/* Admin login hint */}
            <div className="mt-4 text-center">
              <a
                href="/admin/login"
                className="text-xs text-slate-400 hover:text-primary transition-colors"
              >
                Login sebagai Admin →
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
