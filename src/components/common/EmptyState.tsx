import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white border border-[#E2E6E2] rounded-xl">
      <div className="w-12 h-12 rounded-full bg-[#F1F6F3] text-[#1B4332] flex items-center justify-center mb-4">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif text-xl font-medium text-[#141815] mb-2">{title}</h3>
      <p className="text-sm text-[#56605A] max-w-md mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
