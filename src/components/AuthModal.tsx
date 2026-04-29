import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, ShieldCheck, User, X } from 'lucide-react';
import React, { useState } from 'react';

import ReactDOM from 'react-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'login' | 'register';
type Role = 'customer' | 'admin';

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, register } = useCustomerAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>('customer');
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
    setRole('customer'); setTab('login');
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

  const handleAdminRedirect = () => {
    handleClose();
    navigate('/admin/login');
  };

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Modal Wrapper - scrollable so it's always fully visible */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 py-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="w-full max-w-sm"
          >
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

              {/* Gradient Header */}
              <div className="relative bg-linear-to-br from-primary via-orange-500 to-amber-400 px-6 pt-6 pb-10">
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
                >
                  <X size={16} />
                </button>
                <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">Seblak Semok</p>
                <h2 className="text-white font-bold text-2xl leading-tight">
                  {role === 'customer'
                    ? (tab === 'login' ? 'Selamat datang\nkembali! 👋' : 'Buat akun\nbaru 🎉')
                    : 'Portal Admin 🔐'}
                </h2>
              </div>

              {/* Role Selector — floats over the header/body seam */}
              <div className="relative -mt-5 px-6">
                <div className="flex bg-white rounded-2xl shadow-lg border border-slate-100 p-1">
                  <button
                    onClick={() => { setRole('customer'); setError(''); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      role === 'customer'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <User size={15} />
                    Pelanggan
                  </button>
                  <button
                    onClick={() => { setRole('admin'); setError(''); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      role === 'admin'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <ShieldCheck size={15} />
                    Admin
                  </button>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4">
                <AnimatePresence mode="wait">

                  {/* ── ADMIN VIEW ── */}
                  {role === 'admin' && (
                    <motion.div
                      key="admin"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-4"
                    >
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4 text-sm text-amber-800">
                        <p className="font-bold mb-1">Area Terbatas</p>
                        <p className="leading-relaxed text-amber-700">
                          Halaman admin digunakan untuk mengelola menu, topping, dan pesanan. Hanya staff yang berwenang yang dapat masuk.
                        </p>
                      </div>
                      <button
                        onClick={handleAdminRedirect}
                        className="w-full bg-primary text-white py-3.5 rounded-2xl font-bold hover:bg-primary/90 active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <ShieldCheck size={18} />
                        Pergi ke Halaman Admin
                      </button>
                    </motion.div>
                  )}

                  {/* ── CUSTOMER VIEW ── */}
                  {role === 'customer' && (
                    <motion.div
                      key="customer"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ duration: 0.18 }}
                    >
                      {/* Login / Register Tabs */}
                      <div className="flex bg-slate-100 rounded-2xl p-1 mb-5">
                        {(['login', 'register'] as Tab[]).map(t => (
                          <button
                            key={t}
                            onClick={() => { setTab(t); setError(''); }}
                            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                              tab === t ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            {t === 'login' ? 'Masuk' : 'Daftar'}
                          </button>
                        ))}
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <AnimatePresence>
                          {tab === 'register' && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <label className="text-xs font-bold text-slate-500 block mb-1.5 uppercase tracking-wide">Nama Lengkap</label>
                              <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Nama lengkap kamu"
                                required
                                className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-all"
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div>
                          <label className="text-xs font-bold text-slate-500 block mb-1.5 uppercase tracking-wide">Email</label>
                          <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="email@example.com"
                            required
                            className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-all"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-slate-500 block mb-1.5 uppercase tracking-wide">Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={e => setPassword(e.target.value)}
                              placeholder={tab === 'register' ? 'Minimal 8 karakter' : 'Password kamu'}
                              required
                              minLength={tab === 'register' ? 8 : undefined}
                              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm pr-12 transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(v => !v)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>
                        </div>

                        <AnimatePresence>
                          {error && (
                            <motion.p
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              className="text-red-500 text-xs font-medium bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl"
                            >
                              {error}
                            </motion.p>
                          )}
                        </AnimatePresence>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full bg-primary text-white py-3.5 rounded-2xl font-bold hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                        >
                          {loading ? (
                            <span className="flex items-center justify-center gap-2">
                              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                              </svg>
                              Memproses...
                            </span>
                          ) : tab === 'login' ? 'Masuk Sekarang' : 'Buat Akun'}
                        </button>
                      </form>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </div>
          </motion.div>
          </div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
