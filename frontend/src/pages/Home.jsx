import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="space-y-12 py-4 sm:py-8">
      {/* Apple Store Style Header */}
      <div className="space-y-3">
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[#1D1D1F] leading-tight">
          EventFlow.<span className="text-[#86868B]"> The best way to host and discover events you love.</span>
        </h1>
        <p className="text-[#6E6E73] text-base sm:text-lg font-medium">
          Zero seats wasted with overbooking math, confidence tracking, and door check-ins.
        </p>
      </div>

      {/* Category Icons Bar (Apple Store Icon Row) */}
      <div className="flex items-center gap-6 sm:gap-10 overflow-x-auto pb-4 pt-2 border-b border-[#E5E5E7] no-scrollbar">
        {[
          { icon: '💻', name: 'Tech Events', link: '/events?tag=Tech' },
          { icon: '🎵', name: 'Music & Concerts', link: '/events?tag=Music' },
          { icon: '🛠️', name: 'Workshops', link: '/events?tag=Workshop' },
          { icon: '💼', name: 'Business Summits', link: '/events?tag=Business' },
          { icon: '⚡', name: 'Host Event', link: '/host' },
          { icon: '🎫', name: 'My Tickets', link: '/registered' }
        ].map((item, idx) => (
          <Link
            key={idx}
            to={item.link}
            className="flex flex-col items-center gap-2 group min-w-[76px] text-center focus:outline-none"
          >
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#E5E5E7] shadow-sm flex items-center justify-center text-2xl group-hover:scale-105 group-hover:shadow-md transition-all duration-200">
              {item.icon}
            </div>
            <span className="text-xs font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors whitespace-nowrap">
              {item.name}
            </span>
          </Link>
        ))}
      </div>

      {/* Apple Store "The Latest" Horizontal Product Card Carousel / Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F] tracking-tight">
            The latest.<span className="text-[#86868B]"> Take a look at what's new, right now.</span>
          </h2>
          <Link to="/events" className="text-sm font-semibold text-[#0071E3] hover:underline">
            View All Events →
          </Link>
        </div>

        {/* Feature Cards Grid (Inspired by Apple Store Product Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: OLED Black Card (Host Event) */}
          <div className="group relative rounded-3xl bg-[#000000] text-white p-8 sm:p-10 min-h-[380px] flex flex-col justify-between shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden">
            <div className="space-y-3 z-10">
              <span className="text-xs font-bold text-[#86868B] uppercase tracking-wider">EVENT ORGANIZER PORTAL</span>
              <h3 className="text-3xl font-bold tracking-tight text-white">Host & Overbook.</h3>
              <p className="text-sm text-[#86868B] font-medium max-w-xs">
                Safely overbook venue capacity based on calculated no-show rates.
              </p>
            </div>

            <div className="my-6 z-10">
              <div className="p-4 rounded-2xl bg-[#1D1D1F] border border-[#333336] text-xs space-y-1">
                <div className="text-[#86868B]">Overbooking Formula</div>
                <div className="text-sm font-bold text-[#0071E3]">maxRegistrations = capacity / (1 - rate)</div>
              </div>
            </div>

            <div className="pt-4 z-10">
              <Link
                to="/host"
                className="inline-flex items-center gap-2 bg-white text-[#1D1D1F] hover:bg-[#F5F5F7] font-bold text-sm px-6 py-3 rounded-full transition-all shadow-md"
              >
                <span>Host Event</span>
                <span>→</span>
              </Link>
            </div>

            {/* Subtle background glow */}
            <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-[#0071E3]/20 rounded-full blur-3xl pointer-events-none"></div>
          </div>

          {/* Card 2: Ice Blue Card (Explore Events) */}
          <div className="group relative rounded-3xl bg-[#EBF4FB] border border-[#D0E5F5] text-[#1D1D1F] p-8 sm:p-10 min-h-[380px] flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="space-y-3 z-10">
              <span className="text-xs font-bold text-[#0071E3] uppercase tracking-wider">EVENTS DIRECTORY</span>
              <h3 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">Fresh Air.</h3>
              <p className="text-sm text-[#516377] font-medium max-w-xs">
                Discover ongoing live conferences, upcoming summits, and past events.
              </p>
            </div>

            <div className="my-6 z-10 flex gap-2">
              <span className="px-3 py-1 rounded-full bg-white text-[#0071E3] text-xs font-bold shadow-sm">🔴 Ongoing</span>
              <span className="px-3 py-1 rounded-full bg-white text-[#1D1D1F] text-xs font-semibold shadow-sm">🗓️ Upcoming</span>
              <span className="px-3 py-1 rounded-full bg-white text-[#6E6E73] text-xs font-semibold shadow-sm">🏁 Ended</span>
            </div>

            <div className="pt-4 z-10">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 bg-[#0071E3] text-white hover:bg-[#0077ED] font-bold text-sm px-6 py-3 rounded-full transition-all shadow-md"
              >
                <span>Explore Events</span>
                <span>🔍</span>
              </Link>
            </div>
          </div>

          {/* Card 3: Pure White Card (My Registered Tickets) */}
          <div className="group relative rounded-3xl bg-white border border-[#E5E5E7] text-[#1D1D1F] p-8 sm:p-10 min-h-[380px] flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="space-y-3 z-10">
              <span className="text-xs font-bold text-[#34C759] uppercase tracking-wider">ATTENDEE TICKETS</span>
              <h3 className="text-3xl font-bold tracking-tight text-[#1D1D1F]">Welcome to RSVP.</h3>
              <p className="text-sm text-[#86868B] font-medium max-w-xs">
                Reconfirm your attendance or release seats for automatic waitlist promotion.
              </p>
            </div>

            <div className="my-6 z-10 p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E7] text-xs flex items-center justify-between">
              <span className="font-medium text-[#1D1D1F]">Are you going to this event?</span>
              <span className="px-2.5 py-1 rounded-full bg-[#34C759] text-white font-bold text-[10px]">YES</span>
            </div>

            <div className="pt-4 z-10">
              <Link
                to="/registered"
                className="inline-flex items-center gap-2 bg-[#1D1D1F] text-white hover:bg-[#333336] font-bold text-sm px-6 py-3 rounded-full transition-all shadow-md"
              >
                <span>View My Tickets</span>
                <span>🎫</span>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* Help Banner (Apple Style Support Banner) */}
      <div className="rounded-3xl bg-white border border-[#E5E5E7] p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-xl font-bold text-[#1D1D1F]">Need help organizing an event?</h3>
          <p className="text-sm text-[#86868B]">Learn how the overbooking math formula and T-24hr confidence engine work.</p>
        </div>
        <Link
          to="/host"
          className="bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] font-bold text-sm px-6 py-3 rounded-full transition-colors whitespace-nowrap border border-[#E5E5E7]"
        >
          Calculate Overbooking Capacity
        </Link>
      </div>
    </div>
  );
};

export default Home;
