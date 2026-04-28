import './index.css';

import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { AdminLogin } from './pages/admin/AdminLogin.tsx';
import { AdminMenu } from './pages/admin/AdminMenu.tsx';
import { AdminToppings } from './pages/admin/AdminToppings.tsx';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { CartProvider } from './context/CartContext.tsx';
import { CustomerAuthProvider } from './context/CustomerAuthContext.tsx';
import MenuPage from './pages/MenuPage.tsx';
import { ProtectedRoute } from './components/admin/ProtectedRoute.tsx';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <CustomerAuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/menu" element={<ProtectedRoute><AdminMenu /></ProtectedRoute>} />
              <Route path="/admin/toppings" element={<ProtectedRoute><AdminToppings /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedRoute><AdminMenu /></ProtectedRoute>} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </CustomerAuthProvider>
    </AuthProvider>
  </StrictMode>
);
