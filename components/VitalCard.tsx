
import React from 'react';

interface VitalCardProps {
  label: string;
  value: string | number;
  unit: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  color: string;
}

const VitalCard: React.FC<VitalCardProps> = ({ label, value, unit, icon, color }) => {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 transition-all active:scale-95">
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2 rounded-xl ${color} bg-opacity-10`}>
          {icon}
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-slate-800">{value}</span>
          <span className="text-slate-400 text-sm font-medium">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default VitalCard;
