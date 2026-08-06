import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const EventsDirectory = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [locationSearch, setLocationSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Quick Register Modal state
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [regName, setRegName] = useState(user?.name || '');
  const [regEmail, setRegEmail] = useState(user?.email || '');
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (user) {
      setRegName(user.name || '');
      setRegEmail(user.email || '');
    }
  }, [user]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (tagFilter !== 'all') params.tag = tagFilter;
      if (locationSearch) params.location = locationSearch;
      if (searchQuery) params.search = searchQuery;
      if (dateFilter) params.date = dateFilter;

      const res = await api.get('/events', { params });
      setEvents(res.data);
    } catch (err) {
      setError('Failed to fetch events. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [statusFilter, tagFilter, dateFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleQuickRegister = async (e) => {
    e.preventDefault();
    if (!selectedEvent || !regName || !regEmail) return;

    setRegSubmitting(true);
    try {
      const res = await api.post(`/events/${selectedEvent.id}/register`, {
        attendee_name: regName.trim(),
        attendee_email: regEmail.trim()
      });

      showToast(`Registered for ${selectedEvent.name}! Status: ${res.data.status.toUpperCase()}`);
      setSelectedEvent(null);
      fetchEvents();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Registration failed', 'error');
    } finally {
      setRegSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ongoing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF3B30]/10 border border-[#FF3B30]/30 text-[#FF3B30] text-xs font-bold uppercase tracking-wider animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#FF3B30]"></span>
            Ongoing Live
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF4FB] border border-[#D0E5F5] text-[#0071E3] text-xs font-bold uppercase tracking-wider">
            <span>🗓️</span> Upcoming
          </span>
        );
      case 'ended':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E5E7] text-[#86868B] text-xs font-semibold uppercase tracking-wider">
            <span>🏁</span> Ended
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 py-4">
      {/* Toast Notification */}
      {toast && (
        <div 
          className={`fixed top-20 right-4 z-50 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl animate-fade-in max-w-md ${
            toast.type === 'error' ? 'bg-[#FFF2F2] border-[#FFD0D0] text-[#990000]' : 'bg-[#EAFAF1] border-[#B7F0D0] text-[#0B6623]'
          }`}
          role="status"
          aria-live="polite"
        >
          <p className="text-sm font-semibold">{toast.message}</p>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-[#E5E5E7] pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-[#1D1D1F] tracking-tight">
            Events.<span className="text-[#86868B]"> Discover experience and summits.</span>
          </h1>
          <p className="text-[#6E6E73] text-sm mt-1 font-medium">
            Browse ongoing, upcoming, and completed events with dynamic overbooking indicators.
          </p>
        </div>

        <Link
          to="/host"
          className="bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold text-sm px-6 py-3 rounded-full transition-all shadow-sm self-start md:self-auto flex items-center gap-2"
        >
          <span>+ Host New Event</span>
        </Link>
      </header>

      {/* Filters & Search Toolbar (Apple Store Design) */}
      <div className="bg-white border border-[#E5E5E7] rounded-3xl p-6 shadow-sm space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E7] pb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0" role="tablist" aria-label="Event Status Tabs">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'ongoing', label: '🔴 Ongoing' },
              { id: 'upcoming', label: '🗓️ Upcoming' },
              { id: 'ended', label: '🏁 Ended' }
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#0071E3] ${
                  statusFilter === tab.id
                    ? 'bg-[#1D1D1F] text-white shadow-sm'
                    : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-[#86868B] font-mono">
            Showing {events.length} event{events.length === 1 ? '' : 's'}
          </div>
        </div>

        {/* Secondary Filters Form */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Keyword Search */}
          <div>
            <label htmlFor="search-query" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Search Keywords</label>
            <input
              id="search-query"
              type="text"
              placeholder="Search title, details..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>

          {/* Tag Filter */}
          <div>
            <label htmlFor="tag-filter" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Category Tag</label>
            <select
              id="tag-filter"
              value={tagFilter}
              onChange={e => setTagFilter(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            >
              <option value="all">All Categories</option>
              <option value="Tech">Tech</option>
              <option value="Music">Music</option>
              <option value="Workshop">Workshop</option>
              <option value="Business">Business</option>
              <option value="General">General</option>
            </select>
          </div>

          {/* Location Search */}
          <div>
            <label htmlFor="location-search" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Location</label>
            <input
              id="location-search"
              type="text"
              placeholder="e.g. San Francisco, Virtual..."
              value={locationSearch}
              onChange={e => setLocationSearch(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>

          {/* Date Filter */}
          <div>
            <label htmlFor="date-filter" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Event Date</label>
            <input
              id="date-filter"
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
            />
          </div>
        </form>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="flex flex-col justify-center items-center h-48 text-[#86868B] gap-3" aria-live="polite">
          <svg className="animate-spin h-7 w-7 text-[#0071E3]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-xs font-medium">Fetching Events...</span>
        </div>
      ) : error ? (
        <div className="p-8 rounded-3xl bg-[#FFF2F2] border border-[#FFD0D0] text-center text-[#990000] text-sm font-medium">
          {error}
        </div>
      ) : events.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-[#E5E5E7] text-center space-y-3 shadow-sm">
          <div className="text-4xl">🔍</div>
          <h3 className="text-lg font-bold text-[#1D1D1F]">No Events Found</h3>
          <p className="text-xs text-[#86868B] max-w-sm mx-auto">
            No events matched your filter criteria. Try clearing search filters or create a new event.
          </p>
          <button
            onClick={() => {
              setStatusFilter('all');
              setTagFilter('all');
              setLocationSearch('');
              setSearchQuery('');
              setDateFilter('');
            }}
            className="mt-2 text-xs text-[#0071E3] hover:underline font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((evt) => {
            const isOwner = user && evt.organizer_id && Number(evt.organizer_id) === Number(user.id);

            return (
              <div 
                key={evt.id} 
                className="rounded-3xl bg-white border border-[#E5E5E7] p-6 flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
              >
                {isOwner && (
                  <div className="absolute top-0 right-0 bg-[#1D1D1F] text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-bl-xl shadow-sm">
                    Your Event (Host)
                  </div>
                )}

                <div className="space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {getStatusBadge(evt.status)}
                    <span className="px-2.5 py-1 rounded-full bg-[#F5F5F7] text-[#1D1D1F] text-xs font-semibold border border-[#E5E5E7]">
                      {evt.category_tag || 'General'}
                    </span>
                  </div>

                  {/* Event Info */}
                  <div>
                    <h2 className="text-xl font-bold text-[#1D1D1F] tracking-tight leading-snug group-hover:text-[#0071E3] transition-colors">{evt.name}</h2>
                    {evt.description && (
                      <p className="text-xs text-[#6E6E73] mt-2 line-clamp-2">{evt.description}</p>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-[#1D1D1F]">
                    <div className="flex items-center gap-2">
                      <span className="text-[#86868B]">📍</span>
                      <span className="font-medium text-[#1D1D1F]">{evt.location || 'Main Auditorium'}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[#86868B]">🗓️</span>
                      <span className="text-[#6E6E73] font-medium">
                        {evt.start_time 
                          ? new Date(evt.start_time).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : (evt.event_date ? new Date(evt.event_date).toLocaleDateString() : 'Date TBD')}
                      </span>
                    </div>
                  </div>

                  {/* Capacity & Overbooking Metrics */}
                  <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E7] space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[#6E6E73]">Signups Allowed</span>
                      <span className="text-[#0071E3] font-bold">{evt.registered_count} / {evt.max_registrations}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-[#E5E5E7] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#0071E3] rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, (evt.registered_count / evt.max_registrations) * 100)}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between text-[11px] text-[#86868B] pt-1">
                      <span>Venue Capacity: {evt.venue_capacity}</span>
                      <span className="text-[#34C759] font-bold">+{(evt.max_registrations - evt.venue_capacity)} Buffer</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-6 mt-4 border-t border-[#E5E5E7] flex items-center gap-3">
                  {/* Dashboard link only visible to the creator of the event */}
                  {isOwner && (
                    <Link
                      to={`/dashboard/${evt.id}`}
                      className="flex-1 text-center bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E5E5E7] text-[#1D1D1F] text-xs font-bold py-2.5 rounded-full transition-colors"
                    >
                      Dashboard
                    </Link>
                  )}

                  <button
                    onClick={() => setSelectedEvent(evt)}
                    className="flex-1 bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-bold py-2.5 rounded-full transition-all shadow-sm"
                  >
                    RSVP / Register
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Register Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E5E5E7] pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1D1D1F]">RSVP for Event</h3>
                <p className="text-xs text-[#86868B]">{selectedEvent.name}</p>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-[#86868B] hover:text-[#1D1D1F] p-1 font-bold"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickRegister} className="space-y-4">
              <div>
                <label htmlFor="modal-name" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Full Name</label>
                <input
                  id="modal-name"
                  type="text"
                  placeholder="e.g. Jordan Lee"
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                  required
                />
              </div>

              <div>
                <label htmlFor="modal-email" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Email Address</label>
                <input
                  id="modal-email"
                  type="email"
                  placeholder="jordan@example.com"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                  required
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E7] text-xs text-[#6E6E73]">
                Signups allowed up to <strong className="text-[#0071E3]">{selectedEvent.max_registrations}</strong> seats based on venue capacity overbooking.
              </div>

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold py-3 rounded-full text-xs transition-colors shadow-md disabled:opacity-50"
              >
                {regSubmitting ? 'Registering...' : 'Confirm Registration'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsDirectory;
