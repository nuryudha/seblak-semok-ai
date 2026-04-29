/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from "motion/react";
import { MenuItem as ApiMenuItem, getMenu } from './api/menu';
import { Topping as ApiTopping, getToppings } from './api/toppings';
import { ChevronRight, Clock, Instagram, MapPin, Phone, Plus, ShoppingCart, Star } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { Review, createReview, getReviews } from './api/reviews';

import AddToCartModal from './components/AddToCartModal';
import AuthDropdown from './components/AuthDropdown';
import CartModal from './components/CartModal';
import { useCart } from './context/CartContext';
import { useCustomerAuth } from './context/CustomerAuthContext';

// Mock Data
const MENU_ITEMS = [
  { id: 1, name: "Seblak Ori", price: 12000, rating: 5, image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&q=80&w=400" },
  { id: 2, name: "Seblak Mie Telur", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&q=80&w=400" },
  { id: 3, name: "Ceker Mewek", price: 18000, rating: 5, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=400" },
  { id: 4, name: "Seblak Mie Telur Extra", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&q=80&w=400" },
  { id: 5, name: "Seblak Telur", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400" },
  { id: 6, name: "Seblak Mie Telur Special", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=400" },
  { id: 7, name: "Seblak Mie Telur Pedas", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?auto=format&fit=crop&q=80&w=400" },
  { id: 8, name: "Seblak Ceker", price: 18000, rating: 5, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&q=80&w=400" },
];

const TOPPINGS = [
  { id: 101, name: "Ceker", price: 3000, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&q=80&w=100" },
  { id: 102, name: "Bakso", price: 2000, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=100" },
  { id: 103, name: "Sosis", price: 2000, image: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&q=80&w=100" },
  { id: 104, name: "Batagor", price: 3000, image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=100" },
  { id: 105, name: "Somay", price: 2000, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&q=80&w=100" },
  { id: 106, name: "Otak-otak", price: 2000, image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&q=80&w=100" },
];

const SPICE_LEVELS = [0, 2, 3, 4, 5];

export default function App() {
  const [selectedLevel, setSelectedLevel] = useState(3);
  const [activeSection, setActiveSection] = useState('home');
  const isClickScrolling = useRef(false);
  const clickScrollTimer = useRef<ReturnType<typeof setTimeout>>();
  const [menuItems, setMenuItems] = useState<ApiMenuItem[]>([]);
  const [toppings, setToppings] = useState<ApiTopping[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const { addItem, openCart, itemCount } = useCart();
  const { user: customerUser } = useCustomerAuth();
  const [pendingItem, setPendingItem] = useState<{ id: number; name: string; price: number; image: string } | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const SECTIONS = [
      { id: 'home', el: () => document.querySelector('.hero-section') as Element | null },
      { id: 'menu', el: () => document.getElementById('menu') },
      { id: 'reviews', el: () => document.getElementById('reviews') },
      { id: 'about', el: () => document.getElementById('about') },
      { id: 'contact', el: () => document.getElementById('contact') },
    ];
    const NAV_HEIGHT = 80;

    const onScroll = () => {
      if (isClickScrolling.current) return;
      const scrollY = window.scrollY + NAV_HEIGHT + 10;
      let current = 'home';
      for (const { id, el } of SECTIONS) {
        const elem = el();
        if (!elem) continue;
        const top = elem.getBoundingClientRect().top + window.scrollY;
        if (scrollY >= top) current = id;
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    Promise.all([getMenu(), getToppings()])
      .then(([m, t]) => { setMenuItems(m); setToppings(t); })
      .catch(() => {})
      .finally(() => setDataLoading(false));
  }, []);

  useEffect(() => {
    getReviews().then(setReviews).catch(() => {});
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setReviewSubmitting(true);
    setReviewError('');
    try {
      const newReview = await createReview(reviewRating, reviewComment.trim());
      setReviews(prev => [newReview, ...prev]);
      setReviewComment('');
      setReviewRating(5);
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : 'Gagal mengirim review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen selection:bg-primary/20">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-secondary/80 backdrop-blur-md border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <div className="logo-font text-primary text-3xl leading-tight">
              Seblak<br/>Semok
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium">
              {[
                { id: 'home', label: 'Home' },
                { id: 'menu', label: 'Menu' },
                { id: 'about', label: 'About Us' },
                { id: 'reviews', label: 'Review' },
                { id: 'contact', label: 'Contact' },
              ].map(({ id, label }) => (
                <a
                  key={id}
                  href={id === 'home' ? '#' : `#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveSection(id);
                    isClickScrolling.current = true;
                    clearTimeout(clickScrollTimer.current);
                    const target = id === 'home'
                      ? document.querySelector('.hero-section')
                      : document.getElementById(id);
                    if (target) {
                      const navHeight = 72;
                      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
                      window.scrollTo({ top, behavior: 'smooth' });
                    }
                    clickScrollTimer.current = setTimeout(() => {
                      isClickScrolling.current = false;
                    }, 900);
                  }}
                  className="relative pb-1 transition-colors"
                  style={{ color: activeSection === id ? 'var(--color-primary)' : undefined }}
                >
                  {label}
                  {activeSection === id && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <button onClick={openCart} className="p-2 hover:bg-primary/10 rounded-full transition-colors"><ShoppingCart size={22} /></button>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">{itemCount > 9 ? '9+' : itemCount}</span>
              )}
            </div>
            <AuthDropdown />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section pt-32 pb-20 px-4 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10"
          >
            <h1 className="title-font text-8xl md:text-9xl text-primary leading-[0.85] mb-6">
              Seblak<br/>Semok
            </h1>
            <p className="font-display text-2xl text-slate-700 tracking-wide mb-10">
              Sehat, Murah, Oke
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://wa.me/6285742958999?text=Halo%20Seblak%20Semok!%20Saya%20mau%20tanya%20menu%20dan%20order%20seblak%20dong%20%F0%9F%98%8A"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary text-white px-8 py-4 rounded-full font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 inline-block text-center"
              >
                Order via WhatsApp
                <span className="block text-[10px] opacity-70 font-normal mt-0.5">(085742958999)</span>
              </a>
              <a
                href="https://gofood.co.id/en/semarang/restaurant/seblak-semok-hasanudin-8f0e8b0a-dc12-4a75-b697-19d9130676bf"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-accent text-primary px-8 py-4 rounded-full font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent/20 inline-block"
              >
                Order via GoFood
              </a>
            </div>

            {/* Floating Shapes */}
            <div className="absolute -top-20 -left-20 w-40 h-40 border-2 border-primary/20 rounded-full -z-10" />
            <div className="absolute top-1/2 -left-32 w-64 h-64 border border-primary/10 rounded-full -z-10" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative flex justify-center lg:justify-end"
          >
            {/* The "Glow" behind the food */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] aspect-square bg-primary/5 rounded-full blur-3xl -z-10 scale-150" />
            <div className="absolute top-0 right-0 w-[80%] h-[110%] bg-primary rounded-l-[100px] -z-10 translate-x-32" />
            
            <div className="relative group">
              <img 
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600" 
                alt="Seblak Semok Bowl" 
                className="w-full max-w-[500px] aspect-square object-cover rounded-full border-[16px] border-white shadow-2xl transition-transform duration-700 group-hover:rotate-12"
                referrerPolicy="no-referrer"
              />
              {/* Floating Crackers/Toppings */}
              <motion.div 
                animate={{ y: [0, -15, 0] }} 
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-6 -left-6 bg-white p-3 rounded-2xl shadow-xl border border-primary/5"
              >
                <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-primary font-bold">5★</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-white/50 backdrop-blur-sm py-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center gap-6 lg:gap-12">
          {[
            { icon: "💰", title: "Murah", desc: "Murah meriah money tidak pusing" },
            { icon: "🌶️", title: "Level Pedas", desc: "Custom level pedas sesukamu" },
            { icon: "🍲", title: "Banyak Topping", desc: "Banyak variasi topping pilihan" },
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-primary/5 min-w-[280px]"
            >
              <div className="text-4xl">{item.icon}</div>
              <div>
                <h3 className="font-bold text-primary">{item.title}</h3>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 px-4 bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-16">
            <div>
              <h2 className="title-font text-5xl text-primary mb-2">Menu Seblak</h2>
              <div className="w-20 h-1.5 bg-primary rounded-full" />
            </div>
            <a href="/menu" className="flex items-center gap-2 text-primary font-bold hover:underline">
              View All Menu <ChevronRight size={18} />
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {(menuItems.length > 0 ? menuItems : MENU_ITEMS).map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[40px] p-5 shadow-lg shadow-black/[0.03] group relative"
              >
                <div className="aspect-square mb-4 overflow-hidden rounded-[32px] bg-secondary/50">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="font-bold text-slate-800 text-lg leading-tight mb-1">{item.name}</h3>
                <div className="text-primary font-bold text-base mb-3">
                  Rp {item.price.toLocaleString("id-ID")}
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} size={12} className="fill-accent text-accent" />
                    ))}
                  </div>
                  <button
                    onClick={() => setPendingItem({ id: (item as any).ID ?? (item as any).id ?? (i + 1), name: item.name, price: item.price, image: item.image ?? '' })}
                    className="bg-primary text-white p-2 rounded-2xl hover:scale-110 active:scale-95 transition-transform"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Toppings & Spiciness Section */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Toppings */}
          <div>
            <div className="mb-12">
              <h2 className="title-font text-5xl text-primary mb-2">Topping Pilihan</h2>
              <div className="w-20 h-1.5 bg-primary rounded-full" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {(toppings.length > 0 ? toppings : TOPPINGS).map((topping, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white p-3 rounded-3xl flex items-center gap-3 shadow-sm border border-primary/5"
                >
                  <img 
                    src={topping.image} 
                    alt={topping.name} 
                    className="w-14 h-14 rounded-2xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{topping.name}</h4>
                    <p className="text-[10px] text-primary font-bold">Rp {topping.price / 1000}k</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Level Pedas */}
          <div className="bg-white rounded-[40px] p-10 shadow-xl border border-primary/5">
            <div className="mb-12 text-center">
              <h2 className="title-font text-4xl text-primary mb-4">Level Pedas</h2>
              <div className="w-16 h-1.5 bg-primary rounded-full mx-auto" />
            </div>
            <div className="flex justify-between items-end gap-2 max-w-md mx-auto">
              {SPICE_LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setSelectedLevel(level)}
                  className="flex flex-col items-center gap-3 group"
                >
                  <motion.div
                    animate={{ 
                      scale: selectedLevel === level ? 1.2 : 1,
                      filter: selectedLevel === level ? "grayscale(0)" : "grayscale(0.8) opacity(0.3)"
                    }}
                    className="relative"
                  >
                    <div className="text-5xl">🌶️</div>
                    {level > 3 && <div className="absolute -top-2 -right-2 text-2xl">🔥</div>}
                  </motion.div>
                  <span className={`text-xl font-black ${selectedLevel === level ? "text-primary" : "text-slate-300"}`}>
                    {level}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-12 text-center">
              <p className="text-slate-500 text-sm font-medium italic">
                {selectedLevel === 0 ? "Tidak Pedas (Aman untuk anak)" : 
                 selectedLevel === 2 ? "Sedang (Pas untuk lidah)" :
                 selectedLevel === 3 ? "Pedas (Mulai berkeringat)" :
                 selectedLevel === 4 ? "Sangat Pedas (Nangis bahagia)" :
                 "Level Dewa (Siapkan susu!)"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="title-font text-5xl text-primary mb-2">Review Pelanggan</h2>
            <div className="w-20 h-1.5 bg-primary rounded-full mx-auto mb-4" />
            <p className="text-slate-500 text-sm">Kata mereka tentang Seblak Semok</p>
          </div>

          {/* Write Review */}
          {customerUser ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-primary/5 border border-primary/10 rounded-3xl p-6 mb-10 max-w-lg mx-auto"
            >
              <h3 className="font-bold text-slate-800 mb-4">✍️ Tulis Review Kamu</h3>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`text-2xl transition-transform hover:scale-110 ${star <= reviewRating ? 'opacity-100' : 'opacity-30'}`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="Ceritain pengalamanmu di Seblak Semok..."
                  rows={3}
                  required
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-primary focus:outline-none text-sm resize-none"
                />
                {reviewError && (
                  <p className="text-red-500 text-xs">{reviewError}</p>
                )}
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-60"
                >
                  {reviewSubmitting ? 'Mengirim...' : 'Kirim Review'}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <p className="text-slate-500 text-sm mb-3">Login untuk menulis review</p>
            </motion.div>
          )}

          {/* Reviews grid */}
          {reviews.length === 0 ? (
            <p className="text-center text-slate-400 text-sm">Belum ada review. Jadilah yang pertama!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review, i) => (
                <motion.div
                  key={review.ID}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm"
                >
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, j) => (
                      <span key={j} className={j < review.rating ? 'text-yellow-400' : 'text-slate-200'}>
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed mb-4">"{review.comment}"</p>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold text-xs">
                        {review.user_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{review.user_name}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(review.CreatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-24 px-4 bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <h2 className="title-font text-5xl text-primary mb-4">About Us</h2>
              <div className="w-20 h-1.5 bg-primary rounded-full mb-8" />
              <p className="text-slate-600 leading-relaxed text-base mb-6">
                Seblak Semok hadir sejak 2019 di jantung kota Salatiga — Mangunsari, membawa cita rasa seblak autentik 
                yang pedas, gurih, dan bikin nagih. Kami menggunakan bahan-bahan segar pilihan dengan bumbu rahasia 
                yang selalu konsisten di setiap mangkok.
              </p>
              <p className="text-slate-600 leading-relaxed text-base mb-8">
                Dari pelajar, mahasiswa, hingga keluarga — semua bisa menikmati seblak dengan harga terjangkau 
                dan pilihan level pedas yang bisa disesuaikan.
              </p>
              <div className="bg-white rounded-3xl p-6 border border-primary/10 shadow-sm">
                <h3 className="font-bold text-primary text-lg mb-3 flex items-center gap-2">
                  🎉 Catering &amp; Event Besar
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  Seblak Semok melayani pemesanan dalam jumlah banyak untuk berbagai acara: <strong>arisan, ulang tahun, 
                  gathering kantor, nikahan, reuni sekolah,</strong> dan event besar lainnya. 
                  Minimum order 20 porsi dengan harga spesial!
                </p>
                <a
                  href="https://wa.me/6285742958999?text=Halo%20Seblak%20Semok!%20Saya%20mau%20tanya%20soal%20pemesanan%20untuk%20event%20besar%20%F0%9F%8E%89"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-[#1ebe5c] transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Hubungi untuk Catering / Event
                </a>
              </div>
            </motion.div>

            {/* Info cards */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="space-y-4"
            >
              {[
                { icon: "📍", title: "Lokasi", desc: "Jl. Hasanudin No.58, Mangunsari, Kec. Sidomukti, Kota Salatiga" },
                { icon: "🕐", title: "Jam Buka", desc: "Setiap hari: 10.00 – 21.00 WIB\n*Jumat: 13.00 – 21.00 WIB" },
                { icon: "📱", title: "Kontak", desc: "WhatsApp: 085742958999\nInstagram: @seblaksemok" },
                { icon: "🛵", title: "Layanan Order", desc: "WhatsApp • GoFood • Makan di tempat" },
              ].map((card, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.3 }}
                  className="flex items-start gap-4 bg-white p-5 rounded-2xl shadow-sm border border-primary/5"
                >
                  <div className="text-3xl">{card.icon}</div>
                  <div>
                    <h4 className="font-bold text-slate-800 mb-1">{card.title}</h4>
                    <p className="text-slate-500 text-sm whitespace-pre-line">{card.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-primary text-white rounded-t-[100px] pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          <div className="lg:col-span-1">
            <div className="logo-font text-white text-5xl leading-tight mb-8">
              Seblak<br/>Semok
            </div>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              Menikmati kelezatan seblak dengan bumbu rahasia yang bikin nagih. Pedasnya juara, rasanya mantap!
            </p>
          </div>

          <div>
            <h4 className="font-display text-xl font-bold mb-8 flex items-center gap-2">
              <Phone size={20} className="text-accent" /> Order & Contact
            </h4>
            <div className="space-y-4 text-sm text-white/80">
              <p>WhatsApp: 085742958999</p>
              <p>GoFood : Seblak Semok</p>
              <div className="flex items-center gap-4 pt-4">
                <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Instagram size={20} />
                </a>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-display text-xl font-bold mb-8 flex items-center gap-2">
              <Clock size={20} className="text-accent" /> Opening Hours
            </h4>
            <div className="space-y-4 text-sm text-white/80">
              <p>Everyday: 10 am - 21 pm</p>
              <p className="pt-2 text-white/50">*Jumat: 13 pm - 21 pm</p>
            </div>
          </div>

          <div>
            <h4 className="font-display text-xl font-bold mb-8 flex items-center gap-2">
              <MapPin size={20} className="text-accent" /> Location
            </h4>
            <p className="text-sm text-white/80 leading-relaxed">
              Jl. Hasanudin No.58, Mangunsari,<br/>Kec. Sidomukti, Kota Salatiga
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/10 text-center text-xs text-white/50 tracking-widest uppercase">
          &copy; 2026 Seblak Semok. All Rights Reserved.
        </div>
      </footer>
      <CartModal />
      <AddToCartModal
        item={pendingItem}
        toppings={toppings.length > 0 ? toppings.map(t => ({ id: t.ID, name: t.name, price: t.price, image: t.image })) : TOPPINGS}
        onClose={() => setPendingItem(null)}
        onAdd={addItem}
      />
    </div>
  );
}
