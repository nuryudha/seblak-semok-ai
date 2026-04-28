/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { Search, ShoppingCart, User, Star, Plus, MapPin, Phone, Instagram, Clock, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { getMenu, MenuItem as ApiMenuItem } from './api/menu';
import { getToppings, Topping as ApiTopping } from './api/toppings';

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
  { name: "Ceker", price: 3000, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&q=80&w=100" },
  { name: "Bakso", price: 2000, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=100" },
  { name: "Sosis", price: 2000, image: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&q=80&w=100" },
  { name: "Batagor", price: 3000, image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=100" },
  { name: "Somay", price: 2000, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&q=80&w=100" },
  { name: "Otak-otak", price: 2000, image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&q=80&w=100" },
];

const SPICE_LEVELS = [0, 2, 3, 4, 5];

export default function App() {
  const [selectedLevel, setSelectedLevel] = useState(3);
  const [menuItems, setMenuItems] = useState<ApiMenuItem[]>([]);
  const [toppings, setToppings] = useState<ApiTopping[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMenu(), getToppings()])
      .then(([m, t]) => { setMenuItems(m); setToppings(t); })
      .catch(() => {})
      .finally(() => setDataLoading(false));
  }, []);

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
              <a href="#" className="text-primary border-b-2 border-primary pb-1">Home</a>
              <a href="#menu" className="hover:text-primary transition-colors">Menu</a>
              <a href="#about" className="hover:text-primary transition-colors">About Us</a>
              <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button className="p-2 hover:bg-primary/10 rounded-full transition-colors"><Search size={22} /></button>
            <div className="relative">
              <button className="p-2 hover:bg-primary/10 rounded-full transition-colors"><ShoppingCart size={22} /></button>
              <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">3</span>
            </div>
            <button className="p-2 hover:bg-primary/10 rounded-full transition-colors"><User size={22} /></button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 max-w-7xl mx-auto overflow-hidden">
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
              <button className="bg-primary text-white px-8 py-4 rounded-full font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
                Order via WhatsApp
                <span className="block text-[10px] opacity-70 font-normal mt-0.5">(085742958999)</span>
              </button>
              <button className="bg-accent text-primary px-8 py-4 rounded-full font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-accent/20">
                Order via GoFood
              </button>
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
            <button className="flex items-center gap-2 text-primary font-bold hover:underline">
              View All Menu <ChevronRight size={18} />
            </button>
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
                  <button className="bg-primary text-white p-2 rounded-2xl hover:scale-110 active:scale-95 transition-transform">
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
              Address: Penosskan Road, Vocly Luocr fiobe, Indonesia
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/10 text-center text-xs text-white/50 tracking-widest uppercase">
          &copy; 2026 Seblak Semok. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
