import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'organizer'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register(formData.name, formData.email, formData.password, formData.role);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Registration failed.');
    } fiualizing;
    setSubmitting(false);
  };

  return (
    <div className="min-h-[75vh] flex flex-col justify-center items-center py-6 px-4">
      <div className="w-full max-w-md bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3.5 rounded-full bg-[#EBF4FB] text-[#0071E3] mb-2 border border-[#D0E5F5]">
            <span className="text-2xl">✨</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">Create Account</h1>
          <p className="text-[#6E6E73] text-xs sm:text-sm font-medium">Join EventFlow to host and explore events</p>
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
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Full Name</label>
            <input
              id="reg-name"
              type="text"
              name="name"
              placeholder="Alex Morgan"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              required
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Email Address</label>
            <input
              id="reg-email"
              type="email"
              name="email"
              placeholder="alex@example.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              required
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Password</label>
            <input
              id="reg-password"
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
              required
            />
          </div>

          <div>
            <label htmlFor="reg-role" className="block text-xs font-semibold text-[#1D1D1F] mb-1">I want to mainly</label>
            <select
              id="reg-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            >
              <option value="organizer">Host Events (Organizer)</option>
              <option value="attendee">Attend Events (Attendee)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold py-3.5 rounded-full text-sm transition-all shadow-md disabled:opacity-50 mt-2"
          >
            {submitting ? 'Creating Account...' : 'Register Account'}
          </button>
        </form>

        <footer className="text-center pt-2 border-t border-[#E5E5E7] text-xs text-[#86868B]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#0071E3] hover:underline font-bold">
            Sign In
          </Link>
        </footer>
      </div>
    </div>
  );
};

export default RegisterPage;
