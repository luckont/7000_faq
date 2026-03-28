import React from 'react';
import { useNavigate } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';

const CategoryCard = ({ category, onClick }) => {
  const navigate = useNavigate();
  const Icon = LucideIcons[category.IconName] || LucideIcons.HelpCircle;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(category.Slug === 'feedback' ? '/feedback' : `/category/${category.Slug}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white aspect-square md:aspect-video rounded-[1.5rem] md:rounded-3xl border border-brand-border shadow-sm flex flex-col items-center justify-center p-4 active:scale-95 transition-all cursor-pointer hover:border-brand-primary/40 group"
    >
      <div className="w-10 h-10 md:w-16 md:h-16 rounded-xl flex items-center justify-center mb-3 bg-brand-surface text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all">
        <Icon className="w-6 h-6 md:w-8 md:h-8" />
      </div>
      <h3 className="text-sm md:text-xl font-bold text-text-main text-center">{category.Name}</h3>
      <p className="hidden md:block text-[11px] text-text-sub mt-2 uppercase tracking-widest text-center px-2">{category.Description}</p>
    </div>
  );
};

export { CategoryCard };
