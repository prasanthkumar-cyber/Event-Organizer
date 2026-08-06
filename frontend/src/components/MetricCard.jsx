import React from 'react';

const MetricCard = ({ title, value, icon, color = 'text-[#0071E3]', description }) => {
  return (
    <div 
      className="rounded-3xl bg-white border border-[#E5E5E7] p-6 flex items-center justify-between shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-[#0071E3]"
      role="region"
      aria-label={`${title}: ${value}`}
    >
      <div>
        <h3 className="text-xs font-semibold text-[#86868B] uppercase tracking-wider mb-2">{title}</h3>
        <p className={`text-4xl font-extrabold tracking-tight ${color}`}>{value}</p>
        {description && <p className="text-xs text-[#6E6E73] mt-1 font-medium">{description}</p>}
      </div>
      <div className="text-4xl opacity-90 select-none" aria-hidden="true">
        {icon}
      </div>
    </div>
  );
};

export default MetricCard;
