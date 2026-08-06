import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import CapacityCalculator from '../components/CapacityCalculator';

const OrganizerSetup = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    venueCapacity: '',
    noShowRate: 40,
    categoryTag: 'Tech',
    location: 'San Francisco Convention Center',
    date: '',
    startTime: '',
    endTime: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' || type === 'range' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || formData.venueCapacity <= 0) {
      setError('Please provide a valid event name and venue capacity greater than zero.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        venue_capacity: Number(formData.venueCapacity),
        no_show_rate: formData.noShowRate / 100,
        category_tag: formData.categoryTag,
        location: formData.location.trim() || 'Main Auditorium',
        event_date: formData.date ? new Date(formData.date).toISOString() : null,
        start_time: formData.startTime ? new Date(formData.startTime).toISOString() : (formData.date ? new Date(formData.date).toISOString() : null),
        end_time: formData.endTime ? new Date(formData.endTime).toISOString() : null,
        organizer_id: user?.id || null
      };
      
      const response = await api.post('/events/', payload);
      setSuccess(true);
      
      setTimeout(() => {
        navigate(`/dashboard/${response.data.id}`);
      }, 800);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create event. Please verify backend connection.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="rounded-3xl bg-white border border-[#E5E5E7] p-6 sm:p-10 shadow-sm space-y-8">
        <header className="border-b border-[#E5E5E7] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EBF4FB] border border-[#D0E5F5] text-[#0071E3] text-xs font-bold uppercase tracking-wider mb-2">
              <span>⚡ Host Event Portal</span>
            </div>
            <h1 className="text-3xl font-bold text-[#1D1D1F] tracking-tight">Create & Overbook Event</h1>
            <p className="text-[#6E6E73] text-xs sm:text-sm mt-1 font-medium">
              Configure physical capacity, attrition buffer, and schedule parameters.
            </p>
          </div>

          <Link
            to="/events"
            className="text-xs font-bold text-[#1D1D1F] hover:text-[#0071E3] bg-[#F5F5F7] border border-[#E5E5E7] px-4 py-2 rounded-full transition-colors self-start sm:self-auto"
          >
            ← View All Events
          </Link>
        </header>
        
        {error && (
          <div 
            className="p-4 rounded-2xl bg-[#FFF2F2] border border-[#FFD0D0] text-[#990000] text-sm flex items-start gap-3 font-medium"
            role="alert"
            aria-live="assertive"
          >
            <span className="text-xl select-none" aria-hidden="true">⚠️</span>
            <div>
              <p className="font-bold">Error Creating Event</p>
              <p>{error}</p>
            </div>
          </div>
        )}
        
        {success && (
          <div 
            className="p-4 rounded-2xl bg-[#EAFAF1] border border-[#B7F0D0] text-[#0B6623] text-sm flex items-center gap-3 font-medium"
            role="status"
            aria-live="polite"
          >
            <span className="text-xl select-none" aria-hidden="true">🎉</span>
            <div>
              <p className="font-bold">Event Created Successfully!</p>
              <p>Redirecting to Day-Of Dashboard...</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Event Name */}
            <div className="sm:col-span-2">
              <label htmlFor="event-name" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Event Name <span className="text-[#0071E3]" aria-hidden="true">*</span>
              </label>
              <input
                id="event-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
                placeholder="e.g. AI & Full-Stack Tech Conference 2026"
                required
                aria-required="true"
              />
            </div>

            {/* Category Tag */}
            <div>
              <label htmlFor="category-tag" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Category Tag
              </label>
              <select
                id="category-tag"
                name="categoryTag"
                value={formData.categoryTag}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
              >
                <option value="Tech">Tech</option>
                <option value="Music">Music</option>
                <option value="Workshop">Workshop</option>
                <option value="Business">Business</option>
                <option value="General">General</option>
              </select>
            </div>

            {/* Physical / Virtual Location */}
            <div>
              <label htmlFor="location" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Location / Venue Name
              </label>
              <input
                id="location"
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
                placeholder="e.g. San Francisco Convention Center or Virtual"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Event Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="2"
                value={formData.description}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
                placeholder="Brief summary of event topics, speakers, or schedule..."
              ></textarea>
            </div>

            {/* Schedule Dates */}
            <div>
              <label htmlFor="start-time" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Start Date & Time
              </label>
              <input
                id="start-time"
                type="datetime-local"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
              />
            </div>

            <div>
              <label htmlFor="end-time" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                End Date & Time
              </label>
              <input
                id="end-time"
                type="datetime-local"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
              />
            </div>

            {/* Venue Capacity */}
            <div className="sm:col-span-2">
              <label htmlFor="venue-capacity" className="block text-xs font-semibold text-[#1D1D1F] mb-1.5">
                Physical Venue Capacity (Seats) <span className="text-[#0071E3]" aria-hidden="true">*</span>
              </label>
              <input
                id="venue-capacity"
                type="number"
                name="venueCapacity"
                value={formData.venueCapacity}
                onChange={handleChange}
                className="w-full bg-[#F5F5F7] border border-[#E5E5E7] rounded-xl px-4 py-3 text-[#1D1D1F] placeholder-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#0071E3] text-sm"
                placeholder="e.g. 500"
                min="1"
                required
                aria-required="true"
              />
            </div>

            {/* Expected No-Show Rate Slider */}
            <div className="sm:col-span-2">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="no-show-rate" className="block text-xs font-semibold text-[#1D1D1F]">
                  Expected No-Show Rate (Attrition %)
                </label>
                <span 
                  className="text-xs font-bold text-[#0071E3] bg-[#EBF4FB] px-3 py-1 rounded-full border border-[#D0E5F5]"
                  aria-live="polite"
                >
                  {formData.noShowRate}%
                </span>
              </div>
              <input
                id="no-show-rate"
                type="range"
                name="noShowRate"
                value={formData.noShowRate}
                onChange={handleChange}
                min="0"
                max="80"
                step="1"
                className="w-full h-2 bg-[#E5E5E7] rounded-lg appearance-none cursor-pointer accent-[#0071E3]"
              />
              <div className="flex justify-between text-[11px] text-[#86868B] mt-2 font-medium">
                <span>0% (Full attendance)</span>
                <span>40% (Standard default)</span>
                <span>80% (High dropoff)</span>
              </div>
            </div>
          </div>

          <CapacityCalculator 
            venueCapacity={formData.venueCapacity} 
            noShowRate={formData.noShowRate} 
          />

          <button
            type="submit"
            disabled={loading || success}
            className="w-full mt-6 bg-[#0071E3] hover:bg-[#0077ED] text-white font-bold py-4 px-6 rounded-full shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-[#0071E3] disabled:opacity-50 text-base flex items-center justify-center gap-2"
          >
            {loading ? 'Publishing Event...' : 'Publish Event & Launch Dashboard →'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrganizerSetup;
