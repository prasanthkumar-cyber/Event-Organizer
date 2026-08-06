import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center py-6 px-4">
      <div className="w-full max-w-md bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3.5 rounded-full bg-[#EBF4FB] text-[#0071E3] mb-2 border border-[#D0E5F5]">
            <span className="text-2xl">🔐</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">Welcome Back</h1>
          <p className="text-[#6E6E73] text-xs sm:text-sm font-medium">Sign in to manage your hosted events and tickets</p>
        </header>

        {error && (
          <div 
            className="p-4 rounded-2xl bg-[#FFF2F2] border border-[#FFD0D0] text-[#990000] text-xs font-medium"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="organizer@eventflow.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              required
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold py-3.5 rounded-full text-sm transition-all shadow-md disabled:opacity-50 mt-2"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <footer className="text-center pt-2 border-t border-[#E5E5E7] text-xs text-[#86868B]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#0071E3] hover:underline font-bold">
            Create Account
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default LoginPage;
