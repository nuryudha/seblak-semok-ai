import { MenuItem as ApiMenuItem, getMenu } from "../api/menu";
import { Topping as ApiTopping, getToppings } from "../api/toppings";
import { ArrowLeft, Plus, ShoppingCart, Star } from "lucide-react";
import { useEffect, useState } from "react";

import AddToCartModal from "../components/AddToCartModal";
import CartModal from "../components/CartModal";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { useCart } from "../context/CartContext";

interface DisplayMenuItem {
  id: number;
  name: string;
  price: number;
  rating: number;
  image: string;
}

interface DisplayTopping {
  id: number;
  name: string;
  price: number;
  image: string;
}

const MOCK_MENU_ITEMS: DisplayMenuItem[] = [
  { id: 1, name: "Seblak Ori", price: 12000, rating: 5, image: "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&q=80&w=400" },
  { id: 2, name: "Seblak Mie Telur", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&q=80&w=400" },
  { id: 3, name: "Ceker Mewek", price: 18000, rating: 5, image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&q=80&w=400" },
  { id: 4, name: "Seblak Mie Telur Extra", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&q=80&w=400" },
  { id: 5, name: "Seblak Telur", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400" },
  { id: 6, name: "Seblak Mie Telur Special", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=400" },
  { id: 7, name: "Seblak Mie Telur Pedas", price: 15000, rating: 5, image: "https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?auto=format&fit=crop&q=80&w=400" },
  { id: 8, name: "Seblak Ceker", price: 18000, rating: 5, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&q=80&w=400" },
];

const MOCK_TOPPINGS: DisplayTopping[] = [
  { id: 101, name: "Ceker", price: 3000, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&q=80&w=100" },
  { id: 102, name: "Bakso", price: 2000, image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=100" },
  { id: 103, name: "Sosis", price: 2000, image: "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&q=80&w=100" },
  { id: 104, name: "Batagor", price: 3000, image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=100" },
  { id: 105, name: "Somay", price: 2000, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&q=80&w=100" },
  { id: 106, name: "Otak-otak", price: 2000, image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&q=80&w=100" },
];

function toDisplayMenu(items: ApiMenuItem[]): DisplayMenuItem[] {
  return items.map(i => ({ id: i.ID, name: i.name, price: i.price, rating: i.rating, image: i.image }));
}

function toDisplayToppings(items: ApiTopping[]): DisplayTopping[] {
  return items.map(i => ({ id: i.ID, name: i.name, price: i.price, image: i.image }));
}

export default function MenuPage() {
  const { addItem, openCart, itemCount } = useCart();
  const [menuItems, setMenuItems] = useState<DisplayMenuItem[]>([]);
  const [toppings, setToppings] = useState<DisplayTopping[]>([]);
  const [pendingItem, setPendingItem] = useState<DisplayMenuItem | null>(null);

  useEffect(() => {
    Promise.all([getMenu(), getToppings()])
      .then(([m, t]) => {
        setMenuItems(toDisplayMenu(m));
        setToppings(toDisplayToppings(t));
      })
      .catch(() => {});
  }, []);

  const displayMenu = menuItems.length > 0 ? menuItems : MOCK_MENU_ITEMS;
  const displayToppings = toppings.length > 0 ? toppings : MOCK_TOPPINGS;

  return (
    <div className="min-h-screen bg-secondary/30 selection:bg-primary/20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-primary shadow-lg shadow-primary/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
              aria-label="Kembali ke beranda"
            >
              <ArrowLeft size={22} />
            </Link>
            <h1 className="text-white font-bold text-xl md:text-2xl tracking-tight">
              Semua Menu &amp; Topping
            </h1>
          </div>

          <button
            onClick={openCart}
            className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
            aria-label={`Keranjang (${itemCount} item)`}
          >
            <ShoppingCart size={22} />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-green-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-10 space-y-16">
        {/* Menu Section */}
        <section>
          <div className="mb-10">
            <h2 className="title-font text-4xl md:text-5xl text-primary mb-2">Menu Seblak</h2>
            <div className="w-20 h-1.5 bg-primary rounded-full" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 lg:gap-7">
            {displayMenu.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -8 }}
                className="bg-white rounded-[36px] p-5 shadow-lg shadow-black/4 group"
              >
                <div className="aspect-square mb-4 overflow-hidden rounded-[28px] bg-secondary/50">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h3 className="font-bold text-slate-800 text-base leading-tight mb-1">{item.name}</h3>
                <p className="text-primary font-bold text-sm mb-3">
                  Rp {item.price.toLocaleString("id-ID")}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} size={11} className="fill-accent text-accent" />
                    ))}
                  </div>
                  <button
                    onClick={() => setPendingItem(item)}
                    className="flex items-center gap-1 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-2xl hover:scale-105 active:scale-95 transition-transform"
                  >
                    <Plus size={13} />
                    Tambah
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Toppings Section */}
        <section>
          <div className="mb-10">
            <h2 className="title-font text-4xl md:text-5xl text-primary mb-2">Topping Pilihan</h2>
            <div className="w-20 h-1.5 bg-primary rounded-full" />
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 lg:gap-5">
            {displayToppings.map((topping, i) => (
              <motion.div
                key={topping.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className="bg-white p-3 rounded-3xl flex flex-col items-center gap-2 shadow-sm border border-primary/5 text-center"
              >
                <img
                  src={topping.image}
                  alt={topping.name}
                  className="w-14 h-14 rounded-2xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <h4 className="text-xs font-bold text-slate-800 leading-tight">{topping.name}</h4>
                <p className="text-[11px] text-primary font-bold">
                  +Rp {topping.price.toLocaleString("id-ID")}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer Note */}
        <section className="bg-primary/5 border border-primary/10 rounded-3xl p-6 text-center">
          <p className="text-slate-700 text-sm md:text-base">
            Untuk pemesanan khusus / event besar, hubungi kami via WhatsApp:{" "}
            <a
              href="https://wa.me/6285742958999"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline"
            >
              085742958999
            </a>
          </p>
        </section>
      </main>

      <AddToCartModal
        item={pendingItem}
        toppings={displayToppings}
        onClose={() => setPendingItem(null)}
        onAdd={addItem}
      />
      <CartModal />
    </div>
  );
}
