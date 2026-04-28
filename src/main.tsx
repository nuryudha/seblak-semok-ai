import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { AdminLogin } from './pages/admin/AdminLogin.tsx';
import { AdminMenu } from './pages/admin/AdminMenu.tsx';
import { AdminToppings } from './pages/admin/AdminToppings.tsx';
import { ProtectedRoute } from './components/admin/ProtectedRoute.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/menu" element={<ProtectedRoute><AdminMenu /></ProtectedRoute>} />
          <Route path="/admin/toppings" element={<ProtectedRoute><AdminToppings /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminMenu /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
);
