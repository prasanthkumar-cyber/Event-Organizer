import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import EventsDirectory from './pages/EventsDirectory';
import OrganizerSetup from './pages/OrganizerSetup';
import MyRegistrations from './pages/MyRegistrations';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReconfirmationPage from './pages/ReconfirmationPage';
import DayOfDashboard from './pages/DayOfDashboard';

function Navigation() {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-[#E5E5E7] sticky top-0 z-40 px-4 sm:px-6 py-3.5 shadow-sm" aria-label="Main Navigation">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <Link 
          to="/" 
          className="text-xl font-extrabold text-[#1D1D1F] hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-[#0071E3] rounded-lg px-1 flex items-center gap-2 tracking-tight"
          aria-label="EventFlow Home"
        >
          <span className="text-xl">🎪</span>
          <span>EventFlow</span>
        </Link>

        {/* Central Nav Links (Visible when logged in) */}
        {user && (
          <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium">
            <Link 
              to="/host" 
              className={`px-4 py-2 rounded-full transition-all ${
                location.pathname === '/host' 
                  ? 'bg-[#1D1D1F] text-white shadow-sm font-semibold' 
                  : 'text-[#1D1D1F] hover:bg-[#E8E8ED]'
              }`}
            >
              Host Event
            </Link>

            <Link 
              to="/events" 
              className={`px-4 py-2 rounded-full transition-all ${
                location.pathname === '/events' || location.pathname === '/watch'
                  ? 'bg-[#1D1D1F] text-white shadow-sm font-semibold' 
                  : 'text-[#1D1D1F] hover:bg-[#E8E8ED]'
              }`}
            >
              Events
            </Link>

            <Link 
              to="/registered" 
              className={`px-4 py-2 rounded-full transition-all ${
                location.pathname === '/registered'
                  ? 'bg-[#0071E3] text-white shadow-sm font-semibold' 
                  : 'text-[#1D1D1F] hover:bg-[#E8E8ED]'
              }`}
            >
              Registered
            </Link>
          </div>
        )}

        {/* Auth / Profile Links */}
        <div className="flex items-center gap-3 text-xs">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[#1D1D1F] font-medium bg-[#F5F5F7] px-3.5 py-1.5 rounded-full border border-[#E5E5E7]">
                👤 {user.name}
              </span>
              <button
                onClick={logout}
                className="text-[#6E6E73] hover:text-[#1D1D1F] bg-transparent hover:bg-[#E8E8ED] px-3 py-1.5 rounded-full transition-colors font-medium"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link 
                to="/login"
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  location.pathname === '/login' ? 'bg-[#E8E8ED] text-[#1D1D1F]' : 'text-[#1D1D1F] hover:bg-[#E8E8ED]'
                }`}
              >
                Log In
              </Link>
              <Link 
                to="/register"
                className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-semibold px-4 py-2 rounded-full transition-all shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

// Protected Route Component
function RequireAuth({ children }) {
  const { user } = useAuth();
  if (!user) {
    return (
      <div className="space-y-6 py-8">
        <div 
          className="p-4 rounded-2xl bg-[#FFF4E5] border border-[#FFD099] text-[#8A5000] text-center text-sm max-w-md mx-auto flex items-center justify-center gap-2 shadow-sm font-medium"
          role="alert"
        >
          <span>🔒</span>
          <span>Please log in or create an account to access EventFlow.</span>
        </div>
        <LoginPage />
      </div>
    );
  }
  return children;
}

function MainApp() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F] selection:bg-[#0071E3] selection:text-white">
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0071E3] focus:text-white focus:rounded-full focus:shadow-lg focus:outline-none font-bold text-xs"
      >
        Skip to main content
      </a>
      
      <Navigation />
      
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 focus:outline-none" tabIndex="-1">
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
          <Route path="/events" element={<RequireAuth><EventsDirectory /></RequireAuth>} />
          <Route path="/watch" element={<Navigate to="/events" replace />} />
          <Route path="/host" element={<RequireAuth><OrganizerSetup /></RequireAuth>} />
          <Route path="/registered" element={<RequireAuth><MyRegistrations /></RequireAuth>} />
          <Route path="/reconfirm/:registrationId" element={<RequireAuth><ReconfirmationPage /></RequireAuth>} />
          <Route path="/dashboard/:eventId" element={<RequireAuth><DayOfDashboard /></RequireAuth>} />
        </Routes>
      </main>

      <footer className="border-t border-[#E5E5E7] bg-white py-6 text-center text-xs text-[#86868B]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 EventFlow Platform. Inspired by Apple Design aesthetics.</p>
          <div className="flex items-center gap-4">
            <Link to="/events" className="hover:underline">Events</Link>
            <Link to="/host" className="hover:underline">Host</Link>
            <Link to="/registered" className="hover:underline">Tickets</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MainApp />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
