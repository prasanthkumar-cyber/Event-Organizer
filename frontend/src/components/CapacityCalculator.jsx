import React from 'react';

const CapacityCalculator = ({ venueCapacity, noShowRate }) => {
  if (!venueCapacity || venueCapacity <= 0) return null;

  const rate = noShowRate / 100;
  const expectedAttendancePct = Math.round((1 - rate) * 100);
  const maxRegistrations = Math.floor(venueCapacity / (1 - rate));

  return (
    <div 
      className="mt-6 p-6 rounded-3xl bg-[#F5F5F7] border border-[#E5E5E7] shadow-sm"
      aria-live="polite"
      aria-atomic="true"
      role="region"
      aria-label="Capacity Projection Breakdown"
    >
      <h3 className="text-xs font-bold text-[#86868B] uppercase tracking-wider mb-4 flex items-center gap-2">
        <span>⚡</span> Dynamic Overbooking Formula
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-5 items-center gap-4 text-center">
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5E5E7] shadow-sm">
          <div className="text-2xl font-bold text-[#1D1D1F]">{venueCapacity}</div>
          <div className="text-xs text-[#86868B] font-medium mt-1">Physical Seats</div>
        </div>
        
        <div className="hidden sm:block text-[#86868B] text-xl font-light" aria-hidden="true">÷</div>
        
        <div className="p-3.5 rounded-2xl bg-white border border-[#E5E5E7] shadow-sm">
          <div className="text-2xl font-bold text-[#34C759]">{expectedAttendancePct}%</div>
          <div className="text-xs text-[#86868B] font-medium mt-1">Expected Turnout</div>
        </div>
        
        <div className="hidden sm:block text-[#86868B] text-xl font-light" aria-hidden="true">=</div>
        
        <div className="p-3.5 rounded-2xl bg-[#0071E3] text-white sm:col-span-1 col-span-full shadow-md">
          <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {maxRegistrations.toLocaleString()}
          </div>
          <div className="text-xs font-bold text-white/90 uppercase tracking-wider mt-1">Max Signups Allowed</div>
        </div>
      </div>

      <p className="sr-only">
        With a physical venue capacity of {venueCapacity} and an expected no-show rate of {noShowRate} percent, 
        your safe overbooking limit is {maxRegistrations} registrations.
      </p>

      <div className="mt-4 pt-3 border-t border-[#E5E5E7] text-xs text-[#6E6E73] flex items-center justify-between font-medium">
        <span>Formula: <code>maxRegistrations = capacity / (1 - noShowRate)</code></span>
        <span className="text-[#34C759] font-bold">+{(maxRegistrations - venueCapacity).toLocaleString()} Overbooked Buffer</span>
      </div>
    </div>
  );
};

export default CapacityCalculator;
