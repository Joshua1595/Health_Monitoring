
import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  const config = {
    [RiskLevel.LOW]: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      dot: 'bg-emerald-500',
      label: '🟢 Low Risk'
    },
    [RiskLevel.MEDIUM]: {
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      dot: 'bg-amber-500',
      label: '🟡 Medium Risk'
    },
    [RiskLevel.HIGH]: {
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      dot: 'bg-rose-500',
      label: '🔴 High Risk'
    }
  };

  const style = config[level];

  return (
    <div className={`px-3 py-1 rounded-full flex items-center gap-2 ${style.bg} ${style.text} font-semibold text-sm`}>
      <span className={`w-2 h-2 rounded-full ${style.dot} animate-pulse`}></span>
      {level}
    </div>
  );
};

export default RiskBadge;
