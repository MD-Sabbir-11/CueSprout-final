import React from 'react';
import { Cake, CalendarDays, Search } from 'lucide-react';

interface EmptyStateProps {
  type: 'birthdays' | 'search' | 'calendar' | 'groups';
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  title,
  description,
  actionText,
  onAction
}) => {
  const renderIcon = () => {
    switch (type) {
      case 'birthdays':
        return <Cake className="w-10 h-10 text-primary" />;
      case 'calendar':
        return <CalendarDays className="w-10 h-10 text-secondary" />;
      case 'search':
        return <Search className="w-10 h-10 text-slate-400" />;
      default:
        return <Cake className="w-10 h-10 text-primary" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 py-16 text-center rounded-2xl border-2 border-dashed border-slate-700/60 bg-slate-900/30 backdrop-blur-sm">
      <div className="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-400 shadow-inner mb-4 border border-slate-700">
        {renderIcon()}
      </div>
      <h3 className="font-display font-bold text-lg text-slate-100 mb-2">{title}</h3>
      <p className="font-sans text-sm text-slate-400 max-w-sm mx-auto mb-6">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="brand-gradient text-[#0F172A] hover:opacity-90 active:scale-98 font-sans font-bold text-sm px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-primary/20"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
