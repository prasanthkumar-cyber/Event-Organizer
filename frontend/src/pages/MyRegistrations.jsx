import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const MyRegistrations = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyRegistrations = async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const res = await api.get('/registrations/my-registrations', {
        params: { email: user.email }
      });
      setRegistrations(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch your registered events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRegistrations();
  }, [user]);

  const getStatusBadge = (status, waitlistPosition) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="px-3 py-1 rounded-full bg-[#34C759]/10 border border-[#34C759]/30 text-[#34C759] text-xs font-bold uppercase tracking-wider">
            ✅ Confirmed RSVP
          </span>
        );
      case 'registered':
        return (
          <span className="px-3 py-1 rounded-full bg-[#0071E3]/10 border border-[#0071E3]/30 text-[#0071E3] text-xs font-bold uppercase tracking-wider">
            📋 Registered
          </span>
        );
      case 'promoted':
        return (
          <span className="px-3 py-1 rounded-full bg-[#AF52DE]/10 border border-[#AF52DE]/30 text-[#AF52DE] text-xs font-bold uppercase tracking-wider">
            🚀 Waitlist Promoted
          </span>
        );
      case 'waitlisted':
        return (
          <span className="px-3 py-1 rounded-full bg-[#FF9500]/10 border border-[#FF9500]/30 text-[#FF9500] text-xs font-bold uppercase tracking-wider">
            ⏳ Waitlisted #{waitlistPosition || 1}
          </span>
        );
      case 'declined':
        return (
          <span className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E5E7] text-[#86868B] text-xs font-semibold uppercase tracking-wider">
            ❌ Declined
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 py-4">
      {/* Header */}
      <header className="border-b border-[#E5E5E7] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-[#1D1D1F] tracking-tight">
            Registered Events.<span className="text-[#86868B]"> Manage tickets and RSVPs.</span>
          </h1>
          <p className="text-[#6E6E73] text-sm mt-1 font-medium">
            View all events you've registered for and manage your RSVP confirmation status.
          </p>
        </div>

        <Link
          to="/events"
          className="bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E5E5E7] text-[#1D1D1F] font-bold text-xs px-5 py-3 rounded-full transition-colors self-start sm:self-auto"
        >
          🔍 Browse More Events
        </Link>
      </header>

      {/* Main Registrations Content */}
      {loading ? (
        <div className="flex flex-col justify-center items-center h-48 text-[#86868B] gap-3" aria-live="polite">
          <svg className="animate-spin h-7 w-7 text-[#0071E3]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs font-medium">Loading your event registrations...</span>
        </div>
      ) : error ? (
        <div className="p-8 rounded-3xl bg-[#FFF2F2] border border-[#FFD0D0] text-center text-[#990000] text-sm font-medium">
          {error}
        </div>
      ) : registrations.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-[#E5E5E7] text-center space-y-4 max-w-lg mx-auto shadow-sm">
          <div className="text-5xl select-none">🎫</div>
          <h2 className="text-xl font-bold text-[#1D1D1F]">No Registrations Yet</h2>
          <p className="text-xs text-[#86868B] leading-relaxed">
            You haven't registered for any events yet. Explore upcoming tech conferences, summits, and workshops to claim your seat!
          </p>
          <div className="pt-2">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold text-xs px-6 py-3 rounded-full shadow-md transition-all"
            >
              <span>Explore Events Directory</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg) => {
            const reconfirmUrl = `/reconfirm/${reg.id}`;

            return (
              <div
                key={reg.id}
                className="rounded-3xl bg-white border border-[#E5E5E7] p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-300 shadow-sm space-y-5"
              >
                <div className="space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    {getStatusBadge(reg.status, reg.waitlist_position)}
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold border border-[#E5E5E7]">
                      {reg.category_tag || 'General'}
                    </span>
                  </div>

                  {/* Title & Location */}
                  <div>
                    <h2 className="text-xl font-bold text-[#1D1D1F] tracking-tight leading-snug">{reg.event_name}</h2>
                    {reg.event_description && (
                      <p className="text-xs text-[#6E6E73] mt-1 line-clamp-2">{reg.event_description}</p>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-[#1D1D1F]">
                    <div className="flex items-center gap-2">
                      <span className="text-[#86868B]">📍</span>
                      <span className="font-medium text-[#1D1D1F]">{reg.event_location || 'Main Auditorium'}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[#86868B]">🗓️</span>
                      <span className="text-[#6E6E73] font-medium">
                        {reg.start_time 
                          ? new Date(reg.start_time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : (reg.event_date ? new Date(reg.event_date).toLocaleDateString() : 'Date TBD')}
                      </span>
                    </div>
                  </div>

                  {/* Confidence & Check-in Pills */}
                  <div className="flex items-center gap-3 pt-1 text-xs">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E5E7] text-[#1D1D1F]">
                      <span className="text-[#86868B]">Confidence:</span>
                      <span className={`font-bold ${reg.confidence === 'low' ? 'text-[#FF9500]' : 'text-[#34C759]'}`}>
                        {reg.confidence === 'low' ? '⚠️ Low' : '✨ High'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E5E7] text-[#1D1D1F]">
                      <span className="text-[#86868B]">Door:</span>
                      <span className={`font-bold ${reg.checked_in ? 'text-[#34C759]' : 'text-[#86868B]'}`}>
                        {reg.checked_in ? '🚪 Checked In' : 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* RSVP Action Area */}
                <div className="pt-4 border-t border-[#E5E5E7] space-y-2">
                  <div className="text-xs text-[#86868B] flex items-center justify-between font-medium">
                    <span>Are you going to this event?</span>
                    <span className="font-mono text-[11px] text-[#0071E3]">Reg ID: #{reg.id}</span>
                  </div>

                  <Link
                    to={reconfirmUrl}
                    className="w-full flex items-center justify-center gap-2 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs sm:text-sm font-bold py-3 px-4 rounded-full shadow-sm transition-all transform hover:scale-[1.01]"
                  >
                    <span>Are you going to this event? → Confirm RSVP</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;
