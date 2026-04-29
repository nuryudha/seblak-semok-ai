import {
  MenuItem,
  MenuItemInput,
  createMenuItem,
  deleteMenuItem,
  getMenu,
  toggleMenuItemAvailability,
  updateMenuItem,
} from '../../api/menu';
import React, { useEffect, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const emptyForm: MenuItemInput = { name: '', price: 0, rating: 5, image: '', description: '', available: true };

export function AdminMenu() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<MenuItemInput>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await getMenu());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal memuat menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (item: MenuItem) => {
    setForm({ name: item.name, price: item.price, rating: item.rating, image: item.image, description: item.description, available: item.available });
    setEditingId(item.ID);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId !== null) {
        await updateMenuItem(editingId, form);
      } else {
        await createMenuItem(form);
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
    if (!confirm(`Hapus "${name}"?`)) return;
    try {
      await deleteMenuItem(id);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal menghapus');
    }
  };

  const handleToggle = async (id: number) => {
    try {
      const updated = await toggleMenuItemAvailability(id);
      setItems(prev => prev.map(i => i.ID === id ? updated : i));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal mengubah status');
    }
  };

  return (
    <div className="min-h-screen bg-secondary">
      {/* Header */}
      <header className="bg-primary text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold font-serif">Menu Management</h1>
          <button onClick={() => navigate('/admin/toppings')} className="text-sm opacity-80 hover:opacity-100 flex items-center gap-1">
            Toppings <span>→</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm opacity-80">{user?.name}</span>
          <button onClick={logout} className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl transition-colors">Keluar</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 mb-4 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="font-bold hover:text-red-900">✕</button>
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Daftar Menu</h2>
            <p className="text-sm text-gray-500">Total {items.length} item terdaftar</p>
          </div>
          <button onClick={openAdd} className="bg-primary text-white px-4 py-2 rounded-xl text-sm hover:bg-primary/90 transition-colors flex items-center gap-1.5 font-medium">
            <span>+</span> Tambah Menu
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
                {items.map(item => (
                  <tr key={item.ID} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-800">{item.name}</div>
                      {item.description && <div className="text-gray-400 text-xs mt-0.5">{item.description}</div>}
                    </td>
                    <td className="px-6 py-4 text-gray-700">Rp {item.price.toLocaleString('id-ID')}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggle(item.ID)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${item.available ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                      >
                        {item.available ? 'Tersedia' : 'Habis'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(item.ID, item.name)} className="text-red-500 hover:text-red-700 hover:underline">Hapus</button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400">Belum ada menu</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-4 font-serif">
              {editingId ? 'Edit Menu' : 'Tambah Menu'}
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <input type="text" value={form.description ?? ''}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="available" checked={form.available ?? true}
                  onChange={e => setForm(p => ({ ...p, available: e.target.checked }))}
                  className="rounded accent-primary" />
                <label htmlFor="available" className="text-sm text-gray-700">Tersedia</label>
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
