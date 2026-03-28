import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ 
  size = 'medium', 
  text = 'Đang tải...', 
  className = '' 
}) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-8 h-8'
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Loader2 className={`animate-spin text-brand-primary ${sizeClasses[size]}`} />
      <p className="text-sm text-text-sub font-medium">{text}</p>
    </div>
  );
};

export { LoadingSpinner };
