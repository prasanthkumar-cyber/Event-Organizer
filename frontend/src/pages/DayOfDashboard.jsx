import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import MetricCard from '../components/MetricCard';

const DayOfDashboard = () => {
  const { eventId } = useParams();
  const [metrics, setMetrics] = useState({
    name: 'Loading Event...',
    totalRegistered: 0,
    confirmedComing: 0,
    checkedIn: 0,
    waitlisted: 0,
    lowConfidence: 0
  });
  
  const [toast, setToast] = useState(null);
  const [testUser, setTestUser] = useState({ name: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [submittingReg, setSubmittingReg] = useState(false);
  const [lastRegId, setLastRegId] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const [dashRes, eventRes] = await Promise.all([
        api.get(`/events/${eventId}/dashboard`),
        api.get(`/events/${eventId}`),
      ]);
      const d = dashRes.data;
      setMetrics({
        name: eventRes.data.name || `Event #${eventId}`,
        totalRegistered: d.total_registered,
        confirmedComing: d.confirmed_count,
        checkedIn: d.checked_in_count,
        waitlisted: d.waitlisted_count,
        lowConfidence: d.low_confidence_count,
      });
    } catch (err) {
      showToast('Failed to load event data. Verify backend connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [eventId]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleScanNext = async () => {
    try {
      const res = await api.post(`/events/${eventId}/checkin`);
      showToast(`✅ Checked in: ${res.data.attendee_name}`);
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'No confirmed attendee waiting to check in', 'error');
    }
  };

  const handleSimulateCheck = async () => {
    try {
      const res = await api.post('/admin/simulate-time', { event_id: Number(eventId) });
      showToast(`⏱ ${res.data.message}`);
      fetchDashboardData();
    } catch (err) {
      showToast('Simulation failed', 'error');
    }
  };

  const handleRegisterTest = async (e) => {
    e.preventDefault();
    if (!testUser.name || !testUser.email) return;
    setSubmittingReg(true);

    try {
      const res = await api.post(`/events/${eventId}/register`, {
        attendee_name: testUser.name.trim(),
        attendee_email: testUser.email.trim(),
      });
      setLastRegId(res.data.id);
      showToast(`Registered ${res.data.attendee_name} (${res.data.status})`);
      setTestUser({ name: '', email: '' });
      fetchDashboardData();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Registration failed', 'error');
    } finally {
      setSubmittingReg(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[60vh] text-[#86868B] gap-3" aria-live="polite">
        <svg className="animate-spin h-8 w-8 text-[#0071E3]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span className="text-sm font-medium">Loading Dashboard Data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4">
      {/* Toast Notification */}
      {toast && (
        <div 
          className={`fixed top-20 right-4 z-50 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl animate-fade-in max-w-md ${
            toast.type === 'error' 
              ? 'bg-[#FFF2F2] border-[#FFD0D0] text-[#990000]' 
              : 'bg-[#EAFAF1] border-[#B7F0D0] text-[#0B6623]'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl select-none" aria-hidden="true">
              {toast.type === 'error' ? '⚠️' : '🔔'}
            </span>
            <p className="text-sm font-semibold">{toast.message}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E5E7] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-[#1D1D1F] tracking-tight">{metrics.name}</h1>
            <span className="px-3 py-1 bg-[#F5F5F7] border border-[#E5E5E7] rounded-full text-xs font-mono text-[#0071E3] font-bold">
              Event #{eventId}
            </span>
          </div>
          <p className="text-[#6E6E73] text-sm mt-1 font-medium">Live Door Operations & Overbooking Confidence Dashboard</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulateCheck}
            aria-label="Simulate T-24 hour check to flag unconfirmed registrations as low confidence"
            className="bg-[#F5F5F7] hover:bg-[#E8E8ED] border border-[#E5E5E7] text-[#1D1D1F] px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
          >
            ⏱ Trigger T-24hr Confidence Check
          </button>
        </div>
      </header>

      {/* Primary Metrics Grid */}
      <section aria-label="Key Event Metrics" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Total Registered" 
          value={metrics.totalRegistered} 
          icon="📋" 
          color="text-[#0071E3]"
          description="Active signups within overbooking limit"
        />
        <MetricCard 
          title="Confirmed Coming" 
          value={metrics.confirmedComing} 
          icon="✅" 
          color="text-[#34C759]"
          description="RSVP reconfirmed attendees"
        />
        <MetricCard 
          title="Checked In" 
          value={metrics.checkedIn} 
          icon="🚪" 
          color="text-[#FF9500]"
          description="Door check-ins completed"
        />
      </section>

      {/* Action & Simulation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Action Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#E5E5E7] rounded-3xl p-6 sm:p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-[#1D1D1F] mb-2">Live Door Scanner</h2>
            <p className="text-[#6E6E73] text-sm mb-6 max-w-md mx-auto font-medium">
              Simulate scanning QR codes at the physical entrance to check in confirmed attendees.
            </p>
            
            <button
              onClick={handleScanNext}
              aria-label="Scan Next Attendee"
              className="w-full max-w-sm mx-auto flex items-center justify-center gap-3 bg-[#0071E3] hover:bg-[#0077ED] text-white text-lg sm:text-xl font-extrabold py-5 px-6 rounded-full shadow-md transition-all transform hover:scale-[1.01] active:scale-[0.98]"
            >
              <span className="text-2xl select-none" aria-hidden="true">📷</span>
              <span>Scan Next Attendee</span>
            </button>
          </div>

          {/* Secondary Status Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5E7] shadow-sm">
              <div className="text-xs font-semibold text-[#86868B] uppercase tracking-wider mb-1">Waitlist Buffer</div>
              <div className="text-3xl font-extrabold text-[#1D1D1F]">{metrics.waitlisted}</div>
              <p className="text-xs text-[#86868B] mt-1 font-medium">Auto-promoted on decline</p>
            </div>
            
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5E7] shadow-sm">
              <div className="text-xs font-semibold text-[#86868B] uppercase tracking-wider mb-1">Low Confidence</div>
              <div className="text-3xl font-extrabold text-[#FF9500]">{metrics.lowConfidence}</div>
              <p className="text-xs text-[#86868B] mt-1 font-medium">Unconfirmed at T-24hr</p>
            </div>
          </div>
        </div>

        {/* Sidebar / Quick Add & Reconfirm Links */}
        <aside className="space-y-6">
          <div className="bg-white border border-[#E5E5E7] rounded-3xl p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#1D1D1F] mb-4 flex items-center gap-2">
              <span aria-hidden="true">🧪</span> Register Test Attendee
            </h2>
            
            <form onSubmit={handleRegisterTest} className="space-y-4">
              <div>
                <label htmlFor="test-name" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Full Name</label>
                <input
                  id="test-name"
                  type="text"
                  placeholder="e.g. Alex Morgan"
                  value={testUser.name}
                  onChange={e => setTestUser(prev => ({...prev, name: e.target.value}))}
                  className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                  required
                />
              </div>
              
              <div>
                <label htmlFor="test-email" className="block text-xs font-semibold text-[#1D1D1F] mb-1">Email Address</label>
                <input
                  id="test-email"
                  type="email"
                  placeholder="alex@example.com"
                  value={testUser.email}
                  onChange={e => setTestUser(prev => ({...prev, email: e.target.value}))}
                  className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingReg}
                className="w-full bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold py-2.5 rounded-full text-xs transition-all shadow-sm disabled:opacity-50"
              >
                {submittingReg ? 'Registering...' : '+ Register Attendee'}
              </button>
            </form>

            {lastRegId && (
              <div className="mt-4 pt-4 border-t border-[#E5E5E7] text-xs">
                <span className="text-[#86868B] block mb-1 font-medium">Test RSVP Reconfirm Link:</span>
                <Link 
                  to={`/reconfirm/${lastRegId}`}
                  className="text-[#0071E3] hover:underline font-mono break-all inline-flex items-center gap-1 font-bold"
                >
                  <span>/reconfirm/{lastRegId}</span> ↗
                </Link>
              </div>
            )}
          </div>
        </aside>

      </div>
    </div>
  );
};

export default DayOfDashboard;
