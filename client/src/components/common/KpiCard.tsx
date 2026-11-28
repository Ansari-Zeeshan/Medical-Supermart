import React from 'react';
import { ArrowUpRight, ArrowDownRight, ChevronRight, IndianRupee, TrendingUp, Calendar, Receipt, Package, Users, Repeat, AlertTriangle, AlertOctagon, Clock } from 'lucide-react';

interface KpiCardProps {
  id?: string;
  title: string;
  value: string;
  growth: string;
  trend?: 'up' | 'down';
  comparison?: string;
  icon?: string;
  color?: string;
  sparkline?: number[];
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  growth,
  trend = 'up',
  comparison,
  icon,
  color = '#F4C24A',
  sparkline,
  onClick
}) => {
  const renderIcon = () => {
    const iconClass = "w-4 h-4";
    switch (icon) {
      case 'IndianRupee': return <IndianRupee className={iconClass} />;
      case 'TrendingUp': return <TrendingUp className={iconClass} />;
      case 'Calendar': return <Calendar className={iconClass} />;
      case 'Receipt': return <Receipt className={iconClass} />;
      case 'Package': return <Package className={iconClass} />;
      case 'Users': return <Users className={iconClass} />;
      case 'Repeat': return <Repeat className={iconClass} />;
      case 'AlertTriangle': return <AlertTriangle className={iconClass} />;
      case 'AlertOctagon': return <AlertOctagon className={iconClass} />;
      case 'Clock': return <Clock className={iconClass} />;
      default: return <TrendingUp className={iconClass} />;
    }
  };

  return (
    <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
      onClick={onClick}
      className={`wharf-card p-5 flex flex-col justify-between transition-all duration-200 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Top row: Icon, Title & Chevron */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}25`, color }}
          >
            {renderIcon()}
          </div>
          <span className="text-xs font-bold text-[var(--muted)] tracking-tight">
            {title}
          </span>
        </div>

        {onClick && (
          <ChevronRight className="w-4 h-4 text-[var(--muted)] opacity-60 hover:opacity-100 transition-opacity" />
        )}
      </div>

      {/* Main Metric Value */}
      <div className="my-1">
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
          {value}
        </div>
      </div>

      {/* Growth indicator & comparison */}
      <div className="flex items-center gap-2 mt-1">
        <div
          className={`flex items-center gap-0.5 text-xs font-bold ${
            trend === 'up'
              ? 'text-[var(--good)]'
              : 'text-[var(--bad)]'
          }`}
        >
          {trend === 'up' ? (
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5 stroke-[2.5]" />
          )}
          <span>{growth}</span>
        </div>
        <span className="text-[11px] text-[var(--muted)] truncate max-w-[150px]">
          {comparison || 'vs last month'}
        </span>
      </div>

      {/* Mini SVG Smooth Curved Sparkline (Wharf Style) */}
      {sparkline && sparkline.length > 0 && (
        <div className="mt-3 pt-2 border-t border-[var(--hair)]">
          <svg className="w-full h-8 overflow-visible" viewBox="0 0 100 24" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F4C24A" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F4C24A" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {(() => {
              const max = Math.max(...sparkline, 1);
              const min = Math.min(...sparkline, 0);
              const points = sparkline.map((val, idx) => {
                const x = (idx / (sparkline.length - 1)) * 100;
                const y = 22 - ((val - min) / (max - min || 1)) * 18;
                return `${x},${y}`;
              });
              const linePath = `M ${points.join(' L ')}`;
              const areaPath = `M 0,24 L ${points.join(' L ')} L 100,24 Z`;
              return (
                <>
                  <path d={areaPath} fill={`url(#grad-${title.replace(/\s+/g, '')})`} />
                  <path d={linePath} fill="none" stroke="#F4C24A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </>
              );
            })()}
          </svg>
        </div>
      )}
    </div>
  );
};
