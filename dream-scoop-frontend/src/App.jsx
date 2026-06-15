import './App.css'
import Ballpit from './components/Ballpit'
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { useState } from 'react';
import PreviousPicks from './pages/user/PreviousPicks'
import CartDrawer from './components/CartDrawer'
import { useCart } from './context/CartContext'
// Cart
import { CartProvider } from './context/CartContext'
import AIStudio from './pages/user/AIStudio'

// Auth
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'

// User pages
import Home from './pages/user/Home'

import Account from './pages/user/Account'
import BestSellers from './pages/user/BestSellers'
import DIYBuilder from './pages/user/DIYBuilder'

// Placeholder dashboards
import CafeDashboard from './pages/cafe/CafeDashboard'
import { AdminDashboard } from './pages/Dashboards'

function AppInner() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const { totalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  const handleLogout = async () => { await logout(); };

  const publicPaths = ['/login', '/signup'];
  const showNavbar = user?.role === 'user' && !publicPaths.includes(location.pathname);

  return (
    <div className={isDarkMode ? 'dark-mode' : 'light-mode'} style={{ minHeight: '100vh', width: '100vw', position: 'relative' }}>

      {/* Fixed Ballpit background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <Ballpit
          count={50}
          alpha={true}
          gravity={0.01}
          friction={0.9975}
          wallBounce={1.0}
          followCursor={false}
          colors={isDarkMode
            ? [0xe91e63, 0xf06292, 0x9c27b0, 0xab47bc, 0x64b5f6]
            : [0xf06292, 0xf8bbd0, 0xab47bc, 0xce93d8, 0xbbdefb]
          }
        />
      </div>

      {/* UI content */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column' }}>

        {/* Navbar */}
        {showNavbar && (
          <nav
            className={`navbar navbar-expand-lg ${isDarkMode ? 'bg-dark navbar-dark' : 'bg-white navbar-light'}`}
            style={{
              zIndex: 1000,
              borderBottom: isDarkMode ? '5px solid #4b0082' : '5px solid #ff8fec',
              width: '100%',
              transition: 'background-color 0.3s ease'
            }}
          >
            <div className="container-fluid">
              <Link className="navbar-brand" to="/home"
                style={{ fontFamily: 'Modak', color: isDarkMode ? '#ff00ff' : '#ff69b4' }}>
                HOME 🏠
              </Link>

              <div className="d-flex align-items-center ms-auto">
                <button
                  className="btn btn-outline-secondary btn-sm me-3"
                  onClick={toggleTheme}
                  style={{ fontFamily: 'Modak' }}
                >
                  {isDarkMode ? '☀️ Light' : '🌙 Dark'}
                </button>

              

                <Link className="nav-link" to="/account"
                  style={{ fontFamily: 'Modak', color: isDarkMode ? '#ffffff' : '#000000' }}>
                  ACCOUNT 👤
                </Link>
                <button
                  className="btn btn-sm ms-2"
                  onClick={() => setCartOpen(true)}
                  style={{
                    fontFamily: 'Modak',
                    color: isDarkMode ? '#ffffff' : '#000000',
                    background: 'none',
                    border: '2px solid #ff8fec',
                    borderRadius: '999px',
                    padding: '4px 14px',
                    position: 'relative',
                  }}
                >
                  🛒 {totalItems > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-6px',
                      background: '#d63384',
                      color: 'white',
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      fontSize: '0.65rem',
                      fontFamily: 'Poppins',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>{totalItems}</span>
                  )}
                </button>
              </div>
            </div>
          </nav>
        )}

        <div style={{ flex: 1, position: 'relative' }}>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* User branch */}
            <Route path="/home" element={
              <ProtectedRoute allowedRoles={['user']}><Home isDarkMode={isDarkMode} /></ProtectedRoute>
            } />
            <Route path="/best-sellers" element={
              <ProtectedRoute allowedRoles={['user']}><BestSellers isDarkMode={isDarkMode} /></ProtectedRoute>
            } />
            <Route path="/diy" element={
              <ProtectedRoute allowedRoles={['user']}><DIYBuilder isDarkMode={isDarkMode} /></ProtectedRoute>
            } />
            
            <Route path="/account" element={
              <ProtectedRoute allowedRoles={['user']}><Account isDarkMode={isDarkMode} /></ProtectedRoute>
            } />

            {/* Cafe branch */}
            <Route path="/cafe" element={
              <ProtectedRoute allowedRoles={['cafe']}><CafeDashboard /></ProtectedRoute>
            } />

            {/* Admin branch */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
            } />

            {/* Defaults */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
            <Route path="/previous-picks" element={
              <ProtectedRoute allowedRoles={['user']}><PreviousPicks isDarkMode={isDarkMode} /></ProtectedRoute>
            } />
            <Route path="/ai-studio" element={
  <ProtectedRoute allowedRoles={['user']}><AIStudio isDarkMode={isDarkMode} /></ProtectedRoute>
} />
          </Routes>
        </div>
      </div>

      {/* Cart Drawer — rendered outside content flow so it overlays everything */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        isDarkMode={isDarkMode}
      />

    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppInner />
        </BrowserRouter>
      </AuthProvider>
    </CartProvider>
  );
}

export default App;