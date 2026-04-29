import React, { useEffect, useState } from 'react';
import { Topping, ToppingInput, createTopping, deleteTopping, getToppings, updateTopping } from '../../api/toppings';

import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const emptyForm: ToppingInput = { name: '', price: 0, image: '', available: true };

export function AdminToppings() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [toppings, setToppings] = useState<Topping[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ToppingInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setToppings(await getToppings());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal memuat toppings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (t: Topping) => {
    setForm({ name: t.name, price: t.price, image: t.image, available: t.available });
    setEditingId(t.ID);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId !== null) {
        await updateTopping(editingId, form);
      } else {
        await createTopping(form);
      }
      setShowForm(false);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Hapus topping "${name}"?`)) return;
    try {
      await deleteTopping(id);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus');
    }
  };

  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-primary text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/admin/menu')} className="text-sm opacity-80 hover:opacity-100 flex items-center gap-1">
            <span>←</span> Menu
          </button>
          <h1 className="text-xl font-bold font-serif">Toppings Management</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm opacity-80">{user?.name}</span>
          <button onClick={logout} className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-colors">Keluar</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="font-bold hover:text-red-900">✕</button>
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Daftar Topping</h2>
            <p className="text-sm text-gray-500">Total {toppings.length} item terdaftar</p>
          </div>
          <button onClick={openAdd} className="bg-primary text-white px-4 py-2 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center gap-1.5 font-medium">
            <span>+</span> Tambah Topping
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-12">Memuat...</p>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/80 text-gray-500 text-left text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Nama</th>
                  <th className="px-6 py-3">Harga</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {toppings.map(t => (
                  <tr key={t.ID} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-800">{t.name}</td>
                    <td className="px-6 py-4 text-gray-700">Rp {t.price.toLocaleString('id-ID')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${t.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {t.available ? 'Tersedia' : 'Habis'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => openEdit(t)} className="text-blue-600 hover:text-blue-800 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(t.ID, t.name)} className="text-red-500 hover:text-red-700 hover:underline">Hapus</button>
                    </td>
                  </tr>
                ))}
                {toppings.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">Belum ada topping</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-4 font-serif">
              {editingId ? 'Edit Topping' : 'Tambah Topping'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                <input type="text" required value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                <input type="number" required min={0} value={form.price}
                  onChange={e => setForm(p => ({ ...p, price: Number(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Gambar</label>
                <input type="url" value={form.image ?? ''}
                  onChange={e => setForm(p => ({ ...p, image: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="avail" checked={form.available ?? true}
                  onChange={e => setForm(p => ({ ...p, available: e.target.checked }))}
                  className="rounded accent-primary" />
                <label htmlFor="avail" className="text-sm text-gray-700">Tersedia</label>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-xl text-sm hover:bg-gray-50 transition-colors">Batal</button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-primary text-white py-2 rounded-xl text-sm disabled:opacity-50 hover:bg-primary/90 transition-colors font-medium">
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
